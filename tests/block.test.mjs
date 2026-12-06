import assert from 'node:assert/strict';
import test from 'node:test';

import { extractBlock, stripBlock, upsertBlock } from '../lib/block.mjs';

const START = '<!-- k:start -->';
const END = '<!-- k:end -->';

test('upsertBlock appends a block to existing content', () => {
  const next = upsertBlock('# Project\n', 'BLOCK', START, END);
  assert.equal(next, `# Project\n\nBLOCK\n`);
});

test('upsertBlock creates a block-only file', () => {
  assert.equal(upsertBlock('', 'BLOCK', START, END), 'BLOCK\n');
});

test('upsertBlock replaces the block in place', () => {
  const source = `before\n${START}\nold\n${END}\nafter\n`;
  assert.equal(upsertBlock(source, 'BLOCK', START, END), `before\nBLOCK\nafter\n`);
});

test('upsertBlock is idempotent', () => {
  const content = `${START}\nBLOCK\n${END}`;
  const once = upsertBlock('text\n', content, START, END);
  assert.equal(upsertBlock(once, content, START, END), once);
});

test('extractBlock returns the managed block', () => {
  assert.equal(extractBlock(`a\n${START}\nbody\n${END}\nb`, START, END), `${START}\nbody\n${END}`);
  assert.equal(extractBlock('none', START, END), null);
});

test('stripBlock preserves surrounding content', () => {
  const source = `before\n\n${START}\nbody\n${END}\n\nafter\n`;
  assert.equal(stripBlock(source, START, END), 'before\n\nafter\n');
});

test('stripBlock returns an empty string for a block-only file', () => {
  assert.equal(stripBlock(`${START}\nbody\n${END}\n`, START, END), '');
});

test('stripBlock leaves unrelated text untouched', () => {
  assert.equal(stripBlock('plain\n', START, END), 'plain\n');
});
