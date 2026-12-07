import assert from 'node:assert/strict';
import test from 'node:test';

import { cleanup, commit, initGit, runScript, tempDir, write } from './helpers.mjs';
import { buildPacket, toMarkdown } from '../templates/scripts/review-packet.mjs';

async function repo() {
  const dir = await tempDir();
  initGit(dir);
  await write(dir, 'app.js', 'const a = 1;\n');
  await write(dir, 'app.test.js', 'test("a", () => {});\n');
  commit(dir, 'base');
  return dir;
}

test('review packet lists committed, working, and untracked files', async () => {
  const dir = await repo();
  try {
    await write(dir, 'app.js', 'const a = 1;\nconst b = 2;\n');
    await write(dir, 'notes.txt', 'note\n');
    const packet = buildPacket(dir, { base: 'HEAD' });
    assert.deepEqual(
      packet.files.map((file) => file.path),
      ['app.js', 'notes.txt'],
    );
    assert.equal(packet.stats.files, 2);
    assert.match(packet.diff, /\+const b = 2;/);
    assert.equal(packet.truncated, false);
    const markdown = toMarkdown(packet);
    assert.match(markdown, /# Review packet/);
    assert.match(markdown, /## Flags/);
    assert.match(markdown, /## Review checklist/);
    assert.match(markdown, /~~~diff/);
  } finally {
    await cleanup(dir);
  }
});

test('review packet flags source changes without a test change', async () => {
  const dir = await repo();
  try {
    await write(dir, 'app.js', 'const a = 1;\nconst b = 2;\n');
    const packet = buildPacket(dir, { base: 'HEAD' });
    assert.ok(packet.flags.some((flag) => flag.id === 'no-test-change'));
  } finally {
    await cleanup(dir);
  }
});

test('review packet flags possible secrets without printing them', async () => {
  const dir = await repo();
  try {
    await write(dir, 'config.js', 'const token = "sk-abcdefghijklmnop";\n');
    const packet = buildPacket(dir, { base: 'HEAD' });
    assert.ok(packet.flags.some((flag) => flag.id === 'possible-secret'));
    assert.doesNotMatch(JSON.stringify(packet.flags), /sk-abcdefghijklmnop/);
  } finally {
    await cleanup(dir);
  }
});

test('review packet truncates a large diff', async () => {
  const dir = await repo();
  try {
    await write(dir, 'app.js', `${'x'.repeat(500)}\n`);
    const packet = buildPacket(dir, { base: 'HEAD', maxBytes: 120 });
    assert.equal(packet.truncated, true);
    assert.match(packet.diff, /truncated/);
  } finally {
    await cleanup(dir);
  }
});

test('review-packet CLI emits JSON', async () => {
  const dir = await repo();
  try {
    await write(dir, 'app.js', 'const a = 1;\nconst b = 2;\n');
    const result = runScript('review-packet.mjs', ['--base', 'HEAD', '--json'], { cwd: dir });
    assert.equal(result.status, 0, result.stderr);
    const packet = JSON.parse(result.stdout);
    assert.equal(packet.base, 'HEAD');
    assert.ok(Array.isArray(packet.checklist) && packet.checklist.length > 0);
    assert.ok(packet.files.some((file) => file.path === 'app.js'));
  } finally {
    await cleanup(dir);
  }
});

test('review-packet fails outside a git repository', async () => {
  const dir = await tempDir();
  try {
    const result = runScript('review-packet.mjs', ['--base', 'HEAD'], { cwd: dir });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /review-packet:/);
  } finally {
    await cleanup(dir);
  }
});
