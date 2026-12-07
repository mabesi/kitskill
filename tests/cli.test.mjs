import assert from 'node:assert/strict';
import test from 'node:test';

import { cleanup, read, runCli, tempDir, write } from './helpers.mjs';

test('--version prints the package version', () => {
  const result = runCli(['--version']);
  assert.equal(result.status, 0);
  assert.match(result.stdout.trim(), /^\d+\.\d+\.\d+/);
});

test('--help prints usage', () => {
  const result = runCli(['--help']);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /kitskill <command>/);
});

test('unknown commands fail with usage', () => {
  const result = runCli(['nope']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /unknown command/);
});

test('init, doctor, and uninstall work through the CLI', async () => {
  const root = await tempDir();
  try {
    const init = runCli(['init', '--target', root, '--runtime', 'opencode']);
    assert.equal(init.status, 0, init.stderr);
    assert.match(init.stdout, /kitskill installed/);
    assert.match(init.stdout, /create: 18/);

    const doctor = runCli(['doctor', '--target', root]);
    assert.equal(doctor.status, 0, doctor.stdout + doctor.stderr);
    assert.match(doctor.stdout, /verdict: PASS/);

    const removed = runCli(['uninstall', '--target', root]);
    assert.equal(removed.status, 0, removed.stderr);
    assert.match(removed.stdout, /kitskill uninstalled/);
  } finally {
    await cleanup(root);
  }
});

test('--json returns machine-readable output', async () => {
  const root = await tempDir();
  try {
    const init = runCli(['init', '--target', root, '--json']);
    assert.equal(init.status, 0, init.stderr);
    const parsed = JSON.parse(init.stdout);
    assert.equal(parsed.status, 'installed');
    assert.equal(parsed.runtime, 'opencode');
    assert.ok(parsed.actions.some((item) => item.type === 'create'));

    const doctor = runCli(['doctor', '--target', root, '--json']);
    assert.equal(doctor.status, 0);
    const report = JSON.parse(doctor.stdout);
    assert.equal(report.ok, true);
    assert.ok(Array.isArray(report.checks));
  } finally {
    await cleanup(root);
  }
});

test('uninstall exits 2 when it keeps a modified project file', async () => {
  const root = await tempDir();
  try {
    assert.equal(runCli(['init', '--target', root]).status, 0);
    await write(root, 'state/STATE.md', `${await read(root, 'state/STATE.md')}\nkeep me\n`);
    const removed = runCli(['uninstall', '--target', root]);
    assert.equal(removed.status, 2);
    assert.match(removed.stdout, /kept: state\/STATE.md/);
  } finally {
    await cleanup(root);
  }
});

test('doctor on a missing install fails', async () => {
  const root = await tempDir();
  try {
    const result = runCli(['doctor', '--target', root]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /manifest/);
  } finally {
    await cleanup(root);
  }
});

test('init rejects an invalid runtime', async () => {
  const root = await tempDir();
  try {
    const result = runCli(['init', '--target', root, '--runtime', 'nope']);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /unsupported runtime/);
  } finally {
    await cleanup(root);
  }
});

test('unknown options are rejected', () => {
  const result = runCli(['init', '--wat']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /wat/);
});
