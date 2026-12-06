#!/usr/bin/env node
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const EXTENSIONS = new Set(['.html', '.htm', '.css', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte']);
const DEFAULT_IGNORE = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'coverage',
  '.kitskill',
  '.agents',
  '.claude',
  '.next',
  '.nuxt',
  'vendor',
  'specs',
  'evals',
  'tests',
  'test',
  '__tests__',
]);

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

function evidenceOf(line) {
  return line.trim().replace(/\s+/g, ' ').slice(0, 180);
}

function push(findings, file, line, rule, severity, message, evidence = '') {
  findings.push({ file, line, rule, severity, message, evidence });
}

function scanHtml(file, text, findings) {
  for (const match of text.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/gi)) {
    push(findings, file, lineOf(text, match.index), 'img-alt', 'error', '<img> without alt');
  }
  for (const match of text.matchAll(/<button\b[^>]*>\s*<\/button>/gi)) {
    const tag = match[0];
    if (!/\b(?:aria-label|title)=/i.test(tag)) {
      push(findings, file, lineOf(text, match.index), 'button-name', 'warning', 'empty button without an accessible name');
    }
  }
  for (const match of text.matchAll(/<input\b(?![^>]*(?:id=|aria-label|aria-labelledby|type=["']hidden))[^>]*>/gi)) {
    push(findings, file, lineOf(text, match.index), 'input-label', 'warning', 'input without a label or accessible name');
  }
  const html = text.match(/<html\b(?![^>]*\blang=)[^>]*>/i);
  if (html) push(findings, file, lineOf(text, html.index), 'html-lang', 'warning', '<html> without lang');
  if (/<head\b/i.test(text) && !/<meta\b[^>]*name=["']viewport["']/i.test(text)) {
    push(findings, file, 1, 'viewport', 'warning', 'missing viewport meta tag');
  }
  const h1s = [...text.matchAll(/<h1\b/gi)];
  if (h1s.length === 0) push(findings, file, 1, 'h1', 'warning', 'no h1 heading');
  if (h1s.length > 1) push(findings, file, lineOf(text, h1s[1].index), 'h1', 'warning', 'multiple h1 headings');
  for (const match of text.matchAll(/tabindex=["'][1-9]\d*["']/gi)) {
    push(findings, file, lineOf(text, match.index), 'positive-tabindex', 'warning', 'positive tabindex changes DOM order');
  }
  for (const match of text.matchAll(/href=["'](?:#|javascript:)/gi)) {
    push(findings, file, lineOf(text, match.index), 'anchor-href', 'warning', 'placeholder or javascript: link');
  }
}

function scanCss(file, text, findings) {
  for (const match of text.matchAll(/outline\s*:\s*(?:none|0)\b/gi)) {
    push(findings, file, lineOf(text, match.index), 'outline-none', 'error', 'outline removed; confirm a visible focus indicator');
  }
  for (const match of text.matchAll(/font-size\s*:\s*(\d+)px/gi)) {
    const size = Number(match[1]);
    if (size < 12) {
      push(findings, file, lineOf(text, match.index), 'small-font', 'warning', `font-size ${size}px is below 12px`);
    }
  }
  if (/(?:html|body)[^{]*\{[^}]*overflow\s*:\s*hidden/i.test(text)) {
    push(findings, file, 1, 'body-overflow', 'warning', 'body overflow hidden can break zoom and small screens');
  }
  const important = [...text.matchAll(/!important/gi)];
  if (important.length > 10) {
    push(findings, file, lineOf(text, important[10].index), 'important', 'warning', `${important.length} !important declarations`);
  }
}

function scanCode(file, text, findings) {
  for (const match of text.matchAll(/<(?:div|span)\b[^>]*\bonClick=/gi)) {
    const tag = match[0];
    if (!/\b(?:role|onKey|tabIndex)=/i.test(tag)) {
      push(findings, file, lineOf(text, match.index), 'click-noninteractive', 'warning', 'click handler on a non-interactive element without role or keyboard handler');
    }
  }
  for (const match of text.matchAll(/dangerouslySetInnerHTML/gi)) {
    push(findings, file, lineOf(text, match.index), 'dangerous-html', 'warning', 'dangerouslySetInnerHTML bypasses escaping');
  }
  for (const match of text.matchAll(/document\.write\s*\(/gi)) {
    push(findings, file, lineOf(text, match.index), 'document-write', 'warning', 'document.write can break parsing and CSP');
  }
}

export function auditText(file, text, findings = []) {
  const extension = path.extname(file).toLowerCase();
  if (extension === '.html' || extension === '.htm' || extension === '.vue' || extension === '.svelte') {
    scanHtml(file, text, findings);
  }
  if (extension === '.css' || extension === '.vue' || extension === '.svelte') {
    scanCss(file, text, findings);
  }
  if (['.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte'].includes(extension)) {
    scanCode(file, text, findings);
  }
  return findings;
}

async function walk(dir, files) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.name.startsWith('.') || DEFAULT_IGNORE.has(entry.name)) continue;
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(abs, files);
    } else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      files.push(abs);
    }
  }
}

export async function audit(inputs) {
  const files = [];
  for (const input of inputs) {
    const abs = path.resolve(input);
    let info;
    try {
      info = await stat(abs);
    } catch (error) {
      throw new Error(`cannot read ${input}: ${error.message}`);
    }
    if (info.isDirectory()) await walk(abs, files);
    else if (info.isFile()) files.push(abs);
  }
  const unique = [...new Set(files)].sort();
  const findings = [];
  for (const file of unique) {
    const text = await readFile(file, 'utf8');
    if (text.length > 2_000_000) continue;
    auditText(file, text, findings);
  }
  const summary = findings.reduce(
    (acc, item) => {
      acc[item.severity] = (acc[item.severity] ?? 0) + 1;
      return acc;
    },
    { error: 0, warning: 0, info: 0 },
  );
  return { filesScanned: unique.length, findings, summary };
}

async function main(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      options: {
        json: { type: 'boolean', default: false },
        strict: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
      allowPositionals: true,
      strict: true,
    });
  } catch (error) {
    process.stderr.write(`ui-audit: ${error.message}\n`);
    return 1;
  }
  if (parsed.values.help) {
    process.stdout.write('Usage: ui-audit.mjs [path...] [--json] [--strict]\n');
    return 0;
  }
  const inputs = parsed.positionals.length > 0 ? parsed.positionals : ['.'];
  let result;
  try {
    result = await audit(inputs);
  } catch (error) {
    process.stderr.write(`ui-audit: ${error.message}\n`);
    return 1;
  }

  if (parsed.values.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } else {
    for (const item of result.findings) {
      process.stdout.write(
        `${item.severity.toUpperCase()} [${item.rule}] ${item.file}:${item.line} ${item.message}\n`,
      );
    }
    process.stdout.write(`files: ${result.filesScanned}\n`);
    process.stdout.write(
      `errors: ${result.summary.error}, warnings: ${result.summary.warning}, info: ${result.summary.info}\n`,
    );
    const ok = result.summary.error === 0 && (!parsed.values.strict || result.summary.warning === 0);
    process.stdout.write(`verdict: ${ok ? 'PASS' : 'FAIL'}\n`);
    return ok ? 0 : 1;
  }

  const ok = result.summary.error === 0 && (!parsed.values.strict || result.summary.warning === 0);
  return ok ? 0 : 1;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  main(process.argv.slice(2)).then(
    (code) => {
      process.exitCode = code;
    },
    (error) => {
      process.stderr.write(`ui-audit: ${error.message}\n`);
      process.exitCode = 1;
    },
  );
}
