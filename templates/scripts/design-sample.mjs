#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.stdout.on('error', (error) => {
  if (error.code === 'EPIPE') process.exit(0);
  throw error;
});

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultRefs = path.join(scriptDir, '..', 'skills', 'ks-design', 'references');
const cwdRefs = path.join(process.cwd(), '.agents', 'skills', 'ks-design', 'references');
const installedRefs = path.join(scriptDir, '..', '..', '.agents', 'skills', 'ks-design', 'references');

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};
const has = (name) => args.includes(`--${name}`);

if (has('help') || args.length === 0) {
  process.stdout.write(
    'Usage: design-sample.mjs --category <id> [--seed value] [--exclude id,id] [--history file] [--json]\n' +
      '       design-sample.mjs --coverage | --list\n' +
      '       add --random to ignore the profile preferred system\n' +
      'Picks one complete visual system compatible with the category profile. No network.\n',
  );
  process.exit(0);
}

const refs = option(
  'refs',
  existsSync(cwdRefs) ? cwdRefs : existsSync(installedRefs) ? installedRefs : defaultRefs,
);
const profilesPath = option('profiles', path.join(refs, 'category-profiles.json'));
const systemsPath = option('systems', path.join(refs, 'visual-systems.json'));
const poolsPath = option('pools', path.join(refs, 'recipe-pools.json'));

let profiles;
let systems;
let pools;
try {
  profiles = JSON.parse(await readFile(profilesPath, 'utf8')).profiles;
  systems = JSON.parse(await readFile(systemsPath, 'utf8')).systems;
  pools = JSON.parse(await readFile(poolsPath, 'utf8')).pools;
} catch (error) {
  process.stderr.write(`design-sample: cannot read references: ${error.message}\n`);
  process.exit(1);
}

const systemById = new Map(systems.map((system) => [system.id, system]));
const poolFor = (profile) => {
  const ids = pools[profile.pool] ?? [];
  return ids.map((id) => systemById.get(id)).filter(Boolean);
};

const compatible = (profile) => {
  const domain = [profile.id, ...(profile.tones ?? []), ...(profile.aliases ?? [])];
  return [...poolFor(profile)]
    .filter((system) => !(system.not_for ?? []).some((tag) => domain.includes(tag)))
    .sort((a, b) => a.id.localeCompare(b.id));
};

if (has('coverage')) {
  const rows = profiles.map((profile) => ({ id: profile.id, count: compatible(profile).length }));
  const min = rows.reduce((a, b) => (a.count <= b.count ? a : b));
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  process.stdout.write(
    `${JSON.stringify({ profiles: profiles.length, systems: systems.length, pools: Object.keys(pools).length, min: min.count, minCategory: min.id, combinations: total }, null, 2)}\n`,
  );
  process.exit(min.count >= 6 ? 0 : 1);
}

if (has('list')) {
  for (const profile of profiles) {
    process.stdout.write(`${profile.id}\t${profile.pool}\t${compatible(profile).length} systems\n`);
  }
  process.exit(0);
}

const category = option('category');
if (!category) {
  process.stderr.write('design-sample: --category is required\n');
  process.exit(2);
}
const lower = category.toLowerCase();
const profile =
  profiles.find((item) => item.id === category) ??
  profiles.find((item) => (item.aliases ?? []).includes(lower)) ??
  profiles.find((item) => item.name.toLowerCase().includes(lower)) ??
  profiles.find((item) => item.id.includes(lower));
if (!profile) {
  process.stderr.write(`design-sample: unknown category ${category}\n`);
  process.exit(2);
}

const seed = option('seed', `${profile.id}:${new Date().toISOString().slice(0, 10)}`);
const randomOnly = has('random');
const historyPath = option('history');
let excluded = (option('exclude', '') ?? '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);
if (historyPath && existsSync(historyPath)) {
  try {
    const history = JSON.parse(await readFile(historyPath, 'utf8'));
    excluded = [...new Set([...excluded, ...(Array.isArray(history) ? history : history.used ?? [])])];
  } catch {
    // ignore malformed history
  }
}

let pool = compatible(profile);
let available = pool.filter((system) => !excluded.includes(system.id));
if (available.length === 0) available = pool;
if (available.length === 0) {
  process.stderr.write(`design-sample: no compatible system for ${profile.id}\n`);
  process.exit(1);
}

const hash = createHash('sha256').update(`${seed}:${profile.id}`).digest();
const index = hash.readUInt32BE(0) % available.length;
const preferred = !randomOnly && profile.preferred
  ? available.find((item) => item.id === profile.preferred)
  : null;
const system = preferred ?? available[index];

if (historyPath) {
  const prior = existsSync(historyPath)
    ? JSON.parse(await readFile(historyPath, 'utf8'))
    : { used: [] };
  const used = [...new Set([...(prior.used ?? []), system.id])];
  await writeFile(historyPath, `${JSON.stringify({ used }, null, 2)}\n`, 'utf8');
}

const output = {
  category: profile.id,
  profile,
  system,
  compatible: pool.length,
  seed,
};
if (has('json')) {
  process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
} else {
  process.stdout.write(`category: ${profile.id}\n`);
  process.stdout.write(`model: ${profile.opening} / ${profile.layout}\n`);
  process.stdout.write(`pool: ${profile.pool}\n`);
  process.stdout.write(`fit: ${profile.fit}\n`);
  process.stdout.write(`system: ${system.id}\n`);
  process.stdout.write(`palette: ${system.palette.name} (${system.palette.bg} / ${system.palette.surface} / ${system.palette.accent})\n`);
  process.stdout.write(`type: ${system.type.display} + ${system.type.body}; ${system.type.numeric} numerals\n`);
  process.stdout.write(`elements: ${system.elements.join(', ')}\n`);
  process.stdout.write(`motif: ${system.motif}; density: ${system.density}\n`);
  process.stdout.write(`avoid: ${system.avoid.join(', ')}\n`);
  process.stdout.write(`compatible: ${pool.length}; seed: ${seed}\n`);
}
