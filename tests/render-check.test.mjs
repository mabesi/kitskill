import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { cleanup, runScript, tempDir, write } from './helpers.mjs';

test('render-check prints help', () => {
  const result = runScript('render-check.mjs', ['--help']);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Usage:/);
});

test('render-check captures desktop and mobile, or skips without Chrome', async () => {
  const dir = await tempDir();
  try {
    await write(dir, 'index.html', '<!doctype html><html lang="en"><body><h1>Test</h1></body></html>');
    const result = runScript('render-check.mjs', ['index.html', '--out', 'renders', '--json'], {
      cwd: dir,
    });
    if (result.status === 2) {
      assert.match(result.stderr, /UNVERIFIED/);
      return;
    }
    assert.equal(result.status, 0, result.stderr);
    const output = JSON.parse(result.stdout);
    assert.equal(output.renders.length, 2);
    for (const file of output.renders) {
      assert.ok(existsSync(path.join(dir, file)), `${file} missing`);
    }
  } finally {
    await cleanup(dir);
  }
});
