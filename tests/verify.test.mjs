import assert from 'node:assert/strict';
import test from 'node:test';

import { cleanup, tempDir, write } from './helpers.mjs';
import {
  main,
  normalizeCommands,
  runCommand,
  tail,
  verify,
} from '../templates/scripts/verify.mjs';

function capture() {
  const out = [];
  const err = [];
  return {
    stdout: { write: (value) => { out.push(value); return true; } },
    stderr: { write: (value) => { err.push(value); return true; } },
    out: () => out.join(''),
    err: () => err.join(''),
  };
}

test('runCommand reports PASS for exit 0', () => {
  const result = runCommand({ name: 'ok', run: 'node -e "process.exit(0)"', required: true });
  assert.equal(result.status, 'PASS');
  assert.equal(result.exitCode, 0);
});

test('runCommand reports FAIL for a non-zero exit', () => {
  const result = runCommand({ name: 'bad', run: 'node -e "process.exit(3)"', required: true });
  assert.equal(result.status, 'FAIL');
  assert.equal(result.reason, 'exit 3');
});

test('runCommand reports UNVERIFIED for a missing command', () => {
  const result = runCommand({ name: 'missing', run: 'definitely-not-a-command-xyz', required: true });
  assert.equal(result.status, 'UNVERIFIED');
  assert.equal(result.reason, 'command not found');
});

test('runCommand reports UNVERIFIED on timeout', () => {
  const result = runCommand(
    { name: 'slow', run: 'node -e "setTimeout(() => {}, 1000)"', required: true },
    { timeout: 30 },
  );
  assert.equal(result.status, 'UNVERIFIED');
  assert.equal(result.reason, 'timeout');
});

test('verify fails when a required command fails', () => {
  const result = verify({
    commands: [
      { name: 'ok', run: 'node -e "process.exit(0)"' },
      { name: 'bad', run: 'node -e "process.exit(1)"' },
    ],
  });
  assert.equal(result.ok, false);
  assert.equal(result.verdict, 'FAIL');
  assert.equal(result.counts.PASS, 1);
  assert.equal(result.counts.FAIL, 1);
});

test('verify ignores a failed optional command', () => {
  const result = verify({
    commands: [{ name: 'optional', run: 'node -e "process.exit(1)"', required: false }],
  });
  assert.equal(result.ok, true);
  assert.equal(result.verdict, 'PASS');
});

test('normalizeCommands rejects malformed config', () => {
  assert.throws(() => normalizeCommands({}), /non-empty/);
  assert.throws(() => normalizeCommands({ commands: [{}] }), /run/);
  assert.deepEqual(normalizeCommands([{ run: 'true', required: false }]), [
    { name: 'command-1', run: 'true', required: false },
  ]);
});

test('tail keeps the end of long output', () => {
  const text = Array.from({ length: 100 }, (_, index) => `line ${index}`).join('\n');
  const result = tail(text, { maxLines: 3, maxChars: 1000 });
  assert.match(result, /line 99/);
  assert.doesNotMatch(result, /line 0\n/);
});

test('verify CLI runs --command pairs and emits JSON', () => {
  const io = capture();
  const code = main(
    ['--command', 'ok=node -e "process.exit(0)"', '--json'],
    { stdout: io.stdout, stderr: io.stderr },
  );
  assert.equal(code, 0, io.err());
  const parsed = JSON.parse(io.out());
  assert.equal(parsed.ok, true);
  assert.equal(parsed.results[0].name, 'ok');
});

test('verify CLI loads a config file from the target cwd', async () => {
  const dir = await tempDir();
  try {
    await write(
      dir,
      '.kitskill/verify.json',
      JSON.stringify({ commands: [{ name: 'ok', run: 'node -e "process.exit(0)"' }] }),
    );
    const io = capture();
    const code = main(['--cwd', dir, '--json'], { stdout: io.stdout, stderr: io.stderr });
    assert.equal(code, 0, io.err());
    assert.equal(JSON.parse(io.out()).verdict, 'PASS');
  } finally {
    await cleanup(dir);
  }
});

test('verify CLI fails on missing config, bad timeout, and bad command syntax', async () => {
  const dir = await tempDir();
  try {
    const missing = capture();
    assert.equal(main(['--cwd', dir], { stdout: missing.stdout, stderr: missing.stderr }), 1);
    assert.match(missing.err(), /verify:/);

    const timeout = capture();
    assert.equal(
      main(['--command', 'ok=true', '--timeout', '0'], { stdout: timeout.stdout, stderr: timeout.stderr }),
      1,
    );
    assert.match(timeout.err(), /timeout/);

    const syntax = capture();
    assert.equal(
      main(['--command', 'nope'], { stdout: syntax.stdout, stderr: syntax.stderr }),
      1,
    );
    assert.match(syntax.err(), /label=command/);
  } finally {
    await cleanup(dir);
  }
});

test('verify CLI prints help', () => {
  const io = capture();
  assert.equal(main(['--help'], { stdout: io.stdout, stderr: io.stderr }), 0);
  assert.match(io.out(), /Usage: verify\.mjs/);
});

test('verify CLI exits 1 when a required command fails', () => {
  const io = capture();
  const code = main(['--command', 'bad=node -e "process.exit(1)"'], {
    stdout: io.stdout,
    stderr: io.stderr,
  });
  assert.equal(code, 1);
  assert.match(io.out(), /verdict: FAIL/);
});
