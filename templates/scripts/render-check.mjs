#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const CANDIDATES = [
  process.env.CHROME_BIN,
  'google-chrome',
  'google-chrome-stable',
  'chromium',
  'chromium-browser',
  'chrome',
].filter(Boolean);

function findChrome() {
  for (const candidate of CANDIDATES) {
    const probe = spawnSync(candidate, ['--version'], { encoding: 'utf8', timeout: 15_000 });
    if (probe.status === 0) return candidate;
  }
  return null;
}

function help() {
  process.stdout.write(
    'Usage: render-check.mjs [page] [--out dir] [--json]\n' +
      'Captures desktop (1280x900) and mobile (390x844) with local Chrome. No network.\n',
  );
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  help();
  process.exit(0);
}

let page = 'index.html';
let out = path.join('.kitskill', 'renders');
let json = false;
for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];
  if (arg === '--out') out = args[++index];
  else if (arg === '--json') json = true;
  else if (!arg.startsWith('-')) page = arg;
  else {
    process.stderr.write(`render-check: unknown option ${arg}\n`);
    process.exit(1);
  }
}

const chrome = findChrome();
if (!chrome) {
  process.stderr.write('render-check: no local Chrome/Chromium found; mark visual check UNVERIFIED\n');
  process.exit(2);
}

const absolute = path.resolve(page);
if (!existsSync(absolute)) {
  process.stderr.write(`render-check: page not found: ${page}\n`);
  process.exit(1);
}

await mkdir(out, { recursive: true });
const profile = await mkdtemp(path.join(tmpdir(), 'kitskill-render-'));
const target = pathToFileURL(absolute).href;
const shots = [
  { name: 'desktop', size: '1280,900' },
  { name: 'mobile', size: '390,844' },
];
const renders = [];
try {
  for (const shot of shots) {
    const file = path.join(out, `${path.basename(page, path.extname(page))}-${shot.name}.png`);
    const run = spawnSync(
      chrome,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--hide-scrollbars',
        '--virtual-time-budget=3000',
        `--user-data-dir=${profile}`,
        `--window-size=${shot.size}`,
        `--screenshot=${file}`,
        target,
      ],
      { encoding: 'utf8', timeout: 60_000 },
    );
    if (run.status !== 0 || !existsSync(file)) {
      process.stderr.write(`render-check: failed to capture ${shot.name}\n${run.stderr ?? ''}\n`);
      process.exit(1);
    }
    renders.push(file);
  }
} finally {
  await rm(profile, { recursive: true, force: true });
}

if (json) process.stdout.write(`${JSON.stringify({ page: absolute, chrome, renders }, null, 2)}\n`);
else for (const file of renders) process.stdout.write(`${file}\n`);
