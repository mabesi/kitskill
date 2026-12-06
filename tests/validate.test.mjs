import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

import { ROOT } from './helpers.mjs';
import {
  countLines,
  isSafeRelativePath,
  routerBudget,
  validateManifest,
  assertManifest,
} from '../lib/validate.mjs';

const validManifest = {
  schema: 1,
  package: 'kitskill',
  version: '0.3.0-alpha.0',
  runtime: 'opencode',
  files: [
    {
      path: '.kitskill/router.md',
      sha256: 'a'.repeat(64),
      template: 'templates/core/router.md',
      templateSha256: 'b'.repeat(64),
      mode: 'managed',
    },
  ],
  blocks: [
    {
      path: 'AGENTS.md',
      start: '<!-- k:start -->',
      end: '<!-- k:end -->',
      sha256: 'c'.repeat(64),
      created: true,
    },
  ],
};

test('isSafeRelativePath accepts normal project paths', () => {
  assert.equal(isSafeRelativePath('.kitskill/router.md'), true);
  assert.equal(isSafeRelativePath('state/STATE.md'), true);
});

test('isSafeRelativePath rejects absolute, empty, and escaping paths', () => {
  assert.equal(isSafeRelativePath(''), false);
  assert.equal(isSafeRelativePath('/etc/passwd'), false);
  assert.equal(isSafeRelativePath('../x'), false);
  assert.equal(isSafeRelativePath('a/../../x'), false);
  assert.equal(isSafeRelativePath('a\0b'), false);
});

test('validateManifest accepts a valid manifest', () => {
  assert.deepEqual(validateManifest(validManifest), []);
  assert.equal(assertManifest(validManifest), validManifest);
});

test('validateManifest reports schema, path, hash, and mode issues', () => {
  const issues = validateManifest({
    ...validManifest,
    schema: 2,
    package: 'other',
    files: [{ path: '/abs', sha256: 'nope', template: '', mode: 'weird' }],
  });
  assert.ok(issues.some((issue) => issue.includes('schema')));
  assert.ok(issues.some((issue) => issue.includes('package')));
  assert.ok(issues.some((issue) => issue.includes('safe relative path')));
  assert.ok(issues.some((issue) => issue.includes('sha256')));
  assert.ok(issues.some((issue) => issue.includes('mode')));
  assert.throws(() => assertManifest({}), /invalid manifest/);
});

test('countLines handles CRLF and empty input', () => {
  assert.equal(countLines(''), 0);
  assert.equal(countLines('a'), 1);
  assert.equal(countLines('a\r\nb'), 2);
});

test('router stays within the estimated token cap', async () => {
  const text = await readFile(path.join(ROOT, 'templates/core/router.md'), 'utf8');
  const budget = routerBudget(text);
  assert.equal(budget.withinCap, true);
  assert.ok(budget.tokens <= 900, `router used ${budget.tokens} estimated tokens`);
});
