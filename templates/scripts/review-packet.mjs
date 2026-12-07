#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const SOURCE_EXT = /\.(?:[cm]?[jt]sx?|vue|svelte|php|py|rb|go|java|kt|rs|cs|swift|sql)$/i;
const TEST_PATH = /(^|\/)(?:__tests__|tests?|specs?)(\/|$)|\.(?:test|spec)\.[^.]+$/i;
const SENSITIVE_PATH =
  /(^|\/)(?:auth|security|migrations?|infra|deploy|ci|\.github|docker|k8s|terraform)(\/|\.|$)|(^|\/)(?:Dockerfile|package-lock\.json|pnpm-lock\.yaml|yarn\.lock|\.env)|\.(?:tf|sql)$/i;
const SECRET_PATTERNS = [
  /AKIA[0-9A-Z]{16}/,
  /sk-[A-Za-z0-9_-]{16,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /(?:password|secret|token|api[_-]?key)\s*[:=]\s*['"][^'"]{8,}['"]/i,
];
const DESTRUCTIVE_SQL = /\b(?:DROP\s+TABLE|TRUNCATE\s+TABLE)\b|DELETE\s+FROM\b(?![\s\S]*\bWHERE\b)/i;
const DEBUG_STATEMENT = /\bdebugger\b|console\.log\s*\(/;
const TODO_STATEMENT = /\b(?:TODO|FIXME)\b/;

export const REVIEW_CHECKLIST = [
  'Contract: field, type, status, error, version, consumer.',
  'Logic: boundary, off-by-one, empty, null, unit, money, rounding.',
  'Concurrency: transaction, atomic update, retry, idempotency.',
  'Security: authorization per action, tenant/role, input, secrets.',
  'Errors: swallowed failure, wrong status, rollback.',
  'Tests: behavior vs mock, fragile assertion, missing regression.',
  'Scope: unexpected file, dead code, duplicated rule, caller.',
  'No finding without file:line and a scenario; a documented numeric == decoy is not a finding; a clean diff gets an empty report.',
];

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

function addStatus(map, status, file) {
  if (!file) return;
  map.set(file, status);
}

export function changedFiles(cwd, base) {
  const mergeBase = (tryGit(['merge-base', base, 'HEAD'], cwd) ?? base).trim();
  const map = new Map();

  for (const line of (tryGit(['diff', '--name-status', `${mergeBase}...HEAD`], cwd) ?? '').split('\n')) {
    const parts = line.split('\t');
    if (parts.length < 2) continue;
    addStatus(map, parts[0].trim()[0], parts[parts.length - 1]);
  }
  for (const line of (tryGit(['diff', '--name-status'], cwd) ?? '').split('\n')) {
    const parts = line.split('\t');
    if (parts.length < 2) continue;
    addStatus(map, parts[0].trim()[0], parts[parts.length - 1]);
  }
  for (const line of (tryGit(['ls-files', '--others', '--exclude-standard'], cwd) ?? '').split('\n')) {
    addStatus(map, '?', line.trim());
  }

  return {
    mergeBase,
    files: [...map.entries()]
      .map(([file, status]) => ({ path: file, status }))
      .sort((a, b) => a.path.localeCompare(b.path)),
  };
}

function truncate(text, maxBytes) {
  const buffer = Buffer.from(text ?? '', 'utf8');
  if (buffer.length <= maxBytes) return { text, truncated: false };
  return {
    text: `${buffer.subarray(0, maxBytes).toString('utf8')}\n[... diff truncated to ${maxBytes} bytes ...]`,
    truncated: true,
  };
}

function numstat(cwd, mergeBase) {
  let additions = 0;
  let deletions = 0;
  const sources = [
    tryGit(['diff', '--numstat', `${mergeBase}...HEAD`], cwd) ?? '',
    tryGit(['diff', '--numstat'], cwd) ?? '',
  ];
  for (const source of sources) {
    for (const line of source.split('\n')) {
      const [added, removed] = line.split('\t');
      if (/^\d+$/.test(added ?? '')) additions += Number(added);
      if (/^\d+$/.test(removed ?? '')) deletions += Number(removed);
    }
  }
  return { additions, deletions };
}

export function buildPacket(cwd, { base, maxBytes = 60_000 } = {}) {
  const resolved = resolveBase(cwd, base);
  const changed = changedFiles(cwd, resolved);
  const untrackedDiff = changed.files
    .filter((file) => file.status === '?')
    .map((file) => {
      try {
        const body = readFileSync(path.join(cwd, file.path), 'utf8');
        const lines = body
          .split('\n')
          .map((line) => `+${line}`)
          .join('\n');
        return `diff --git a/${file.path} b/${file.path}\n--- /dev/null\n+++ b/${file.path}\n${lines}`;
      } catch {
        return '';
      }
    })
    .filter(Boolean)
    .join('\n');
  const rawDiff = [
    tryGit(['diff', '--no-color', '--unified=3', `${changed.mergeBase}...HEAD`], cwd) ?? '',
    tryGit(['diff', '--no-color', '--unified=3'], cwd) ?? '',
    untrackedDiff,
  ]
    .filter(Boolean)
    .join('\n');
  const diff = truncate(rawDiff, maxBytes);
  const stats = numstat(cwd, changed.mergeBase);
  const flags = [];
  const flag = (level, id, message, evidence = null) =>
    flags.push({ level, id, message, ...(evidence ? { evidence } : {}) });

  if (changed.files.length > 20) {
    flag('warn', 'large-file-count', `${changed.files.length} files changed (over 20)`);
  }
  if (stats.additions + stats.deletions > 800) {
    flag('warn', 'large-diff', `${stats.additions + stats.deletions} changed lines (over 800)`);
  }
  const sensitive = changed.files.filter((file) => SENSITIVE_PATH.test(file.path));
  if (sensitive.length > 0) {
    flag('warn', 'sensitive-path', 'touches a sensitive path', sensitive.map((file) => file.path));
  }
  const hasSource = changed.files.some((file) => SOURCE_EXT.test(file.path));
  const hasTest = changed.files.some((file) => TEST_PATH.test(file.path));
  if (hasSource && !hasTest) {
    flag('warn', 'no-test-change', 'source changed without a test change');
  }

  const added = diff.text
    .split('\n')
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'));
  if (added.some((line) => SECRET_PATTERNS.some((pattern) => pattern.test(line)))) {
    flag('high', 'possible-secret', 'added line looks like a secret');
  }
  if (added.some((line) => DESTRUCTIVE_SQL.test(line))) {
    flag('high', 'destructive-sql', 'added line contains destructive SQL');
  }
  if (added.some((line) => DEBUG_STATEMENT.test(line))) {
    flag('info', 'debug-statement', 'added line contains a debug statement');
  }
  if (added.some((line) => TODO_STATEMENT.test(line))) {
    flag('info', 'todo', 'added line contains TODO or FIXME');
  }

  return {
    base: resolved,
    mergeBase: changed.mergeBase,
    files: changed.files,
    stats: { files: changed.files.length, ...stats },
    flags,
    checklist: REVIEW_CHECKLIST,
    diff: diff.text,
    truncated: diff.truncated,
  };
}

const STATUS_LABEL = {
  A: 'A',
  M: 'M',
  D: 'D',
  R: 'R',
  C: 'C',
  '?': '??',
};

export function toMarkdown(packet) {
  const lines = [
    '# Review packet',
    '',
    `Base: ${packet.base}`,
    `Merge base: ${packet.mergeBase}`,
    `Files: ${packet.stats.files} (+${packet.stats.additions} -${packet.stats.deletions})`,
    `Diff truncated: ${packet.truncated ? 'yes' : 'no'}`,
    '',
    '## Flags',
    '',
  ];
  if (packet.flags.length === 0) {
    lines.push('- none');
  } else {
    for (const item of packet.flags) {
      const evidence = item.evidence
        ? ` — ${Array.isArray(item.evidence) ? item.evidence.join(', ') : item.evidence}`
        : '';
      lines.push(`- [${item.level}] ${item.id}: ${item.message}${evidence}`);
    }
  }
  lines.push('', '## Review checklist', '');
  for (const item of packet.checklist ?? REVIEW_CHECKLIST) lines.push(`- ${item}`);
  lines.push('', '## Files', '');
  for (const file of packet.files) {
    lines.push(`${STATUS_LABEL[file.status] ?? file.status}\t${file.path}`);
  }
  lines.push('', '## Diff', '', '~~~diff', packet.diff.trimEnd(), '~~~', '');
  return `${lines.join('\n')}\n`;
}

function main(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      options: {
        base: { type: 'string' },
        'max-bytes': { type: 'string', default: '60000' },
        json: { type: 'boolean', default: false },
        out: { type: 'string' },
        help: { type: 'boolean', default: false },
      },
      allowPositionals: false,
      strict: true,
    });
  } catch (error) {
    process.stderr.write(`review-packet: ${error.message}\n`);
    return 1;
  }
  if (parsed.values.help) {
    process.stdout.write(
      'Usage: review-packet.mjs [--base ref] [--max-bytes N] [--json] [--out file]\n',
    );
    return 0;
  }
  const maxBytes = Number.parseInt(parsed.values['max-bytes'], 10);
  if (!Number.isFinite(maxBytes) || maxBytes < 1) {
    process.stderr.write('review-packet: --max-bytes must be a positive integer\n');
    return 1;
  }

  let packet;
  try {
    packet = buildPacket(process.cwd(), { base: parsed.values.base, maxBytes });
  } catch (error) {
    process.stderr.write(`review-packet: ${error.message}\n`);
    return 1;
  }

  const output = parsed.values.json
    ? `${JSON.stringify(packet, null, 2)}\n`
    : toMarkdown(packet);
  if (parsed.values.out) {
    try {
      writeFileSync(path.resolve(parsed.values.out), output, 'utf8');
    } catch (error) {
      process.stderr.write(`review-packet: ${error.message}\n`);
      return 1;
    }
  } else {
    process.stdout.write(output);
  }
  return 0;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) process.exitCode = main(process.argv.slice(2));
