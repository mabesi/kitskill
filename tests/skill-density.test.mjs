import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

import { SKILL_FILES } from '../lib/paths.mjs';
import { estimateTokens } from '../lib/tokens.mjs';
import { ROOT } from './helpers.mjs';

const SKILLS_ROOT = path.join(ROOT, 'templates/skills');
const SKILL_BODY_CAP = 1200;

test('skill bodies stay within the density budget', async () => {
  for (const id of Object.keys(SKILL_FILES)) {
    const text = await readFile(path.join(SKILLS_ROOT, id, 'SKILL.md'), 'utf8');
    const tokens = estimateTokens(text);
    assert.ok(
      tokens <= SKILL_BODY_CAP,
      `${id}: SKILL.md uses ${tokens} estimated tokens (cap ${SKILL_BODY_CAP})`,
    );
  }
});

test('every installed skill has its lazy references on disk', async () => {
  for (const [id, files] of Object.entries(SKILL_FILES)) {
    const references = files.filter((file) => file.startsWith('references/'));
    if (references.length === 0) continue;
    assert.ok(
      existsSync(path.join(SKILLS_ROOT, id, 'references')),
      `${id}: references directory missing`,
    );
    for (const relative of references) {
      assert.ok(
        existsSync(path.join(SKILLS_ROOT, id, relative)),
        `${id}: missing installed reference ${relative}`,
      );
    }
  }
});

test('reference files are installed, not orphaned', async () => {
  for (const [id, files] of Object.entries(SKILL_FILES)) {
    const dir = path.join(SKILLS_ROOT, id, 'references');
    if (!existsSync(dir)) continue;
    const installed = new Set(files);
    for (const file of await readdir(dir)) {
      assert.ok(
        installed.has(`references/${file}`),
        `${id}: reference ${file} exists but is not in SKILL_FILES`,
      );
    }
  }
});
