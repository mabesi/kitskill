import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

import { ROOT } from './helpers.mjs';

const packageJson = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8'));

test('the package has no runtime or dev dependencies', () => {
  assert.deepEqual(packageJson.dependencies ?? {}, {});
  assert.deepEqual(packageJson.devDependencies ?? {}, {});
});

test('the package exposes the CLI and the test scripts', () => {
  assert.equal(packageJson.bin.kitskill, './bin/kitskill.mjs');
  assert.equal(packageJson.scripts.test, 'node --test "tests/*.test.mjs"');
  assert.equal(
    packageJson.scripts['test:coverage'],
    'node --test --experimental-test-coverage "tests/*.test.mjs"',
  );
  assert.ok(packageJson.files.includes('templates/'));
  assert.ok(packageJson.files.includes('lib/'));
});

test('the bin entry starts with a shebang', async () => {
  const text = await readFile(path.join(ROOT, 'bin/kitskill.mjs'), 'utf8');
  assert.match(text, /^#!\/usr\/bin\/env node/);
});

test('the router has the required sections and no external URL', async () => {
  const text = await readFile(path.join(ROOT, 'templates/core/router.md'), 'utf8');
  for (const heading of ['Triage', 'Escalation floor', 'Stop conditions', 'Guardrails', 'Evidence']) {
    assert.match(text, new RegExp(`## ${heading}`, 'i'));
  }
  assert.doesNotMatch(text, /https?:\/\//);
});

test('shipped files do not import network modules', async () => {
  const files = [
    ...(await readdir(path.join(ROOT, 'lib'))).map((name) => path.join(ROOT, 'lib', name)),
    ...(await readdir(path.join(ROOT, 'templates/scripts'))).map((name) =>
      path.join(ROOT, 'templates/scripts', name),
    ),
  ].filter((file) => file.endsWith('.mjs'));
  const network =
    /(?:from|import)\s*\(?\s*['"](?:node:)?(?:http|https|net|tls|dns|dgram)['"]/;
  for (const file of files) {
    const text = await readFile(file, 'utf8');
    assert.doesNotMatch(text, network, `${path.relative(ROOT, file)} imports a network module`);
  }
});

test('all deterministic scripts are present and executable', async () => {
  const expected = [
    'security-audit.mjs',
    'scope-guard.mjs',
    'review-packet.mjs',
    'shrink-output.mjs',
    'ui-audit.mjs',
    'verify.mjs',
  ];
  for (const name of expected) {
    const info = await stat(path.join(ROOT, 'templates/scripts', name));
    assert.equal(info.isFile(), true);
    assert.ok((info.mode & 0o111) !== 0, `${name} is not executable`);
  }
});
