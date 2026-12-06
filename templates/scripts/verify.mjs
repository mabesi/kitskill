#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const DEFAULT_TIMEOUT_MS = 120_000;
const MAX_CAPTURE_CHARS = 4_000;
const MAX_CAPTURE_LINES = 40;

export function tail(text, { maxLines = MAX_CAPTURE_LINES, maxChars = MAX_CAPTURE_CHARS } = {}) {
  const source = String(text ?? '');
  const lines = source.split('\n');
  const sliced = lines.slice(-maxLines).join('\n');
  return sliced.length > maxChars ? sliced.slice(-maxChars) : sliced;
}

export function normalizeCommands(config) {
  const source = Array.isArray(config) ? config : config?.commands;
  if (!Array.isArray(source) || source.length === 0) {
    throw new Error('verify config needs a non-empty "commands" array');
  }
  return source.map((item, index) => {
    if (!item || typeof item !== 'object') throw new Error(`commands[${index}] must be an object`);
    if (typeof item.run !== 'string' || item.run.trim() === '') {
      throw new Error(`commands[${index}].run must be a non-empty string`);
    }
    return {
      name: typeof item.name === 'string' && item.name ? item.name : `command-${index + 1}`,
      run: item.run,
      required: item.required !== false,
    };
  });
}

export function runCommand(command, { cwd = process.cwd(), timeout = DEFAULT_TIMEOUT_MS } = {}) {
  const started = process.hrtime.bigint();
  const result = spawnSync(command.run, {
    shell: true,
    cwd,
    timeout,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
  const durationMs = Number(process.hrtime.bigint() - started) / 1e6;

  let status = 'PASS';
  let reason = null;
  if (result.error) {
    status = 'UNVERIFIED';
    reason = result.error.code === 'ETIMEDOUT' ? 'timeout' : result.error.message;
  } else if (result.status === 0) {
    status = 'PASS';
  } else if (result.status === 127) {
    status = 'UNVERIFIED';
    reason = 'command not found';
  } else {
    status = 'FAIL';
    reason = `exit ${result.status}`;
  }

  return {
    name: command.name,
    run: command.run,
    required: command.required,
    status,
    reason,
    exitCode: result.status,
    durationMs: Math.round(durationMs),
    stdout: tail(result.stdout),
    stderr: tail(result.stderr),
  };
}

export function verify(config, { cwd = process.cwd(), timeout = DEFAULT_TIMEOUT_MS } = {}) {
  const commands = normalizeCommands(config);
  const results = commands.map((command) => runCommand(command, { cwd, timeout }));
  const ok = results.every((result) => !result.required || result.status === 'PASS');
  return {
    ok,
    verdict: ok ? 'PASS' : 'FAIL',
    results,
    counts: results.reduce(
      (acc, result) => {
        acc[result.status] = (acc[result.status] ?? 0) + 1;
        return acc;
      },
      { PASS: 0, FAIL: 0, UNVERIFIED: 0 },
    ),
  };
}

function loadConfig(file) {
  const raw = readFileSync(file, 'utf8');
  return JSON.parse(raw);
}

export function main(argv, { stdout = process.stdout, stderr = process.stderr } = {}) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      options: {
        config: { type: 'string' },
        cwd: { type: 'string' },
        timeout: { type: 'string' },
        command: { type: 'string', multiple: true },
        json: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
      allowPositionals: false,
      strict: true,
    });
  } catch (error) {
    stderr.write(`verify: ${error.message}\n`);
    return 1;
  }
  if (parsed.values.help) {
    stdout.write(
      'Usage: verify.mjs [--config file] [--command label=cmd]... [--cwd dir] [--timeout ms] [--json]\n',
    );
    return 0;
  }
  const cwd = parsed.values.cwd ? path.resolve(parsed.values.cwd) : process.cwd();
  const timeout = parsed.values.timeout
    ? Number.parseInt(parsed.values.timeout, 10)
    : DEFAULT_TIMEOUT_MS;
  if (!Number.isFinite(timeout) || timeout < 1) {
    stderr.write('verify: --timeout must be a positive integer\n');
    return 1;
  }

  let config;
  try {
    if (parsed.values.command?.length) {
      config = {
        commands: parsed.values.command.map((value) => {
          const index = value.indexOf('=');
          if (index <= 0) throw new Error(`--command must be label=command, got "${value}"`);
          return { name: value.slice(0, index), run: value.slice(index + 1) };
        }),
      };
    } else {
      config = loadConfig(parsed.values.config ?? path.join(cwd, '.kitskill/verify.json'));
    }
  } catch (error) {
    stderr.write(`verify: ${error.message}\n`);
    return 1;
  }

  let result;
  try {
    result = verify(config, { cwd, timeout });
  } catch (error) {
    stderr.write(`verify: ${error.message}\n`);
    return 1;
  }

  if (parsed.values.json) {
    stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } else {
    for (const item of result.results) {
      const detail = item.reason ? ` (${item.reason})` : '';
      stdout.write(`${item.status} ${item.name} ${item.durationMs}ms${detail}\n`);
    }
    stdout.write(`verdict: ${result.verdict}\n`);
  }
  return result.ok ? 0 : 1;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) process.exitCode = main(process.argv.slice(2));
