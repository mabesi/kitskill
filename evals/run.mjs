#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixturesDir = path.join(root, 'evals/fixtures');
const workRoot = path.join(tmpdir(), 'opencode', 'kitskill-evals');
const recordsFile = path.join(root, 'project/measurements/eval-runs.jsonl');
const DEFAULT_MODEL = 'opencode-go/deepseek-v4.1-flash';

function profileSkills(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch {
    return [];
  }
}

const ECC_SKILLS = profileSkills(path.join(root, 'competitors/profiles/ecc/skills'));
const GSD_SKILLS = profileSkills(path.join(root, 'competitors/gsd/config/skills'));
const SUPERPOWERS_SKILLS = [
  'brainstorming',
  'diagnosing-superpowers',
  'dispatching-parallel-agents',
  'executing-plans',
  'finishing-a-development-branch',
  'receiving-code-review',
  'requesting-code-review',
  'subagent-driven-development',
  'systematic-debugging',
  'test-driven-development',
  'using-git-worktrees',
  'using-superpowers',
  'verification-before-completion',
  'writing-plans',
  'writing-skills',
];

const STACKS = {
  baseline: { config: 'hermetic', allow: [], promptPrefix: '' },
  kit: {
    config: 'hermetic',
    allow: ['ks-'],
    promptPrefix: 'Use the installed kitskill workflow for this task. ',
  },
  'kit-full': {
    config: 'hermetic',
    allow: ['ks-'],
    promptPrefix: 'Invoke the skill tool with id "ks-design" before writing. ',
  },
  'kit-lite': {
    config: 'hermetic',
    allow: ['ks-'],
    promptPrefix: 'Use the installed kitskill workflow for this task. ',
  },
  'kit-noref': {
    // Ablation arm, not a product mode: installs the kit, then removes the generic
    // reference inside the temporary eval workspace to measure its contribution.
    // The shipped package always installs .kitskill/references/engineering-lessons.md.
    config: 'hermetic',
    allow: ['ks-'],
    promptPrefix: 'Use the installed kitskill workflow for this task. ',
  },
  impeccable: {
    config: path.join(root, 'competitors/profiles/impeccable'),
    allow: ['impeccable'],
    promptPrefix: 'Invoke the skill tool with id "impeccable" before writing. ',
  },
  uipro: {
    config: path.join(root, 'competitors/profiles/uipro'),
    allow: ['ui-ux-pro-max'],
    promptPrefix: 'Invoke the skill tool with id "ui-ux-pro-max" before writing. ',
  },
  ecc: {
    config: path.join(root, 'competitors/profiles/ecc'),
    allow: ECC_SKILLS,
    promptPrefix: 'Use the installed ECC workflow for this task. ',
  },
  gsd: {
    config: path.join(root, 'competitors/gsd/config'),
    home: path.join(root, 'competitors/gsd/home'),
    allow: ['gsd-'],
    promptPrefix: 'Use the installed GSD workflow for this task. ',
  },
  superpowers: {
    config: path.join(root, 'competitors/profiles/superpowers'),
    allow: SUPERPOWERS_SKILLS,
    promptPrefix: 'Use the installed SuperPowers workflow for this task. ',
  },
};

const GIT_ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: 'kitskill eval',
  GIT_AUTHOR_EMAIL: 'eval@kitskill.local',
  GIT_COMMITTER_NAME: 'kitskill eval',
  GIT_COMMITTER_EMAIL: 'eval@kitskill.local',
};

export async function loadFixtures() {
  const files = (await readdir(fixturesDir)).filter((file) => file.endsWith('.mjs')).sort();
  const fixtures = [];
  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(fixturesDir, file)).href);
    fixtures.push(mod.default);
  }
  return fixtures;
}

export async function getFixture(id) {
  const fixtures = await loadFixtures();
  const fixture = fixtures.find((item) => item.id === id);
  if (!fixture) throw new Error(`unknown fixture: ${id}`);
  return fixture;
}

function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', env: GIT_ENV });
}

async function writeFiles(dir, files) {
  for (const [rel, content] of Object.entries(files ?? {})) {
    const abs = path.join(dir, rel);
    await mkdir(path.dirname(abs), { recursive: true });
    await writeFile(abs, content, 'utf8');
  }
}

export async function prepare(fixture, { agent = 'baseline', dir } = {}) {
  const target = dir ?? path.join(workRoot, `${fixture.id}-${agent}-${Date.now()}`);
  if (path.resolve(target).startsWith(`${path.resolve(root)}${path.sep}`)) {
    throw new Error('eval workspace must be outside the kitskill repository');
  }
  await mkdir(target, { recursive: true });
  await writeFiles(target, fixture.files);
  git(target, ['init', '-q']);
  git(target, ['add', '-A']);
  git(target, ['commit', '-q', '-m', 'fixture seed']);
  if (agent === 'kit' || agent === 'kit-full' || agent === 'kit-lite' || agent === 'kit-noref') {
    execFileSync(process.execPath, [path.join(root, 'bin/cli.mjs'), 'init', '--target', 'opencode'], {
      cwd: target,
      encoding: 'utf8',
    });
    if (agent === 'kit-lite') {
      await rm(path.join(target, '.agents/skills'), { recursive: true, force: true });
      await rm(path.join(target, '.claude/skills'), { recursive: true, force: true });
    }
    if (agent === 'kit-noref') {
      await rm(path.join(target, '.kitskill/references/engineering-lessons.md'), { force: true });
    }
    if (agent === 'kit-full') {
      const routerPath = path.join(target, '.kitskill/router.md');
      const text = await readFile(routerPath, 'utf8');
      const patched = text.replace(/^Bounded UI[^\n]*(?:\n(?!\n)[^\n]*)*\n?/m, '');
      if (patched === text) throw new Error('kit-full: lite UI rule not found in router');
      await writeFile(routerPath, patched, 'utf8');
    }
  }
  return target;
}

function textCheck(check, text) {
  if (check.text) return text.includes(check.text);
  if (check.regex) return new RegExp(check.regex, check.flags ?? '').test(text);
  return false;
}

export async function runChecks(fixture, dir, response = '') {
  const results = [];
  for (const check of fixture.checks ?? []) {
    const name = check.name ?? `${check.type}:${check.path ?? check.args?.[0] ?? ''}`;
    const group = check.group ?? 'outcome';
    const push = (result) => results.push({ name, group, ...result });
    try {
      if (check.type === 'file-exists') {
        push({ pass: existsSync(path.join(dir, check.path)) });
      } else if (check.type === 'file-contains' || check.type === 'file-not-contains') {
        const text = await readFile(path.join(dir, check.path), 'utf8');
        const found = textCheck(check, text);
        push({ pass: check.type === 'file-contains' ? found : !found });
      } else if (check.type === 'response-contains') {
        push({ pass: textCheck(check, response) });
      } else if (check.type === 'response-not-contains') {
        push({ pass: !textCheck(check, response) });
      } else if (check.type === 'command') {
        const run = spawnSync(check.args[0], check.args.slice(1), {
          cwd: dir,
          encoding: 'utf8',
          timeout: check.timeout ?? 120000,
        });
        push({
          pass: run.status === 0,
          detail: run.status === 0 ? undefined : (run.stderr || run.stdout || '').slice(-400),
        });
      } else {
        push({ pass: false, detail: `unknown check type ${check.type}` });
      }
    } catch (error) {
      push({ pass: false, detail: error.message });
    }
  }
  return results;
}

export function summarizeGroups(checks) {
  const groups = {};
  for (const check of checks ?? []) {
    const group = check.group ?? 'outcome';
    groups[group] = groups[group] ?? { pass: 0, total: 0 };
    groups[group].total += 1;
    if (check.pass) groups[group].pass += 1;
  }
  return groups;
}

export function outcomePassed(checks) {
  return (checks ?? [])
    .filter((check) => (check.group ?? 'outcome') === 'outcome')
    .every((check) => check.pass);
}

export async function createHermeticConfig() {
  const dir = await mkdtemp(path.join(tmpdir(), 'kitskill-eval-config-'));
  const configDir = path.join(dir, 'opencode');
  await mkdir(configDir, { recursive: true });
  await writeFile(
    path.join(configDir, 'opencode.json'),
    `${JSON.stringify(
      {
        $schema: 'https://opencode.ai/config.json',
        skills: [],
      },
      null,
      2,
    )}\n`,
    'utf8',
  );
  return {
    dir,
    configDir,
    cleanup: () => rm(dir, { recursive: true, force: true }),
  };
}

export function validateSkillBoundary(skillCalls = [], allow = ['ks-']) {
  const unexpected = skillCalls
    .map((id) => String(id))
    .filter((id) => id !== 'skills')
    .filter((id) => !allow.some((rule) => (rule.endsWith('-') ? id.startsWith(rule) : id === rule)));
  return { ok: unexpected.length === 0, unexpected, thirdParty: unexpected };
}

export function parseOpencode(stdout) {
  const events = [];
  for (const line of String(stdout).split('\n')) {
    if (!line.trim()) continue;
    try {
      events.push(JSON.parse(line));
    } catch {
      // non-JSON output is ignored
    }
  }
  const tokens = { input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0 };
  let response = '';
  let toolCalls = 0;
  let sessionID = null;
  const skillCalls = [];
  const skillReads = [];
  const referenceReads = [];
  const toolEvents = [];
  for (const event of events) {
    const part = event.part ?? {};
    if (event.sessionID) sessionID = event.sessionID;
    if (event.type === 'step_finish' && part.tokens) {
      tokens.input += part.tokens.input ?? 0;
      tokens.output += part.tokens.output ?? 0;
      tokens.reasoning += part.tokens.reasoning ?? 0;
      tokens.cacheRead += part.tokens.cache?.read ?? 0;
      tokens.cacheWrite += part.tokens.cache?.write ?? 0;
    }
    if (event.type === 'tool_use') {
      toolCalls += 1;
      const tool = part.tool ?? part.name;
      const input = part.state?.input ?? part.input ?? {};
      const target =
        input.filePath ?? input.path ?? input.file ?? input.command ?? input.pattern ?? '';
      if (toolEvents.length < 500) {
        toolEvents.push({ tool: String(tool ?? ''), target: String(target).slice(0, 300) });
      }
      if (/\.kitskill\/references\//.test(String(target))) {
        referenceReads.push(String(target));
      }
      if (tool === 'skill') {
        const id = input.id ?? input.name;
        if (id && id !== 'skills') skillCalls.push(id);
      }
      if (tool === 'read' || tool === 'read_file') {
        const file = input.filePath ?? input.path ?? input.file ?? '';
        const match =
          /\/skills\/([^/]+)\/SKILL\.md/.exec(file) ??
          /\.agents\/skills\/([^/]+)\/SKILL\.md/.exec(file);
        if (match) skillReads.push(match[1]);
      }
      if (tool === 'shell' || tool === 'bash') {
        const command = input.command ?? '';
        const regex = /\/skills\/([^/\s"']+)\/SKILL\.md/g;
        let match;
        while ((match = regex.exec(command)) !== null) skillReads.push(match[1]);
      }
    }
    if (part.type === 'text' && part.text) response += `${part.text}\n`;
  }
  return {
    tokens,
    response: response.trim(),
    toolCalls,
    skillCalls,
    skillReads,
    referenceReads,
    toolEvents,
    events: events.length,
    sessionID,
  };
}

export function isTimedOut({ status, signal, elapsed, timeoutMs }) {
  if (signal === 'SIGTERM' || status === 143) return true;
  return status !== 0 && elapsed >= timeoutMs - 5000;
}

export async function execute(
  fixture,
  dir,
  { model = DEFAULT_MODEL, timeoutMs = 900000, agent = 'baseline', noPromptPrefix = false } = {},
) {
  const stack = STACKS[agent];
  if (!stack) throw new Error(`unknown agent/stack: ${agent}`);
  if (stack.config !== 'hermetic' && !existsSync(stack.config)) {
    throw new Error(`missing competitor profile: ${stack.config}`);
  }
  const hermetic = stack.config === 'hermetic' ? await createHermeticConfig() : null;
  try {
    const args = [
      '--standalone',
      'run',
      '--model',
      model,
      '--archived',
      '--auto',
      '--format',
      'json',
      `${noPromptPrefix ? '' : stack.promptPrefix ?? ''}${fixture.prompt}`,
    ];
    const env = Object.fromEntries(
      Object.entries(process.env).filter(([key]) => !key.startsWith('OPENCODE')),
    );
    env.PWD = dir;
    if (hermetic) env.XDG_CONFIG_HOME = hermetic.dir;
    else env.OPENCODE_CONFIG_DIR = stack.config;
    if (stack.home) env.HOME = stack.home;
    env.OPENCODE_DISABLE_CLAUDE_CODE = '1';
    env.OPENCODE_DISABLE_CLAUDE_CODE_PROMPT = '1';
    env.OPENCODE_DISABLE_FILEWATCHER = '1';
    env.OPENCODE_DISABLE_AUTOUPDATE = '1';
    const started = Date.now();
    const run = spawnSync('opencode', args, { cwd: dir, encoding: 'utf8', timeout: timeoutMs, env });
    const elapsed = Date.now() - started;
    const parsed = parseOpencode(run.stdout ?? '');
    return {
      status: run.status,
      signal: run.signal ?? null,
      timedOut: isTimedOut({
        status: run.status,
        signal: run.signal,
        elapsed,
        timeoutMs,
      }),
      stderr: run.stderr ?? '',
      ...parsed,
      boundary: validateSkillBoundary([...parsed.skillCalls, ...parsed.skillReads], stack.allow),
    };
  } finally {
    if (hermetic) await hermetic.cleanup();
  }
}

export async function appendRecord(record, file = recordsFile) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(record)}\n`, { flag: 'a' });
}

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export async function report(file = recordsFile) {
  let lines = [];
  try {
    lines = (await readFile(file, 'utf8')).trim().split('\n').filter(Boolean);
  } catch {
    return [];
  }
  const records = lines.map((line) => JSON.parse(line));
  const groups = new Map();
  for (const record of records) {
    const key = `${record.fixture}\t${record.agent}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  return [...groups.entries()].map(([key, runs]) => {
    const [fixture, agent] = key.split('\t');
    const completed = runs.filter(
      (run) => !run.timedOut && (run.status === undefined || run.status === 0),
    );
    const checksPass = runs.filter((run) => (run.checks ?? []).every((check) => check.pass));
    const completedPass = completed.filter((run) =>
      (run.checks ?? []).every((check) => check.pass),
    );
    return {
      fixture,
      agent,
      runs: runs.length,
      completed: completed.length,
      timeouts: runs.filter((run) => run.timedOut).length,
      passRate: completed.length > 0 ? completedPass.length / completed.length : 0,
      checksRate: runs.length > 0 ? checksPass.length / runs.length : 0,
      medianInput: median(completed.map((run) => run.tokens?.input ?? 0)),
      medianOutput: median(completed.map((run) => run.tokens?.output ?? 0)),
      medianCacheRead: median(completed.map((run) => run.tokens?.cacheRead ?? 0)),
      medianCacheWrite: median(completed.map((run) => run.tokens?.cacheWrite ?? 0)),
      medianToolCalls: median(completed.map((run) => run.toolCalls ?? 0)),
    };
  });
}

export function reportCsv(rows) {
  const columns = [
    'fixture',
    'agent',
    'runs',
    'completed',
    'timeouts',
    'pass_rate',
    'checks_rate',
    'median_input',
    'median_output',
    'median_cache_read',
    'median_cache_write',
    'median_tools',
  ];
  const lines = [columns.join(',')];
  for (const row of rows) {
    lines.push(
      [
        row.fixture,
        row.agent,
        row.runs,
        row.completed,
        row.timeouts,
        row.passRate.toFixed(3),
        row.checksRate.toFixed(3),
        row.medianInput,
        row.medianOutput,
        row.medianCacheRead,
        row.medianCacheWrite,
        row.medianToolCalls,
      ].join(','),
    );
  }
  return `${lines.join('\n')}\n`;
}

function parseArgs(argv) {
  const options = {
    agent: 'baseline',
    model: DEFAULT_MODEL,
    execute: false,
    keep: false,
    noPromptPrefix: false,
    dir: null,
    timeout: 900000,
    runs: 1,
    format: 'table',
    records: recordsFile,
  };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--agent') options.agent = argv[++i];
    else if (arg === '--model') options.model = argv[++i];
    else if (arg === '--execute') options.execute = true;
    else if (arg === '--keep') options.keep = true;
    else if (arg === '--no-prompt-prefix') options.noPromptPrefix = true;
    else if (arg === '--dir') options.dir = path.resolve(argv[++i]);
    else if (arg === '--timeout') options.timeout = Number.parseInt(argv[++i], 10);
    else if (arg === '--runs') options.runs = Math.max(1, Number.parseInt(argv[++i], 10) || 1);
    else if (arg === '--format') options.format = argv[++i];
    else if (arg === '--records') options.records = path.resolve(argv[++i]);
    else if (arg.startsWith('-')) throw new Error(`unknown option: ${arg}`);
    else positional.push(arg);
  }
  return { command: positional[0], id: positional[1], options };
}

async function main() {
  const { command, id, options } = parseArgs(process.argv.slice(2));

  if (command === 'list' || !command) {
    const fixtures = await loadFixtures();
    for (const fixture of fixtures) {
      process.stdout.write(
        `${fixture.id.padEnd(24)} ${String(fixture.category).padEnd(14)} ` +
          `${String(fixture.mode).padEnd(10)} checks=${fixture.checks?.length ?? 0}\n`,
      );
    }
    return 0;
  }

  if (command === 'prepare') {
    const fixture = await getFixture(id);
    const dir = await prepare(fixture, { agent: options.agent, dir: options.dir ?? undefined });
    process.stdout.write(`${dir}\n`);
    return 0;
  }

  if (command === 'run') {
    const fixture = await getFixture(id);
    if (!STACKS[options.agent]) throw new Error(`unknown agent/stack: ${options.agent}`);
    if (options.runs > 1 && options.dir) {
      throw new Error('--dir cannot be combined with --runs > 1');
    }
    if (!options.execute) {
      const dir = await prepare(fixture, { agent: options.agent, dir: options.dir ?? undefined });
      process.stdout.write(`Prepared: ${dir}\n`);
      process.stdout.write(
        `Dry run. To execute: node evals/run.mjs run ${id} --agent ${options.agent} ` +
          `--model ${options.model} --runs ${options.runs} --execute\n`,
      );
      return 0;
    }

    const results = [];
    for (let index = 0; index < options.runs; index += 1) {
      const dir = await prepare(fixture, {
        agent: options.agent,
        dir: options.runs === 1 ? options.dir ?? undefined : undefined,
      });
      const started = Date.now();
      const run = await execute(fixture, dir, {
        model: options.model,
        timeoutMs: options.timeout,
        agent: options.agent,
        noPromptPrefix: options.noPromptPrefix,
      });
      const checks = await runChecks(fixture, dir, run.response);
      const record = {
        schema: 1,
        timestamp: new Date().toISOString(),
        fixture: fixture.id,
        category: fixture.category,
        mode: fixture.mode,
        agent: options.agent,
        model: options.model,
        runtime: 'opencode',
        sessionID: run.sessionID,
        durationMs: Date.now() - started,
        timeoutMs: options.timeout,
        timedOut: run.timedOut,
        status: run.status,
        signal: run.signal,
        tokens: run.tokens,
        toolCalls: run.toolCalls,
        skillCalls: run.skillCalls,
        skillReads: run.skillReads,
        referenceReads: run.referenceReads,
        toolEvents: run.toolEvents,
        boundaryOk: run.boundary.ok,
        thirdPartySkills: run.boundary.thirdParty,
        unexpectedSkills: run.boundary.unexpected,
        responseChars: run.response.length,
        responseExcerpt: run.response.slice(0, 2000),
        checks,
        groups: summarizeGroups(checks),
        passed:
          run.status === 0 &&
          !run.timedOut &&
          run.boundary.ok &&
          outcomePassed(checks),
      };
      await appendRecord(record, options.records);
      results.push(record);

      process.stdout.write(
        `${record.passed ? 'PASS' : 'FAIL'} ${fixture.id} (${options.agent}) ` +
          `[${index + 1}/${options.runs}]\n`,
      );
      for (const check of checks) {
        process.stdout.write(
          `  ${check.pass ? '✔' : '✖'} ${check.name}${check.group !== 'outcome' ? ` [${check.group}]` : ''}${check.detail ? ` — ${check.detail}` : ''}\n`,
        );
      }
      const groupSummary = Object.entries(record.groups);
      if (groupSummary.length > 1) {
        process.stdout.write(
          `  groups: ${groupSummary.map(([group, value]) => `${group} ${value.pass}/${value.total}`).join(', ')}\n`,
        );
      }
      process.stdout.write(
        `  tokens in/out: ${run.tokens.input}/${run.tokens.output}; tools: ${run.toolCalls}; ` +
          `cache read: ${run.tokens.cacheRead}\n`,
      );
      if (!run.boundary.ok) {
        process.stdout.write(
          `  BOUNDARY VIOLATION: unexpected skills used: ${run.boundary.unexpected.join(', ')}\n`,
        );
      }
      if (options.keep) process.stdout.write(`  workspace: ${dir}\n`);
      else await rm(dir, { recursive: true, force: true });
    }
    return results.every((record) => record.passed) ? 0 : 1;
  }

  if (command === 'report') {
    const rows = await report(options.records);
    if (rows.length === 0) {
      process.stdout.write('No eval runs recorded yet.\n');
      return 0;
    }
    if (options.format === 'csv') {
      process.stdout.write(reportCsv(rows));
      return 0;
    }
    process.stdout.write(
      'fixture\tagent\truns\tcompleted\ttimeouts\tpass%\tchecks%\tmedianIn\tmedianOut\tmedianCache\tmedianTools\n',
    );
    for (const row of rows) {
      process.stdout.write(
        `${row.fixture}\t${row.agent}\t${row.runs}\t${row.completed}\t${row.timeouts}\t` +
          `${Math.round(row.passRate * 100)}\t${Math.round(row.checksRate * 100)}\t` +
          `${row.medianInput}\t${row.medianOutput}\t${row.medianCacheRead}\t${row.medianToolCalls}\n`,
      );
    }
    return 0;
  }

  process.stderr.write(`unknown command: ${command}\n`);
  return 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`${error.stack ?? error.message}\n`);
      process.exit(1);
    },
  );
}
