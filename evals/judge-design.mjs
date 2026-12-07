#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};

const fixture = opt('fixture', 'design-fit');
const leftFile = opt('left');
const rightFile = opt('right');
const outFile = opt('out', path.join('evals/records', `judge-${fixture}.jsonl`));
const model = opt('model', 'console-google-ai/gemini-3.1-pro-preview');
const runs = Number(opt('runs', '5'));
const leftDir = opt('left-dir');
const rightDir = opt('right-dir');

if (!leftFile || !rightFile) {
  console.error('usage: judge-design.mjs --left <records> --right <records> [--out file]');
  process.exit(2);
}

const readRecords = async (file) =>
  (await readFile(file, 'utf8'))
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .filter((record) => record.fixture === fixture && !record.timedOut);

const left = await readRecords(leftFile);
const right = await readRecords(rightFile);
const total = Math.min(runs, left.length, right.length);

const ROOT = process.cwd();
const WORK = await mkdtemp(path.join(tmpdir(), 'kitskill-judge-'));
const chrome = process.env.CHROME_BIN ?? 'google-chrome';

async function shot(dir, out, size) {
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      `--window-size=${size}`,
      `--screenshot=${out}`,
      `file://${path.join(dir, 'index.html')}`,
    ],
    { timeout: 60_000, stdio: 'ignore' },
  );
}

async function stage(record, dir) {
  await mkdir(dir, { recursive: true });
  for (const file of ['index.html', 'styles.css', 'DESIGN.md']) {
    try {
      await cp(path.join(record.workspace, file), path.join(dir, file));
    } catch {
      // A missing artifact is part of what the judge sees.
    }
  }
  await shot(dir, path.join(dir, 'desktop.png'), '1280,900');
  await shot(dir, path.join(dir, 'mobile.png'), '390,844');
  return dir;
}

const PROMPT = (a, b) => `You are judging two implementations of the same web design brief.

Read a/desktop.png and b/desktop.png first, then a/mobile.png and b/mobile.png.
Open the HTML/CSS/DESIGN.md in each folder only to resolve what the screenshots show.
Do not use any other files.

Score each implementation 1-5 (5 best) on:
- fit: does it answer the product, audience, and task?
- hierarchy: is the main action obvious and the reading order clear?
- typography: scale, pairing, rhythm, legibility.
- color: palette, contrast, semantic use, restraint.
- distinctiveness: does it have an intentional point of view, not a generic template?
- craft: spacing, alignment, states, details, responsive behavior.
- accessibility: contrast, labels, focus, touch targets.

Then choose a winner: "a", "b", or "tie".

Return only JSON:
{"a":{"fit":0,"hierarchy":0,"typography":0,"color":0,"distinctiveness":0,"craft":0,"accessibility":0},"b":{...},"winner":"a|b|tie","reason":"one sentence"}`;

const results = [];
for (let index = 0; index < total; index += 1) {
  const leftRecord = { ...left[index], workspace: leftDir ?? left[index].workspace };
  const rightRecord = { ...right[index], workspace: rightDir ?? right[index].workspace };
  // Alternate order with a deterministic coin per pair.
  const swap = (index * 2654435761) % 2 === 1;
  const aRecord = swap ? rightRecord : leftRecord;
  const bRecord = swap ? leftRecord : rightRecord;
  const sessionDir = await mkdtemp(path.join(WORK, `pair-${index}-`));
  await stage(aRecord, path.join(sessionDir, 'a'));
  await stage(bRecord, path.join(sessionDir, 'b'));

  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.startsWith('OPENCODE')),
  );
  env.PWD = sessionDir;
  env.OPENCODE_DISABLE_CLAUDE_CODE = '1';
  env.OPENCODE_DISABLE_CLAUDE_CODE_PROMPT = '1';
  env.OPENCODE_DISABLE_FILEWATCHER = '1';
  env.OPENCODE_DISABLE_AUTOUPDATE = '1';

  const run = spawnSync(
    'opencode',
    ['--standalone', 'run', '--model', model, '--archived', '--auto', '--format', 'json', PROMPT],
    { cwd: sessionDir, encoding: 'utf8', timeout: 300_000, env, maxBuffer: 20 * 1024 * 1024 },
  );

  let response = '';
  for (const line of (run.stdout ?? '').split('\n').filter(Boolean)) {
    try {
      const event = JSON.parse(line);
      if (event.type === 'text' && event.part?.text) response += event.part.text;
    } catch {
      // ignore non-JSON lines
    }
  }
  const start = response.indexOf('{');
  const end = response.lastIndexOf('}');
  let verdict = null;
  if (start !== -1 && end > start) {
    try {
      verdict = JSON.parse(response.slice(start, end + 1));
    } catch {
      verdict = null;
    }
  }
  const swappedWinner = verdict?.winner;
  const winner =
    swappedWinner === 'tie' || !swappedWinner
      ? 'tie'
      : (swappedWinner === 'a') !== swap
        ? 'left'
        : 'right';
  results.push({
    fixture,
    index,
    model,
    left: leftRecord.agent,
    right: rightRecord.agent,
    swap,
    scores: verdict
      ? {
          [leftRecord.agent]: swap ? verdict.b : verdict.a,
          [rightRecord.agent]: swap ? verdict.a : verdict.b,
        }
      : null,
    winner,
    winnerAgent:
      winner === 'tie' ? 'tie' : winner === 'left' ? leftRecord.agent : rightRecord.agent,
    reason: verdict?.reason ?? null,
    status: run.status,
  });
  await rm(sessionDir, { recursive: true, force: true });
}

await writeFile(
  outFile,
  `${results.map((result) => JSON.stringify(result)).join('\n')}\n`,
  'utf8',
);

const summarize = (agent) => {
  const rows = results.filter((result) => result.winnerAgent !== 'tie');
  const wins = rows.filter((result) => result.winnerAgent === agent).length;
  const scored = results.filter((result) => result.scores?.[agent]);
  const mean = (key) =>
    scored.length
      ? Number(
          (
            scored.reduce((sum, result) => sum + (result.scores[agent][key] ?? 0), 0) /
            scored.length
          ).toFixed(2),
        )
      : null;
  return {
    agent,
    wins,
    losses: rows.length - wins,
    ties: results.length - rows.length,
    fit: mean('fit'),
    hierarchy: mean('hierarchy'),
    typography: mean('typography'),
    color: mean('color'),
    distinctiveness: mean('distinctiveness'),
    craft: mean('craft'),
    accessibility: mean('accessibility'),
  };
};

console.log(
  JSON.stringify(
    { fixture, pairs: results.length, left: summarize(results[0]?.left), right: summarize(results[0]?.right) },
    null,
    2,
  ),
);
await rm(WORK, { recursive: true, force: true });
