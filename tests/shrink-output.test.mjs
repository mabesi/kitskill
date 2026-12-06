import assert from 'node:assert/strict';
import test from 'node:test';

import { runScript } from './helpers.mjs';
import { shrink } from '../templates/scripts/shrink-output.mjs';

test('shrink strips ANSI escapes', () => {
  const result = shrink('\u001b[31mError:\u001b[0m boom');
  assert.equal(result.text, 'Error: boom');
});

test('shrink collapses consecutive duplicate lines', () => {
  const result = shrink('same\nsame\nsame\nnext');
  assert.equal(result.text, 'same (x3)\nnext');
});

test('shrink drops progress and package-manager noise', () => {
  const result = shrink('npm notice foo\nprogress 10%\nprogress 20%\nsame\nsame\nwarning: keep');
  assert.equal(result.text, 'same (x2)\nwarning: keep');
});

test('shrink keeps error lines even when they look like noise', () => {
  const result = shrink('error: failed to build\n');
  assert.equal(result.text, 'error: failed to build');
});

test('shrink handles carriage-return progress lines', () => {
  const result = shrink('progress 10%\rprogress 90%\ndone');
  assert.equal(result.text, 'done');
});

test('shrink caps the number of lines and marks the omission', () => {
  const source = Array.from({ length: 50 }, (_, index) => `line ${index}`).join('\n');
  const result = shrink(source, { maxLines: 10 });
  assert.match(result.text, /lines omitted/);
  assert.ok(result.stats.outputLines <= 11);
});

test('shrink caps the number of bytes', () => {
  const source = Array.from({ length: 20 }, () => 'x'.repeat(80)).join('\n');
  const result = shrink(source, { maxBytes: 200 });
  assert.ok(result.stats.outputBytes <= 200, `used ${result.stats.outputBytes} bytes`);
});

test('shrink accepts custom noise patterns', () => {
  const result = shrink('noise one\nkeep this\n', { noise: [/^noise/], keep: /keep/ });
  assert.equal(result.text, 'keep this');
});

test('the shrink-output CLI reads stdin and writes stdout', () => {
  const result = runScript('shrink-output.mjs', [], { input: 'a\na\nb\n' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'a (x2)\nb');
});
