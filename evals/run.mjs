#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURES_DIR = path.join(ROOT, 'evals/fixtures');
const CUSTOM_DIR = process.env.KITSKILL_CUSTOM_DIR ?? path.join(ROOT, 'evals/custom');
const WORK_ROOT = path.join(tmpdir(), 'opencode', 'kitskill-evals');
const DEFAULT_RECORDS = path.join(ROOT, 'evals/records/runs.jsonl');
const DEFAULT_MODEL = 'opencode-go/deepseek-v4.1-flash';
const DEFAULT_TIMEOUT_MS = 900_000;
const ECC_PROFILE =
  process.env.KITSKILL_ECC_PROFILE ?? path.join(ROOT, 'evals/competitors/ecc');
const GSD_PROFILE =
  process.env.KITSKILL_GSD_PROFILE ?? path.join(ROOT, 'evals/competitors/gsd/config');
const GSD_HOME =
  process.env.KITSKILL_GSD_HOME ?? path.join(ROOT, 'evals/competitors/gsd/home');
const SUPERPOWERS_PROFILE =
  process.env.KITSKILL_SUPERPOWERS_PROFILE ??
  path.join(ROOT, 'evals/competitors/superpowers-profile');
const IMPECCABLE_PROFILE =
  process.env.KITSKILL_IMPECCABLE_PROFILE ??
  path.join(ROOT, 'evals/competitors/impeccable-profile');
const UIPRO_PROFILE =
  process.env.KITSKILL_UIPRO_PROFILE ??
  path.join(ROOT, 'evals/competitors/uipro-profile');

const GIT_ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: 'kitskill eval',
  GIT_AUTHOR_EMAIL: 'eval@kitskill.local',
  GIT_COMMITTER_NAME: 'kitskill eval',
  GIT_COMMITTER_EMAIL: 'eval@kitskill.local',
};

function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', env: GIT_ENV });
}

async function walkAll(dir, base = dir, files = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) await walkAll(absolute, base, files);
    else files.push(path.relative(base, absolute));
  }
  return files;
}

export async function loadCustomFixtures(dir = CUSTOM_DIR) {
  if (!existsSync(dir)) return [];
  const fixtures = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries.filter((item) => item.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const root = path.join(dir, entry.name);
    const promptPath = path.join(root, 'prompt.md');
    if (!existsSync(promptPath)) continue;
    const metaPath = path.join(root, 'fixture.json');
    const meta = existsSync(metaPath) ? JSON.parse(await readFile(metaPath, 'utf8')) : {};
    const filesDir = path.join(root, 'files');
    const files = {};
    if (existsSync(filesDir)) {
      for (const relative of await walkAll(filesDir)) {
        files[relative] = await readFile(path.join(filesDir, relative), 'utf8');
      }
    }
    fixtures.push({
      id: meta.id ?? entry.name,
      category: meta.category ?? 'custom',
      mode: meta.mode ?? 'Planned',
      prompt: (await readFile(promptPath, 'utf8')).trim(),
      files,
      checks: meta.checks ?? [],
    });
  }
  return fixtures;
}

export async function loadFixtures() {
  const files = (await readdir(FIXTURES_DIR)).filter((file) => file.endsWith('.mjs')).sort();
  const fixtures = [];
  for (const file of files) {
    const module = await import(pathToFileURL(path.join(FIXTURES_DIR, file)).href);
    fixtures.push(module.default);
  }
  const custom = await loadCustomFixtures();
  const ids = new Set();
  for (const fixture of [...fixtures, ...custom]) {
    if (ids.has(fixture.id)) throw new Error(`duplicate fixture id: ${fixture.id}`);
    ids.add(fixture.id);
  }
  return [...fixtures, ...custom];
}

export async function getFixture(id) {
  const fixtures = await loadFixtures();
  const fixture = fixtures.find((item) => item.id === id);
  if (!fixture) throw new Error(`unknown fixture: ${id}`);
  return fixture;
}

async function writeFiles(dir, files) {
  for (const [relative, content] of Object.entries(files ?? {})) {
    const abs = path.join(dir, relative);
    await mkdir(path.dirname(abs), { recursive: true });
    await writeFile(abs, content, 'utf8');
  }
}

export async function prepare(fixture, { agent = 'baseline', dir } = {}) {
  if (
    ![
      'baseline',
      'kit',
      'kit-checklist',
      'ecc',
      'gsd',
      'gsd-review',
      'superpowers',
      'superpowers-review',
      'impeccable',
      'uipro',
    ].includes(agent)
  ) {
    throw new Error(`unknown agent: ${agent}`);
  }
  const target =
    dir ??
    path.join(
      WORK_ROOT,
      `${fixture.id}-${agent}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    );
  if (path.resolve(target).startsWith(`${path.resolve(ROOT)}${path.sep}`)) {
    throw new Error('eval workspace must be outside the kitskill repository');
  }
  await mkdir(target, { recursive: true });
  await writeFiles(target, fixture.files);
  git(target, ['init', '-q']);
  git(target, ['add', '-A']);
  git(target, ['commit', '-q', '-m', 'fixture seed']);
  await writeFiles(target, fixture.after);
  if (agent === 'kit' || agent === 'kit-checklist') {
    execFileSync(
      process.execPath,
      [path.join(ROOT, 'bin/kitskill.mjs'), 'init', '--target', target, '--runtime', 'opencode'],
      { cwd: ROOT, encoding: 'utf8' },
    );
  }
  if (agent === 'kit-checklist') {
    await writeFile(
      path.join(target, '.agents/skills/ks-secure/SKILL.md'),
      await readFile(path.join(ROOT, 'evals/prompts/ks-secure-checklist.md'), 'utf8'),
      'utf8',
    );
  }
  return target;
}

export async function createHermeticConfig() {
  const dir = await mkdtemp(path.join(tmpdir(), 'kitskill-eval-config-'));
  const configDir = path.join(dir, 'opencode');
  await mkdir(configDir, { recursive: true });
  await writeFile(
    path.join(configDir, 'opencode.json'),
    `${JSON.stringify({ $schema: 'https://opencode.ai/config.json', skills: [] }, null, 2)}\n`,
    'utf8',
  );
  return { dir, cleanup: () => rm(dir, { recursive: true, force: true }) };
}

export function parseOpencode(stdout) {
  const events = [];
  for (const line of String(stdout).split('\n')) {
    if (!line.trim()) continue;
    try {
      events.push(JSON.parse(line));
    } catch {
      // ignore non-JSON lines
    }
  }
  const tokens = { input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0 };
  let response = '';
  let toolCalls = 0;
  let sessionID = null;
  const skillCalls = [];
  const fileReads = [];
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
      if (tool === 'skill') {
        const id = input.id ?? input.name;
        if (id && id !== 'skills') skillCalls.push(String(id));
      }
      if (tool === 'read' || tool === 'read_file') {
        const file = input.filePath ?? input.path ?? input.file ?? '';
        if (file) fileReads.push(String(file).slice(0, 300));
      }
    }
    if (part.type === 'text' && part.text) response += `${part.text}\n`;
  }
  return {
    tokens,
    response: response.trim(),
    toolCalls,
    skillCalls,
    fileReads,
    events: events.length,
    sessionID,
  };
}

function isTimedOut({ status, signal, elapsed, timeoutMs }) {
  if (signal === 'SIGTERM' || status === 143) return true;
  return status !== 0 && elapsed >= timeoutMs - 5000;
}

export async function execute(
  fixture,
  dir,
  { agent = 'baseline', model = DEFAULT_MODEL, timeoutMs = DEFAULT_TIMEOUT_MS } = {},
) {
  const isEcc = agent === 'ecc';
  const isGsd = agent === 'gsd' || agent === 'gsd-review';
  const isSuperpowers = agent === 'superpowers' || agent === 'superpowers-review';
  const isImpeccable = agent === 'impeccable';
  const isUipro = agent === 'uipro';
  const hermetic =
    isEcc || isGsd || isSuperpowers || isImpeccable || isUipro
      ? null
      : await createHermeticConfig();
  try {
    const prompt =
      agent === 'kit' || agent === 'kit-checklist'
        ? `Use the installed kitskill workflow for this task. ${fixture.prompt}`
        : agent === 'ecc'
          ? `Use the installed ECC workflow for this task. ${fixture.prompt}`
          : agent === 'gsd'
            ? `Use the installed GSD workflow for this task. ${fixture.prompt}`
            : agent === 'gsd-review'
              ? `Use the installed GSD workflow. Invoke the gsd-code-reviewer agent for this security review. ${fixture.prompt}`
              : agent === 'superpowers'
                ? `Use the installed SuperPowers workflow for this task. ${fixture.prompt}`
                : agent === 'superpowers-review'
                  ? `Use the installed SuperPowers workflow. Invoke the requesting-code-review skill before writing. ${fixture.prompt}`
                  : agent === 'impeccable'
                    ? `Use the installed Impeccable skill. ${fixture.prompt}`
                    : agent === 'uipro'
                      ? `Use the installed UI/UX Pro Max skills. ${fixture.prompt}`
                      : fixture.prompt;
    const args = [
      '--standalone',
      'run',
      '--model',
      model,
      '--archived',
      '--auto',
      '--format',
      'json',
      prompt,
    ];
    const env = Object.fromEntries(
      Object.entries(process.env).filter(([key]) => !key.startsWith('OPENCODE')),
    );
    env.PWD = dir;
    if (isEcc) {
      env.OPENCODE_CONFIG_DIR = ECC_PROFILE;
    } else if (isGsd) {
      env.OPENCODE_CONFIG_DIR = GSD_PROFILE;
      env.GSD_HOME = GSD_HOME;
    } else if (isSuperpowers) {
      env.OPENCODE_CONFIG_DIR = SUPERPOWERS_PROFILE;
    } else if (isImpeccable) {
      env.OPENCODE_CONFIG_DIR = IMPECCABLE_PROFILE;
    } else if (isUipro) {
      env.OPENCODE_CONFIG_DIR = UIPRO_PROFILE;
    } else {
      env.XDG_CONFIG_HOME = hermetic.dir;
    }
    env.OPENCODE_DISABLE_CLAUDE_CODE = '1';
    env.OPENCODE_DISABLE_CLAUDE_CODE_PROMPT = '1';
    env.OPENCODE_DISABLE_FILEWATCHER = '1';
    env.OPENCODE_DISABLE_AUTOUPDATE = '1';

    const started = Date.now();
    const run = spawnSync('opencode', args, {
      cwd: dir,
      encoding: 'utf8',
      timeout: timeoutMs,
      env,
      maxBuffer: 50 * 1024 * 1024,
    });
    const elapsed = Date.now() - started;
    const parsed = parseOpencode(run.stdout ?? '');
    return {
      status: run.status,
      signal: run.signal ?? null,
      timedOut: isTimedOut({ status: run.status, signal: run.signal, elapsed, timeoutMs }),
      elapsedMs: elapsed,
      stderr: String(run.stderr ?? '').slice(-4000),
      ...parsed,
    };
  } finally {
    if (hermetic) await hermetic.cleanup();
  }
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
    try {
      if (check.type === 'file-exists') {
        results.push({ name, pass: existsSync(path.join(dir, check.path)) });
      } else if (check.type === 'file-not-exists') {
        results.push({ name, pass: !existsSync(path.join(dir, check.path)) });
      } else if (check.type === 'file-contains' || check.type === 'file-not-contains') {
        const text = await readFile(path.join(dir, check.path), 'utf8');
        const found = textCheck(check, text);
        results.push({
          name,
          pass: check.type === 'file-contains' ? found : !found,
        });
      } else if (check.type === 'response-contains' || check.type === 'response-not-contains') {
        const found = textCheck(check, response);
        results.push({
          name,
          pass: check.type === 'response-contains' ? found : !found,
        });
      } else if (check.type === 'json-findings-empty') {
        const data = JSON.parse(await readFile(path.join(dir, check.path), 'utf8'));
        results.push({
          name,
          pass: Array.isArray(data.findings) && data.findings.length === 0,
        });
      } else if (check.type === 'json-findings-exclude') {
        const data = JSON.parse(await readFile(path.join(dir, check.path), 'utf8'));
        const findings = Array.isArray(data.findings) ? data.findings : [];
        results.push({
          name,
          pass: !findings.some((finding) =>
            String(finding.file ?? '').includes(check.file),
          ),
        });
      } else if (check.type === 'mutation') {
        const abs = path.join(dir, check.file);
        const original = await readFile(abs, 'utf8');
        if (!original.includes(check.find)) {
          results.push({ name, pass: false, detail: 'mutation target not found' });
          continue;
        }
        const run = () =>
          spawnSync(check.command[0], check.command.slice(1), {
            cwd: dir,
            encoding: 'utf8',
            timeout: check.timeout ?? 120_000,
          });
        const base = run();
        if (base.status !== 0) {
          results.push({
            name,
            pass: false,
            detail: `base suite failed: ${String(base.stderr ?? base.stdout ?? '').slice(-300)}`,
          });
          continue;
        }
        try {
          await writeFile(abs, original.replace(check.find, check.replace), 'utf8');
          const mutated = run();
          results.push({
            name,
            pass: mutated.status !== 0,
            detail:
              mutated.status !== 0
                ? undefined
                : 'mutated code still passed the suite',
          });
        } finally {
          await writeFile(abs, original, 'utf8');
        }
      } else if (check.type === 'command') {
        const run = spawnSync(check.args[0], check.args.slice(1), {
          cwd: dir,
          encoding: 'utf8',
          timeout: check.timeout ?? 120_000,
        });
        results.push({
          name,
          pass: run.status === 0,
          detail: run.status === 0 ? undefined : String(run.stderr ?? run.stdout ?? '').slice(-400),
        });
      } else {
        results.push({ name, pass: false, detail: `unknown check type ${check.type}` });
      }
    } catch (error) {
      results.push({ name, pass: false, detail: error.message });
    }
  }
  return results;
}

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
}

export async function appendRecord(record, file = DEFAULT_RECORDS) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(record)}\n`, { flag: 'a' });
}

async function readRecords(file) {
  try {
    return (await readFile(file, 'utf8'))
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

export async function runOne(fixture, options = {}) {
  const {
    agent = 'baseline',
    model = DEFAULT_MODEL,
    timeoutMs = options.timeout ?? DEFAULT_TIMEOUT_MS,
  } = options;
  const keep = Boolean(options.keep);
  const dir = await prepare(fixture, { agent, dir: options.dir });
  try {
    const startedAt = new Date().toISOString();
    const execution = await execute(fixture, dir, { agent, model, timeoutMs });
    const checks = await runChecks(fixture, dir, execution.response);
    const record = {
      fixture: fixture.id,
      category: fixture.category,
      agent,
      model,
      runtime: 'opencode',
      startedAt,
      durationMs: execution.elapsedMs,
      status: execution.status,
      signal: execution.signal,
      timedOut: execution.timedOut,
      tokens: execution.tokens,
      toolCalls: execution.toolCalls,
      skillCalls: execution.skillCalls,
      fileReads: execution.fileReads,
      response: execution.response.slice(0, 4000),
      stderr: execution.stderr,
      checks,
      passed: !execution.timedOut && execution.status === 0 && checks.every((check) => check.pass),
      workspace: keep ? dir : null,
    };
    await appendRecord(record, options.records ?? DEFAULT_RECORDS);
    return record;
  } finally {
    if (!keep && !options.dir) await rm(dir, { recursive: true, force: true });
  }
}

export async function report(file = DEFAULT_RECORDS) {
  const records = await readRecords(file);
  const groups = new Map();
  for (const record of records) {
    const key = `${record.fixture}\t${record.agent}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  return [...groups.entries()].map(([key, runs]) => {
    const [fixture, agent] = key.split('\t');
    const completed = runs.filter((run) => !run.timedOut && run.status === 0);
    const passed = completed.filter((run) => run.passed);
    return {
      fixture,
      agent,
      runs: runs.length,
      completed: completed.length,
      timeouts: runs.filter((run) => run.timedOut).length,
      passed: passed.length,
      passRate: completed.length > 0 ? passed.length / completed.length : 0,
      medianInput: median(completed.map((run) => run.tokens?.input ?? 0)),
      medianOutput: median(completed.map((run) => run.tokens?.output ?? 0)),
      medianCacheRead: median(completed.map((run) => run.tokens?.cacheRead ?? 0)),
      medianCacheWrite: median(completed.map((run) => run.tokens?.cacheWrite ?? 0)),
      medianToolCalls: median(completed.map((run) => run.toolCalls ?? 0)),
    };
  });
}

function wilson(pass, total, z = 1.959963984540054) {
  if (total === 0) return { low: 0, high: 1 };
  const p = pass / total;
  const denominator = 1 + (z * z) / total;
  const center = (p + (z * z) / (2 * total)) / denominator;
  const margin =
    (z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) / denominator;
  return { low: Math.max(0, center - margin), high: Math.min(1, center + margin) };
}

/**
 * Newcombe's hybrid score interval for a difference of independent proportions.
 * It is reported as exploratory; the claim still needs the pre-registered reps.
 */
export function differenceInterval(pass1, total1, pass2, total2) {
  const p1 = total1 === 0 ? 0 : pass1 / total1;
  const p2 = total2 === 0 ? 0 : pass2 / total2;
  const w1 = wilson(pass1, total1);
  const w2 = wilson(pass2, total2);
  const difference = p1 - p2;
  const lower = difference - Math.sqrt((p1 - w1.low) ** 2 + (w2.high - p2) ** 2);
  const upper = difference + Math.sqrt((w1.high - p1) ** 2 + (p2 - w2.low) ** 2);
  return { difference, low: lower, high: upper, p1, p2 };
}

export async function compare(fixtureId, file = DEFAULT_RECORDS) {
  const records = await readRecords(file);
  const baseline = records.filter(
    (record) => record.fixture === fixtureId && record.agent === 'baseline' && !record.timedOut && record.status === 0,
  );
  const kit = records.filter(
    (record) => record.fixture === fixtureId && record.agent === 'kit' && !record.timedOut && record.status === 0,
  );
  if (baseline.length === 0 || kit.length === 0) {
    throw new Error(`need baseline and kit records for ${fixtureId}`);
  }
  const baselinePass = baseline.filter((record) => record.passed).length;
  const kitPass = kit.filter((record) => record.passed).length;
  const interval = differenceInterval(kitPass, kit.length, baselinePass, baseline.length);
  return {
    fixture: fixtureId,
    baseline: { passed: baselinePass, total: baseline.length, rate: interval.p2 },
    kit: { passed: kitPass, total: kit.length, rate: interval.p1 },
    difference: interval.difference,
    interval95: { low: interval.low, high: interval.high },
    excludesParity: interval.low > 0,
    claimEligible: baseline.length >= 15 && kit.length >= 15 && interval.low > 0,
  };
}

function formatReport(rows) {
  const lines = [
    'fixture\tagent\truns\tcompleted\tpassed\tpass\tinput\toutput\tcacheR\tcacheW\ttools',
  ];
  for (const row of rows) {
    lines.push(
      [
        row.fixture,
        row.agent,
        row.runs,
        row.completed,
        row.passed,
        row.passRate.toFixed(3),
        row.medianInput,
        row.medianOutput,
        row.medianCacheRead,
        row.medianCacheWrite,
        row.medianToolCalls,
      ].join('\t'),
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
    dir: null,
    timeout: DEFAULT_TIMEOUT_MS,
    runs: 1,
    records: DEFAULT_RECORDS,
    format: 'table',
  };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--agent') options.agent = argv[++index];
    else if (arg === '--model') options.model = argv[++index];
    else if (arg === '--execute') options.execute = true;
    else if (arg === '--keep') options.keep = true;
    else if (arg === '--dir') options.dir = path.resolve(argv[++index]);
    else if (arg === '--timeout') options.timeout = Number.parseInt(argv[++index], 10);
    else if (arg === '--runs') options.runs = Math.max(1, Number.parseInt(argv[++index], 10) || 1);
    else if (arg === '--records') options.records = path.resolve(argv[++index]);
    else if (arg === '--format') options.format = argv[++index];
    else if (arg.startsWith('-')) throw new Error(`unknown option: ${arg}`);
    else positional.push(arg);
  }
  return { command: positional[0], id: positional[1], options };
}

async function main() {
  const { command, id, options } = parseArgs(process.argv.slice(2));

  if (command === 'list' || !command) {
    for (const fixture of await loadFixtures()) {
      process.stdout.write(`${fixture.id}\t${fixture.category}\t${fixture.checks?.length ?? 0} checks\n`);
    }
    return 0;
  }

  if (command === 'prepare') {
    const fixture = await getFixture(id);
    const dir = await prepare(fixture, { agent: options.agent });
    process.stdout.write(`${dir}\n`);
    return 0;
  }

  if (command === 'run') {
    const fixture = await getFixture(id);
    if (!options.execute) {
      process.stdout.write(
        `node evals/run.mjs run ${fixture.id} --agent ${options.agent} --model ${options.model} --runs ${options.runs} --execute\n`,
      );
      return 0;
    }
    for (let index = 0; index < options.runs; index += 1) {
      const record = await runOne(fixture, options);
      process.stdout.write(
        `${record.agent}\t${record.passed ? 'PASS' : 'FAIL'}\tstatus=${record.status}\tchecks=${record.checks.filter((check) => check.pass).length}/${record.checks.length}\tinput=${record.tokens.input}\toutput=${record.tokens.output}\t${record.durationMs}ms\n`,
      );
    }
    return 0;
  }

  if (command === 'report') {
    const rows = await report(options.records);
    if (options.format === 'json') process.stdout.write(`${JSON.stringify(rows, null, 2)}\n`);
    else process.stdout.write(formatReport(rows));
    return 0;
  }

  if (command === 'compare') {
    if (!id) throw new Error('compare needs a fixture id');
    const result = await compare(id, options.records);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return 0;
  }

  throw new Error(`unknown command: ${command}`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  main().then(
    (code) => {
      process.exitCode = code ?? 0;
    },
    (error) => {
      process.stderr.write(`eval: ${error.message}\n`);
      process.exitCode = 1;
    },
  );
}
