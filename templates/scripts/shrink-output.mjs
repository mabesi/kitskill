#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;
const DEFAULT_NOISE = [
  /^\s*$/,
  /^\s*(?:npm|yarn|pnpm)\s+(?:notice|warn|info)\b/i,
  /^\s*(?:download|fetch|resolv|build|compil|install)(?:ing|ed)?\b/i,
  /^\s*(?:progress|downloading|fetching|resolving|building|compiling|installing)\b/i,
  /^\s*\[?\s*\d{1,3}%\s*\]?/,
  /^\s*[|/\\-]\s*\d{1,3}%/,
  /^\s*(?:Progress:|[|/\\-]{2,}\s*$)/,
];
const DEFAULT_KEEP =
  /\b(?:error|failed|failure|exception|fatal|panic|warning|warn|assert|stack|traceback|denied|refused|cannot|undefined|null)\b/i;
const ELLIPSIS = (count) => `[... ${count} lines omitted ...]`;

function stripAnsi(line) {
  return line.replace(ANSI, '');
}

function collapseCarriageReturns(line) {
  if (!line.includes('\r')) return line;
  const parts = line.split('\r').filter((part) => part.length > 0);
  return parts.length > 0 ? parts[parts.length - 1] : '';
}

function isNoise(line, noise) {
  return noise.some((pattern) => pattern.test(line));
}

function capLines(lines, maxLines) {
  if (lines.length <= maxLines) return lines;
  const head = Math.max(1, Math.floor(maxLines * 0.25));
  const tail = Math.max(1, maxLines - head);
  return [...lines.slice(0, head), ELLIPSIS(lines.length - maxLines), ...lines.slice(-tail)];
}

function byteLength(lines) {
  return Buffer.byteLength(lines.join('\n'), 'utf8');
}

function capBytes(lines, maxBytes) {
  const marker = (count) => `[... ${count} lines omitted to fit ${maxBytes} bytes ...]`;
  let current = [...lines];
  let omitted = 0;
  while (current.length > 0) {
    const candidate =
      omitted > 0
        ? [
            ...current.slice(0, Math.ceil(current.length / 2)),
            marker(omitted),
            ...current.slice(Math.ceil(current.length / 2)),
          ]
        : current;
    if (byteLength(candidate) <= maxBytes) return candidate;
    if (current.length === 1) {
      const room = Math.max(0, maxBytes - Buffer.byteLength(marker(omitted), 'utf8') - 1);
      return [current[0].slice(0, room), marker(omitted)];
    }
    current.splice(Math.floor(current.length / 2), 1);
    omitted += 1;
  }
  return [marker(omitted)];
}

/**
 * Deterministic output shrinker. It preserves error-like lines, removes common
 * progress noise, collapses consecutive duplicate lines, and caps the result by
 * lines and bytes. It never parses or interprets the command output.
 */
export function shrink(text, options = {}) {
  const maxLines = options.maxLines ?? 400;
  const maxBytes = options.maxBytes ?? 20_000;
  const noise = options.noise ?? DEFAULT_NOISE;
  const keep = options.keep ?? DEFAULT_KEEP;
  const source = String(text ?? '').replace(/\r\n/g, '\n');
  const inputLines = source.split('\n');
  const kept = [];
  let duplicates = 0;

  for (const raw of inputLines) {
    const line = collapseCarriageReturns(stripAnsi(raw)).trimEnd();
    if (line === '') continue;
    if (isNoise(line, noise) && !keep.test(line)) continue;
    if (kept.length > 0 && kept[kept.length - 1] === line) {
      duplicates += 1;
      continue;
    }
    if (duplicates > 0) {
      kept[kept.length - 1] = `${kept[kept.length - 1]} (x${duplicates + 1})`;
      duplicates = 0;
    }
    kept.push(line);
  }
  if (duplicates > 0 && kept.length > 0) {
    kept[kept.length - 1] = `${kept[kept.length - 1]} (x${duplicates + 1})`;
  }

  const byLines = capLines(kept, maxLines);
  const byBytes = capBytes(byLines, maxBytes);
  const output = byBytes.join('\n');
  return {
    text: output,
    stats: {
      inputLines: inputLines.length,
      outputLines: byBytes.length,
      inputBytes: Buffer.byteLength(source, 'utf8'),
      outputBytes: Buffer.byteLength(output, 'utf8'),
      removedLines: Math.max(0, inputLines.length - byBytes.length),
    },
  };
}

function main(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      options: {
        'max-lines': { type: 'string', default: '400' },
        'max-bytes': { type: 'string', default: '20000' },
        keep: { type: 'string' },
        stats: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
      allowPositionals: true,
      strict: true,
    });
  } catch (error) {
    process.stderr.write(`shrink-output: ${error.message}\n`);
    return 1;
  }
  if (parsed.values.help) {
    process.stdout.write(
      'Usage: shrink-output.mjs [file] [--max-lines N] [--max-bytes N] [--keep REGEX] [--stats]\n',
    );
    return 0;
  }
  const maxLines = Number.parseInt(parsed.values['max-lines'], 10);
  const maxBytes = Number.parseInt(parsed.values['max-bytes'], 10);
  if (!Number.isFinite(maxLines) || maxLines < 1 || !Number.isFinite(maxBytes) || maxBytes < 1) {
    process.stderr.write('shrink-output: --max-lines and --max-bytes must be positive integers\n');
    return 1;
  }
  let keep;
  if (parsed.values.keep) {
    try {
      keep = new RegExp(parsed.values.keep, 'i');
    } catch (error) {
      process.stderr.write(`shrink-output: invalid --keep regex: ${error.message}\n`);
      return 1;
    }
  }
  const file = parsed.positionals[0];
  let source;
  try {
    source = file ? readFileSync(file, 'utf8') : readFileSync(0, 'utf8');
  } catch (error) {
    process.stderr.write(`shrink-output: cannot read input: ${error.message}\n`);
    return 1;
  }
  const result = shrink(source, { maxLines, maxBytes, keep });
  process.stdout.write(`${result.text}\n`);
  if (parsed.values.stats) {
    process.stderr.write(`${JSON.stringify(result.stats)}\n`);
  }
  return 0;
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) process.exitCode = main(process.argv.slice(2));
