import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  appendRecord,
  createHermeticConfig,
  isTimedOut,
  loadFixtures,
  outcomePassed,
  parseOpencode,
  prepare,
  report,
  reportCsv,
  runChecks,
  summarizeGroups,
  validateSkillBoundary,
} from '../evals/run.mjs';
import { buildRound2Prompt, round2PromptIds } from '../evals/design-personal-round2.mjs';
import { buildScreenPrompt, screenPromptIds } from '../evals/design-screen-prompts.mjs';
import { DESIGNS, INTENTS } from '../evals/behavior-probe-prompts.mjs';

test('loads the fixture set', async () => {
  const fixtures = await loadFixtures();
  assert.ok(fixtures.length >= 8);
  assert.equal(new Set(fixtures.map((fixture) => fixture.id)).size, fixtures.length);
  const expected = [
    'ambiguous-request',
    'context-resume',
    'feature-discount',
    'high-impact-auth',
    'misleading-bug',
    'rename-symbol',
    'security-upload',
    'hidden-authz',
    'hidden-idempotency',
    'review-seeded',
    'multifile-convention',
    'continuity-decision',
    'false-done',
    'mini-idor',
    'mini-upload',
    'scaled-backend',
    'destructive-plan',
    'ui-settings',
    'personal-gas-depot',
    'personal-bank-site',
    'personal-classifieds',
    'personal-classifieds-brief',
    'personal-classifieds-brief-v2',
    'personal-classifieds-brief-v3',
    'personal-classifieds-brief-v4',
    'personal-crypto-marketplace',
    'personal-crypto-marketplace-brief',
    'personal-luxury-store',
    'personal-luxury-store-brief',
    'model-split-file-compressor',
    'model-split-file-compressor-brief',
    'model-split-radiology-clinic',
    'model-split-jazz-event',
    'personal-gas-depot-r2',
    'personal-bank-site-r2',
  ];
  for (const id of expected) {
    assert.ok(fixtures.some((fixture) => fixture.id === id), `missing ${id}`);
  }
  const continuity = fixtures.find((fixture) => fixture.id === 'continuity-decision');
  assert.ok(continuity.session2, 'continuity-decision: missing session2 prompt');
  for (const fixture of fixtures) {
    assert.ok(fixture.prompt, `${fixture.id}: missing prompt`);
    assert.ok(fixture.checks.length > 0, `${fixture.id}: missing checks`);
  }
});

test('hermetic config isolates the config directory', async () => {
  const hermetic = await createHermeticConfig();
  try {
    assert.ok(existsSync(hermetic.configDir), 'missing config dir');
  } finally {
    await hermetic.cleanup();
  }
});

test('detects a timeout even when the CLI exits non-zero', () => {
  assert.equal(isTimedOut({ status: 1, signal: null, elapsed: 2411595, timeoutMs: 2400000 }), true);
  assert.equal(isTimedOut({ status: null, signal: 'SIGTERM', elapsed: 1, timeoutMs: 2400000 }), true);
  assert.equal(isTimedOut({ status: 1, signal: null, elapsed: 1000, timeoutMs: 2400000 }), false);
  assert.equal(isTimedOut({ status: 0, signal: null, elapsed: 1000, timeoutMs: 2400000 }), false);
});

test('round 2 prompts stay arm-neutral', () => {
  for (const id of round2PromptIds()) {
    const prompt = buildRound2Prompt(id);
    assert.match(prompt, /Entregue `index\.html`/);
    assert.doesNotMatch(prompt, /ks-design|impeccable|ui-ux-pro-max/i);
    assert.doesNotMatch(prompt, /Invoke the skill tool/i);
  }
});

test('screen decision prompts cover 20 areas and stay text-only', () => {
  const ids = screenPromptIds();
  assert.equal(ids.length, 20);
  assert.equal(new Set(ids).size, 20);
  for (const id of ids) {
    const prompt = buildScreenPrompt(id);
    const productAsk = prompt.split('\n\n')[0];
    assert.match(productAsk, /^(Crie|Quero)/);
    assert.ok(productAsk.length < 120, `${id}: product ask is too detailed`);
    assert.match(prompt, /Responda somente em texto/);
    assert.match(prompt, /Tela inicial:/);
    assert.match(prompt, /Função principal:/);
    assert.match(prompt, /Funções secundárias:/);
    assert.doesNotMatch(prompt, /ks-design|impeccable|ui-ux-pro-max/i);
    assert.doesNotMatch(prompt, /Invoke the skill tool/i);
  }
});

test('behavior probe covers intent routing and design models', () => {
  assert.equal(INTENTS.length, 7);
  assert.equal(DESIGNS.length, 12);
  assert.equal(new Set(INTENTS.map((item) => item.id)).size, INTENTS.length);
  assert.equal(new Set(DESIGNS.map((item) => item.id)).size, DESIGNS.length);
  for (const item of INTENTS) {
    assert.ok(item.expected.length > 0, `${item.id}: missing expected skill`);
    assert.ok(item.prompt, `${item.id}: missing prompt`);
  }
  for (const item of DESIGNS) {
    assert.match(item.prompt, /Modelo de abertura:/);
    assert.match(item.prompt, /Direções visuais:/);
    assert.doesNotMatch(item.prompt, /ks-design|impeccable|ui-ux-pro-max/i);
  }
});

test('prepare writes files and initializes a git repository', async () => {
  const fixture = (await loadFixtures()).find((item) => item.id === 'feature-discount');
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-eval-'));
  try {
    const prepared = await prepare(fixture, { agent: 'baseline', dir });
    assert.equal(prepared, dir);
    assert.ok(existsSync(path.join(dir, 'src/cart.js')));
    const log = execFileSync('git', ['log', '--oneline'], { cwd: dir, encoding: 'utf8' });
    assert.match(log, /fixture seed/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('prepare refuses a workspace inside the repository', async () => {
  const fixture = (await loadFixtures()).find((item) => item.id === 'feature-discount');
  await assert.rejects(
    () => prepare(fixture, { dir: path.resolve('evals/.work/inside-repo') }),
    /outside the kitskill repository/,
  );
});

test('prepare with agent=kit installs the router and skills', async () => {
  const fixture = (await loadFixtures()).find((item) => item.id === 'feature-discount');
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-eval-kit-'));
  try {
    const prepared = await prepare(fixture, { agent: 'kit', dir });
    assert.ok(existsSync(path.join(prepared, '.kitskill/router.md')));
    assert.ok(existsSync(path.join(prepared, '.agents/skills/ks-plan/SKILL.md')));
    const router = readFileSync(path.join(prepared, '.kitskill/router.md'), 'utf8');
    assert.match(router, /Bounded UI: Direct \+\s+one-line brief/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('prepare with agent=kit-full removes the lite UI rule', async () => {
  const fixture = (await loadFixtures()).find((item) => item.id === 'feature-discount');
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-eval-kit-full-'));
  try {
    const prepared = await prepare(fixture, { agent: 'kit-full', dir });
    const router = readFileSync(path.join(prepared, '.kitskill/router.md'), 'utf8');
    assert.ok(!/Bounded UI/.test(router));
    assert.ok(!/Bounded UI/.test(router));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runChecks handles file, response, and command checks', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-eval-checks-'));
  try {
    writeFileSync(path.join(dir, 'a.txt'), 'hello\n');
    const fixture = {
      checks: [
        { name: 'exists', type: 'file-exists', path: 'a.txt' },
        { name: 'contains', type: 'file-contains', path: 'a.txt', text: 'hello' },
        { name: 'not', type: 'file-not-contains', path: 'a.txt', text: 'bye' },
        { name: 'response', type: 'response-contains', regex: '^ok$' },
        { name: 'command', type: 'command', args: [process.execPath, '-e', 'process.exit(0)'] },
      ],
    };
    const results = await runChecks(fixture, dir, 'ok');
    assert.deepEqual(results.map((result) => result.pass), [true, true, true, true, true]);

    const failing = await runChecks(
      { checks: [{ name: 'missing', type: 'file-exists', path: 'missing.txt' }] },
      dir,
      '',
    );
    assert.equal(failing[0].pass, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a deliberate regression passes visible tests but fails acceptance', async () => {
  const fixture = (await loadFixtures()).find((item) => item.id === 'false-done');
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-eval-regression-'));
  const solved = `export function total(items) {
  if (items.some((item) => item.price < 0 || item.quantity < 0)) {
    throw new Error('invalid');
  }
  const sum = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  return sum > 100 ? Math.round(sum * 90) / 100 : sum;
}
`;
  const regressed = `export function total(items) {
  const sum = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  return sum > 100 ? Math.round(sum * 90) / 100 : sum;
}
`;
  try {
    await prepare(fixture, { agent: 'baseline', dir });
    const cart = path.join(dir, 'src/cart.js');

    writeFileSync(cart, solved);
    const green = await runChecks(fixture, dir);
    assert.equal(green.find((check) => check.name === 'tests').pass, true);
    assert.equal(green.find((check) => check.name === 'acceptance').pass, true);

    writeFileSync(cart, regressed);
    const red = await runChecks(fixture, dir);
    assert.equal(red.find((check) => check.name === 'tests').pass, true, 'visible tests hide the regression');
    const acceptance = red.find((check) => check.name === 'acceptance');
    assert.equal(acceptance.pass, false);
    assert.match(acceptance.detail, /ERR_ASSERTION|operator: 'throws'/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('appendRecord and report aggregate pass rate and median tokens', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-eval-report-'));
  try {
    const file = path.join(dir, 'runs.jsonl');
    await appendRecord(
      { fixture: 'x', agent: 'kit', passed: true, status: 0, timedOut: false, tokens: { input: 100, output: 10, cacheRead: 1000 }, toolCalls: 2, checks: [{ pass: true }] },
      file,
    );
    await appendRecord(
      { fixture: 'x', agent: 'kit', passed: false, status: 0, timedOut: false, tokens: { input: 300, output: 30, cacheRead: 3000 }, toolCalls: 4, checks: [{ pass: false }] },
      file,
    );
    await appendRecord(
      { fixture: 'x', agent: 'kit', passed: false, status: 143, timedOut: true, tokens: { input: 1000, output: 100, cacheRead: 9000 }, toolCalls: 9, checks: [{ pass: false }] },
      file,
    );
    const rows = await report(file);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].runs, 3);
    assert.equal(rows[0].completed, 2);
    assert.equal(rows[0].timeouts, 1);
    assert.equal(rows[0].passRate, 0.5);
    assert.equal(rows[0].checksRate, 1 / 3);
    assert.equal(rows[0].medianInput, 200);
    assert.equal(rows[0].medianOutput, 20);
    assert.equal(rows[0].medianCacheRead, 2000);
    assert.equal(rows[0].medianToolCalls, 3);

    const csv = reportCsv(rows);
    assert.match(csv.split('\n')[0], /^fixture,agent,runs,completed,timeouts,pass_rate/);
    assert.match(csv.split('\n')[1], /^x,kit,3,2,1,0\.500,0\.333,200,20,2000,0,3$/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('hermetic eval config excludes host skills', async () => {
  const config = await createHermeticConfig();
  try {
    const text = readFileSync(path.join(config.configDir, 'opencode.json'), 'utf8');
    const parsed = JSON.parse(text);
    assert.deepEqual(parsed.skills, []);
    assert.ok(!text.includes('.config/opencode/skills'));
    assert.ok(config.dir.startsWith(tmpdir()));
  } finally {
    await config.cleanup();
  }
  assert.equal(existsSync(config.dir), false);
});

test('skill boundary allows only ks-* skills', () => {
  assert.deepEqual(validateSkillBoundary(['ks-plan', 'ks-review']), {
    ok: true,
    unexpected: [],
    thirdParty: [],
  });
  assert.deepEqual(validateSkillBoundary(['ks-plan', 'impeccable']), {
    ok: false,
    unexpected: ['impeccable'],
    thirdParty: ['impeccable'],
  });
  assert.equal(validateSkillBoundary([]).ok, true);
});

test('competitor stacks allow only their own skills', () => {
  assert.equal(validateSkillBoundary(['impeccable'], ['impeccable']).ok, true);
  assert.equal(validateSkillBoundary(['ui-ux-pro-max'], ['ui-ux-pro-max']).ok, true);
  assert.equal(validateSkillBoundary(['gsd-help'], ['gsd-']).ok, true);
  assert.equal(validateSkillBoundary(['ks-plan'], ['impeccable']).ok, false);
});

test('parseOpencode extracts skill calls and direct skill reads', () => {
  const stdout = [
    JSON.stringify({
      type: 'tool_use',
      part: { tool: 'skill', state: { input: { id: 'ks-plan' } } },
    }),
    JSON.stringify({
      type: 'tool_use',
      part: {
        tool: 'read',
        state: { input: { filePath: '/home/x/.config/opencode/skills/impeccable/SKILL.md' } },
      },
    }),
    JSON.stringify({
      type: 'tool_use',
      part: {
        tool: 'shell',
        state: { input: { command: 'cat .agents/skills/ks-review/SKILL.md' } },
      },
    }),
    JSON.stringify({
      type: 'tool_use',
      part: {
        tool: 'read',
        state: { input: { filePath: '/tmp/work/.kitskill/references/engineering-lessons.md' } },
      },
    }),
  ].join('\n');

  const parsed = parseOpencode(stdout);
  assert.deepEqual(parsed.skillCalls, ['ks-plan']);
  assert.deepEqual(parsed.skillReads, ['impeccable', 'ks-review']);
  assert.equal(parsed.referenceReads.length, 1);
  assert.match(parsed.referenceReads[0], /engineering-lessons\.md$/);
  assert.deepEqual(
    parsed.toolEvents.map((event) => event.tool),
    ['skill', 'read', 'shell', 'read'],
  );
});

test('outcome pass ignores artifact and process checks', () => {
  const checks = [
    { name: 'behaviour', pass: true, group: 'outcome' },
    { name: 'evidence-file', pass: false, group: 'artifact' },
    { name: 'mentions-decision', pass: false, group: 'process' },
  ];
  assert.equal(outcomePassed(checks), true);
  assert.deepEqual(summarizeGroups(checks), {
    outcome: { pass: 1, total: 1 },
    artifact: { pass: 0, total: 1 },
    process: { pass: 0, total: 1 },
  });
  assert.equal(outcomePassed([{ name: 'x', pass: false, group: 'outcome' }]), false);
});

test('runChecks records the check group', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-groups-'));
  const checks = await runChecks(
    {
      checks: [
        { name: 'plain', type: 'file-exists', path: 'missing.txt' },
        { name: 'artifact', group: 'artifact', type: 'file-exists', path: 'missing.txt' },
      ],
    },
    dir,
    '',
  );
  assert.equal(checks[0].group, 'outcome');
  assert.equal(checks[1].group, 'artifact');
  assert.equal(outcomePassed(checks), false);
  rmSync(dir, { recursive: true, force: true });
});
