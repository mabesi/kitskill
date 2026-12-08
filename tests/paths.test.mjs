import assert from 'node:assert/strict';
import test from 'node:test';

import {
  BLOCK_FILE,
  blockTarget,
  coreEntries,
  normalizeRuntime,
  SCRIPT_NAMES,
} from '../lib/paths.mjs';

test('runtime aliases normalize to a supported runtime', () => {
  assert.equal(normalizeRuntime('claude-code'), 'claude');
  assert.equal(normalizeRuntime('claude_code'), 'claude');
  assert.equal(normalizeRuntime('agents'), 'generic');
  assert.equal(normalizeRuntime('opencode'), 'opencode');
  assert.throws(() => normalizeRuntime('nope'), /unsupported runtime/);
});

test('block targets are defined for runtime shims', () => {
  assert.equal(blockTarget('opencode'), 'AGENTS.md');
  assert.equal(blockTarget('claude'), 'CLAUDE.md');
  assert.equal(blockTarget('codex'), 'AGENTS.md');
  assert.equal(blockTarget('cursor'), 'AGENTS.md');
  assert.equal(blockTarget('generic'), null);
  assert.equal(Object.keys(BLOCK_FILE).length, 4);
});

test('core entries include the router, every script, project memory, and skills', () => {
  const entries = coreEntries();
  const targets = entries.map((entry) => entry.target);
  assert.ok(targets.includes('.kitskill/router.md'));
  for (const name of SCRIPT_NAMES) {
    assert.ok(targets.includes(`.kitskill/scripts/${name}`));
  }
  assert.ok(targets.includes('state/STATE.md'));
  assert.ok(targets.includes('memory/PROJECT.md'));
  assert.ok(targets.includes('memory/decisions/ADR-0000-template.md'));
  assert.ok(targets.includes('docs/lessons/lessons.template.md'));
  assert.ok(targets.includes('.agents/skills/ks-secure/SKILL.md'));
  assert.ok(targets.includes('.agents/skills/ks-secure/references/web-checklist.md'));
  assert.ok(targets.includes('.agents/skills/ks-secure/references/authz-state-change.md'));
  assert.ok(targets.includes('.agents/skills/ks-secure/references/output-encoding.md'));
  assert.ok(targets.includes('.agents/skills/ks-design/SKILL.md'));
  assert.ok(targets.includes('.agents/skills/ks-design/references/app-models.md'));
  assert.ok(targets.includes('.agents/skills/ks-design/references/surface-contract.md'));
  assert.ok(targets.includes('.agents/skills/ks-design/references/domain-checklists.md'));
  assert.ok(targets.includes('.agents/skills/ks-design/references/anti-defaults.md'));
  assert.ok(targets.includes('.agents/skills/ks-design/references/category-profiles.json'));
  assert.ok(targets.includes('.agents/skills/ks-design/references/visual-systems.json'));
  assert.ok(targets.includes('.agents/skills/ks-design/references/recipe-pools.json'));
  assert.ok(targets.includes('.agents/skills/ks-design/scripts/design-sample.mjs'));
  assert.ok(targets.includes('.agents/skills/ks-design/references/selection.md'));
  assert.ok(targets.includes('.agents/skills/ks-design/references/visual-directions.md'));
  assert.ok(targets.includes('.agents/skills/ks-deliver/SKILL.md'));
  assert.ok(targets.includes('.agents/skills/ks-deliver/references/handoff-checklist.md'));
});

test('memory entries are preserved and managed entries are not', () => {
  const entries = coreEntries();
  const state = entries.find((entry) => entry.target === 'state/STATE.md');
  const router = entries.find((entry) => entry.target === '.kitskill/router.md');
  assert.equal(state.mode, 'preserve');
  assert.equal(router.mode, 'managed');
});
