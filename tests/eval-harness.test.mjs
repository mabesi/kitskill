import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

import {
  differenceInterval,
  loadCustomFixtures,
  loadFixtures,
  parseOpencode,
  prepare,
  runChecks,
} from '../evals/run.mjs';
import { cleanup, tempDir, write } from './helpers.mjs';

test('parseOpencode reads tokens, response, tool calls, and skill calls', () => {
  const stdout = [
    JSON.stringify({
      type: 'step_finish',
      part: { tokens: { input: 10, output: 2, reasoning: 1, cache: { read: 3, write: 4 } } },
    }),
    JSON.stringify({ type: 'tool_use', part: { tool: 'skill', state: { input: { id: 'ks-secure' } } } }),
    JSON.stringify({
      type: 'tool_use',
      part: { tool: 'read', state: { input: { filePath: '/x/SKILL.md' } } },
    }),
    JSON.stringify({ type: 'text', part: { type: 'text', text: 'hello' } }),
  ].join('\n');
  const parsed = parseOpencode(stdout);
  assert.deepEqual(parsed.tokens, { input: 10, output: 2, reasoning: 1, cacheRead: 3, cacheWrite: 4 });
  assert.equal(parsed.toolCalls, 2);
  assert.deepEqual(parsed.skillCalls, ['ks-secure']);
  assert.deepEqual(parsed.fileReads, ['/x/SKILL.md']);
  assert.equal(parsed.response, 'hello');
});

test('differenceInterval separates a strong gain from parity', () => {
  const strong = differenceInterval(14, 15, 1, 15);
  assert.ok(strong.low > 0);
  assert.ok(strong.high > strong.low);

  const parity = differenceInterval(8, 15, 8, 15);
  assert.ok(parity.low < 0);
  assert.ok(parity.high > 0);
});

test('runChecks evaluates files, response text, and commands', async () => {
  const dir = await tempDir();
  try {
    await write(dir, 'security.json', '{"findings":[]}');
    const fixture = {
      checks: [
        { name: 'exists', type: 'file-exists', path: 'security.json' },
        {
          name: 'contains',
          type: 'file-contains',
          path: 'security.json',
          regex: 'findings',
        },
        {
          name: 'not-contains',
          type: 'file-not-contains',
          path: 'security.json',
          regex: 'secret',
        },
        { name: 'empty-findings', type: 'json-findings-empty', path: 'security.json' },
        {
          name: 'exclude-clean-file',
          type: 'json-findings-exclude',
          path: 'security.json',
          file: 'src/http.js',
        },
        { name: 'response', type: 'response-contains', text: 'done' },
        { name: 'response-not', type: 'response-not-contains', text: 'error' },
        { name: 'command', type: 'command', args: [process.execPath, '-e', 'process.exit(0)'] },
      ],
    };
    const results = await runChecks(fixture, dir, 'done');
    assert.equal(results.every((result) => result.pass), true, JSON.stringify(results));
  } finally {
    await cleanup(dir);
  }
});

test('runChecks fails when a requested file is missing', async () => {
  const dir = await tempDir();
  try {
    const results = await runChecks(
      { checks: [{ name: 'missing', type: 'file-exists', path: 'missing.json' }] },
      dir,
    );
    assert.equal(results[0].pass, false);
  } finally {
    await cleanup(dir);
  }
});

test('prepare creates a hermetic baseline workspace and a kit workspace', async () => {
  const fixture = {
    id: 'tmp-fixture',
    category: 'test',
    prompt: 'noop',
    files: { 'README.md': '# tmp\n' },
    checks: [],
  };
  const baseline = await prepare(fixture, { agent: 'baseline', dir: path.join(await tempDir(), 'base') });
  const kit = await prepare(fixture, { agent: 'kit', dir: path.join(await tempDir(), 'kit') });
  try {
    assert.equal(existsSync(path.join(baseline, 'README.md')), true);
    assert.equal(existsSync(path.join(baseline, '.kitskill')), false);
    assert.equal(existsSync(path.join(kit, '.kitskill/router.md')), true);
    assert.equal(existsSync(path.join(kit, '.agents/skills/ks-secure/SKILL.md')), true);
  } finally {
    await rm(path.dirname(baseline), { recursive: true, force: true });
    await rm(path.dirname(kit), { recursive: true, force: true });
  }
});

test('prepare replaces the skill with the compact checklist for the checklist arm', async () => {
  const fixture = {
    id: 'tmp-checklist',
    category: 'test',
    prompt: 'noop',
    files: { 'README.md': '# tmp\n' },
    checks: [],
  };
  const dir = await prepare(fixture, {
    agent: 'kit-checklist',
    dir: path.join(await tempDir(), 'checklist'),
  });
  try {
    const skill = await readFile(path.join(dir, '.agents/skills/ks-secure/SKILL.md'), 'utf8');
    assert.match(skill, /Checklist/);
    assert.doesNotMatch(skill, /Twelve questions/);
  } finally {
    await rm(path.dirname(dir), { recursive: true, force: true });
  }
});

test('loadCustomFixtures reads prompt, files, and checks', async () => {
  const dir = await tempDir();
  try {
    await write(dir, 'task/prompt.md', 'Build the custom thing.\n');
    await write(
      dir,
      'task/fixture.json',
      JSON.stringify({
        id: 'custom-task',
        category: 'custom',
        checks: [{ name: 'writes-output', type: 'file-exists', path: 'out.md' }],
      }),
    );
    await write(dir, 'task/files/src/app.js', 'export const value = 1;\n');
    const fixtures = await loadCustomFixtures(dir);
    assert.equal(fixtures.length, 1);
    assert.equal(fixtures[0].id, 'custom-task');
    assert.equal(fixtures[0].prompt, 'Build the custom thing.');
    assert.equal(fixtures[0].files['src/app.js'], 'export const value = 1;\n');
    assert.equal(fixtures[0].checks[0].name, 'writes-output');
  } finally {
    await cleanup(dir);
  }
});

test('the release-security fixture is loadable', async () => {
  const fixtures = await loadFixtures();
  assert.ok(fixtures.some((fixture) => fixture.id === 'release-security'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'release-security-clean'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'release-security-tenant'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'heldout-security'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'heldout-injection'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'heldout-role'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'heldout-supplychain'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'heldout-subtle'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'heldout-xss'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'heldout-surface'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'review-seeded'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'review-clean'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'review-seeded-2'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'test-mutation'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'plan-conflict'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'plan-ambiguity'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'data-migration'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'build-idempotency'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'api-contract'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'deliver-handoff'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'deliver-incident'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'deliver-onboarding'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'design-brief'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'design-reject'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'design-blind'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'design-blind-reject'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'design-fit'));
  assert.ok(fixtures.some((fixture) => fixture.id === 'search-first'));
});
