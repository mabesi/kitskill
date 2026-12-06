import assert from 'node:assert/strict';
import test from 'node:test';

import { cleanup, commit, initGit, runScript, tempDir, write } from './helpers.mjs';
import { globToRegExp, guard, isAllowed } from '../templates/scripts/scope-guard.mjs';

test('globToRegExp handles single stars, double stars, and questions', () => {
  assert.equal(globToRegExp('src/*.js').test('src/a.js'), true);
  assert.equal(globToRegExp('src/*.js').test('src/deep/a.js'), false);
  assert.equal(globToRegExp('src/**'.replace('/**', '/**/*.js')).test('src/deep/a.js'), true);
  assert.equal(globToRegExp('**/*.js').test('a.js'), true);
  assert.equal(globToRegExp('a?.js').test('ab.js'), true);
});

test('isAllowed matches exact paths and globs', () => {
  assert.equal(isAllowed('src/a.js', ['src/a.js']), true);
  assert.equal(isAllowed('src/a.js', ['src/**']), true);
  assert.equal(isAllowed('other.txt', ['src/**']), false);
});

test('guard separates inside and outside changes', async () => {
  const dir = await tempDir();
  try {
    initGit(dir);
    await write(dir, 'src/a.js', 'a\n');
    await write(dir, 'other.txt', 'x\n');
    commit(dir, 'base');
    await write(dir, 'src/a.js', 'a\nb\n');
    await write(dir, 'other.txt', 'x\ny\n');

    const result = guard(dir, { base: 'HEAD', allow: ['src/**'] });
    assert.deepEqual(result.inside, ['src/a.js']);
    assert.deepEqual(result.outside, ['other.txt']);
    assert.equal(result.ok, false);
  } finally {
    await cleanup(dir);
  }
});

test('guard requires at least one allow pattern', async () => {
  await assert.rejects(async () => guard(process.cwd(), { allow: [] }), /at least one/);
});

test('scope-guard CLI returns 1 when a file is outside the scope', async () => {
  const dir = await tempDir();
  try {
    initGit(dir);
    await write(dir, 'src/a.js', 'a\n');
    commit(dir, 'base');
    await write(dir, 'src/a.js', 'a\nb\n');
    await write(dir, 'other.txt', 'x\n');

    const fail = runScript('scope-guard.mjs', ['--base', 'HEAD', '--allow', 'src/**'], { cwd: dir });
    assert.equal(fail.status, 1);
    assert.match(fail.stdout, /other\.txt/);

    const pass = runScript(
      'scope-guard.mjs',
      ['--base', 'HEAD', '--allow', 'src/**', '--allow', 'other.txt'],
      { cwd: dir },
    );
    assert.equal(pass.status, 0, pass.stdout + pass.stderr);
  } finally {
    await cleanup(dir);
  }
});
