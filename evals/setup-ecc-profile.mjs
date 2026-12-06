#!/usr/bin/env node
import { mkdir, rm, symlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(homedir(), '.config/opencode');
const DEST = path.join(ROOT, 'evals/competitors/ecc');

await rm(DEST, { recursive: true, force: true });
await mkdir(DEST, { recursive: true });

for (const name of ['skills', 'instructions', 'agents', 'commands', 'prompts']) {
  try {
    await symlink(path.join(SOURCE, name), path.join(DEST, name), 'dir');
  } catch {
    // optional directory
  }
}

const config = {
  $schema: 'https://opencode.ai/config.json',
  instructions: [path.join(DEST, 'instructions/INSTRUCTIONS.md')],
  skills: { paths: [path.join(DEST, 'skills')] },
};
await writeFile(path.join(DEST, 'opencode.json'), `${JSON.stringify(config, null, 2)}\n`, 'utf8');
process.stdout.write(`${DEST}\n`);
