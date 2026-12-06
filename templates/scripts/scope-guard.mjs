#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

function git(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function tryGit(args, cwd) {
  try {
    return git(args, cwd);
  } catch {
    return null;
  }
}

export function resolveBase(cwd, requested) {
  const candidates = requested ? [requested] : ['origin/main', 'main', 'master', 'HEAD~1'];
  for (const candidate of candidates) {
    if (tryGit(['rev-parse', '--verify', `${candidate}^{commit}`], cwd)) return candidate;
  }
  throw new Error('no base ref found; pass --base');
}

export function changedFiles(cwd, base) {
  const mergeBase = (tryGit(['merge-base', base, 'HEAD'], cwd) ?? base).trim();
  const files = new Set();
  const read = (args) => {
    for (const line of (tryGit(args, cwd) ?? '').split('\n')) {
      if (line.trim()) files.add(line.trim());
    }
  };
  read(['diff', '--name-only', `${mergeBase}...HEAD`]);
  read(['diff', '--name-only']);
  for (const line of (tryGit(['ls-files', '--others', '--exclude-standard'], cwd) ?? '').split('\n')) {
    if (line.trim()) files.add(line.trim());
  }
  return { mergeBase, files: [...files].sort() };
}

export function globToRegExp(glob) {
  let out = '^';
  for (let index = 0; index < glob.length; index += 1) {
    const char = glob[index];
    if (char === '*') {
      if (glob[index + 1] === '*') {
        index += 1;
        if (glob[index + 1] === '/') {
          index += 1;
          out += '(?:.*/)?';
        } else {
          out += '.*';
        }
      } else {
        out += '[^/]*';
      }
    } else if (char === '?') {
      out += '[^/]';
    } else {
      out += char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
  }
  return new RegExp(`${out}$`);
}

export function isAllowed(file, patterns) {
  return patterns.some((pattern) => globToRegExp(pattern).test(file));
}

export function guard(cwd, { base, allow }) {
  if (!Array.isArray(allow) || allow.length === 0) {
    throw new Error('scope guard needs at least one --allow pattern');
  }
  const resolved = resolveBase(cwd, base);
  const changed = changedFiles(cwd, resolved);
  const inside = [];
  const outside = [];
  for (const file of changed.files) {
    (isAllowed(file, allow) ? inside : outside).push(file);
  }
  return {
    base: resolved,
    mergeBase: changed.mergeBase,
    allow,
    inside,
    outside,
    ok: outside.length === 0,
  };
}

function loadConfig(file) {
  const raw = readFileSync(file, 'utf8');
  return JSON.parse(raw);
}

function main(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      options: {
        base: { type: 'string' },
        allow: { type: 'string', multiple: true },
        config: { type: 'string' },
        json: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
      allowPositionals: false,
      strict: true,
    });
  } catch (error) {
    process.stderr.write(`scope-guard: ${error.message}\n`);
    return 1;
  }
  if (parsed.values.help) {
    process.stdout.write(
      'Usage: scope-guard.mjs --allow <glob>... [--base ref] [--config file] [--json]\n',
    );
    return 0;
  }

  let config = {};
  try {
    if (parsed.values.config) config = loadConfig(path.resolve(parsed.values.config));
  } catch (error) {
    process.stderr.write(`scope-guard: ${error.message}\n`);
    return 1;
  }

  const allow = parsed.values.allow ?? config.allow ?? [];
  const base = parsed.values.base ?? config.base;
  let result;
  try {
    result = guard(process.cwd(), { base, allow });
  } catch (error) {
    process.stderr.write(`scope-guard: ${error.message}\n`);
    return 1;
  }

  if (parsed.values.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } else {
    process.stdout.write(`base: ${result.base} (${result.mergeBase})\n`);
    process.stdout.write(`inside: ${result.inside.length}\n`);
    process.stdout.write(`outside: ${result.outside.length}\n`);
    for (const file of result.outside) process.stdout.write(`  ${file}\n`);
    process.stdout.write(`verdict: ${result.ok ? 'PASS' : 'FAIL'}\n`);
  }
  return result.ok ? 0 : 1;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) process.exitCode = main(process.argv.slice(2));
