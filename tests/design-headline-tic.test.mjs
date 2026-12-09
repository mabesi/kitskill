import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import test from 'node:test';

import { cleanup, tempDir, write } from './helpers.mjs';

const checker = path.join(process.cwd(), 'evals/tools/design-quality-check.mjs');

test('headline tic rejects an italic accent word and accepts a plain headline', async () => {
  const dir = await tempDir();
  try {
    await write(dir, 'index.html', '<!doctype html><html lang="en"><h1>Private payroll credit</h1></html>');
    const plain = spawnSync(process.execPath, [checker, dir, 'headlineTic'], { encoding: 'utf8' });
    assert.equal(plain.status, 0, plain.stderr);

    await write(
      dir,
      'index.html',
      '<!doctype html><html lang="en"><h1>Credit with <em>ballast</em> in your paycheck</h1></html>',
    );
    const italic = spawnSync(process.execPath, [checker, dir, 'headlineTic'], { encoding: 'utf8' });
    assert.equal(italic.status, 1);
    assert.match(italic.stderr, /italic/);
  } finally {
    await cleanup(dir);
  }
});
