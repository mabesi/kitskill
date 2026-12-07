import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

import { SKILL_FILES } from '../lib/paths.mjs';
import { ROOT } from './helpers.mjs';

const SKILLS_ROOT = path.join(ROOT, 'templates/skills');

function localLinks(text) {
  return [...text.matchAll(/\]\(([^)]+)\)/g)]
    .map((match) => match[1].trim())
    .filter((target) => !/^https?:\/\//.test(target) && !target.startsWith('#'));
}

test('every shipped skill has valid frontmatter', async () => {
  for (const [id, files] of Object.entries(SKILL_FILES)) {
    const file = path.join(SKILLS_ROOT, id, 'SKILL.md');
    assert.ok(existsSync(file), `${id}: SKILL.md missing`);
    const text = await readFile(file, 'utf8');
    assert.match(text, /^---\n/, `${id}: frontmatter missing`);
    const frontmatter = text.slice(4, text.indexOf('\n---', 4));
    assert.match(frontmatter, new RegExp(`^name:\\s*${id}$`, 'm'), `${id}: name mismatch`);
    assert.match(frontmatter, /^description:\s*\S/m, `${id}: description missing`);
  }
});

test('every relative markdown link in a shipped skill resolves', async () => {
  for (const [id, files] of Object.entries(SKILL_FILES)) {
    for (const relative of files) {
      if (!relative.endsWith('.md')) continue;
      const absolute = path.join(SKILLS_ROOT, id, relative);
      const text = await readFile(absolute, 'utf8');
      for (const target of localLinks(text)) {
        const resolved = path.resolve(path.dirname(absolute), target.split('#')[0]);
        assert.ok(
          existsSync(resolved),
          `${id}/${relative}: broken link ${target}`,
        );
      }
    }
  }
});
