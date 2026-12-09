import assert from 'node:assert/strict';
import test from 'node:test';

import { runScript } from './helpers.mjs';

test('design sample coverage has at least six systems per category', () => {
  const result = runScript('design-sample.mjs', ['--coverage']);
  assert.equal(result.status, 0, result.stderr);
  const coverage = JSON.parse(result.stdout);
  assert.equal(coverage.profiles, 63);
  assert.equal(coverage.systems, 77);
  assert.ok(coverage.min >= 6, `min ${coverage.min}`);
  assert.ok(coverage.combinations >= 378, `combinations ${coverage.combinations}`);
});

test('design sample resolves aliases and is deterministic per seed', () => {
  const first = runScript('design-sample.mjs', [
    '--category',
    'gas',
    '--seed',
    'fixed-seed',
    '--json',
  ]);
  assert.equal(first.status, 0, first.stderr);
  const sample = JSON.parse(first.stdout);
  assert.equal(sample.category, 'gas-depot');
  assert.equal(sample.profile.pool, 'ops-industrial');
  assert.notEqual(sample.system.id, 'gas-industrial');
  assert.ok(sample.system.id);

  const second = runScript('design-sample.mjs', [
    '--category',
    'gas',
    '--seed',
    'fixed-seed',
    '--json',
  ]);
  assert.equal(second.status, 0, second.stderr);
  assert.equal(JSON.parse(second.stdout).system.id, sample.system.id);
});

test('design sample resolves bank, crypto, and luxury aliases to their own pools', () => {
  const bank = runScript('design-sample.mjs', [
    '--category',
    'bank',
    '--seed',
    'fixed-seed',
    '--json',
  ]);
  assert.equal(JSON.parse(bank.stdout).category, 'bank-correspondent');
  assert.equal(JSON.parse(bank.stdout).profile.pool, 'finance-bank');

  const crypto = runScript('design-sample.mjs', [
    '--category',
    'crypto',
    '--seed',
    'fixed-seed',
    '--json',
  ]);
  assert.equal(JSON.parse(crypto.stdout).profile.pool, 'commerce-crypto');

  const luxury = runScript('design-sample.mjs', [
    '--category',
    'luxury',
    '--seed',
    'fixed-seed',
    '--json',
  ]);
  assert.equal(JSON.parse(luxury.stdout).profile.pool, 'luxury');
});

test('design sample exclusion changes the pick when another system exists', () => {
  const base = JSON.parse(
    runScript('design-sample.mjs', ['--category', 'gas', '--seed', 'fixed-seed', '--json']).stdout,
  );
  const excluded = JSON.parse(
    runScript('design-sample.mjs', [
      '--category',
      'gas',
      '--seed',
      'fixed-seed',
      '--exclude',
      base.system.id,
      '--json',
    ]).stdout,
  );
  assert.notEqual(excluded.system.id, base.system.id);
});
