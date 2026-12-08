export const PACKAGE_NAME = 'kitskill';

export const RUNTIMES = ['generic', 'opencode', 'claude', 'codex', 'cursor'];

const RUNTIME_ALIASES = {
  'claude-code': 'claude',
  claude_code: 'claude',
  agents: 'generic',
};

export const BLOCK_FILE = {
  opencode: 'AGENTS.md',
  claude: 'CLAUDE.md',
  codex: 'AGENTS.md',
  cursor: 'AGENTS.md',
};

export const BLOCK_START = '<!-- kitskill:start -->';
export const BLOCK_END = '<!-- kitskill:end -->';

export const SCRIPT_NAMES = [
  'shrink-output.mjs',
  'review-packet.mjs',
  'verify.mjs',
  'ui-audit.mjs',
  'security-audit.mjs',
  'scope-guard.mjs',
  'design-sample.mjs',
  'render-check.mjs',
];

export const SKILL_FILES = {
  'ks-design': [
    'SKILL.md',
    'references/README.md',
    'references/app-models.md',
    'references/surface-contract.md',
    'references/domain-checklists.md',
    'references/anti-defaults.md',
    'references/category-profiles.json',
    'references/visual-systems.json',
    'references/recipe-pools.json',
    'scripts/design-sample.mjs',
    'references/selection.md',
    'references/categories.md',
    'references/models.md',
    'references/project-types.md',
    'references/layouts.md',
    'references/controls.md',
    'references/platforms.md',
    'references/themes-palettes.md',
    'references/typography.md',
    'references/visual-craft.md',
    'references/visual-directions.md',
    'references/states-accessibility.md',
    'references/process.md',
    'references/contract-validation.md',
    'references/PROVENANCE.md',
  ],
  'ks-deliver': ['SKILL.md', 'references/handoff-checklist.md'],
  'ks-secure': [
    'SKILL.md',
    'references/web-checklist.md',
    'references/agent-supply-chain.md',
    'references/authz-state-change.md',
    'references/output-encoding.md',
  ],
};

export const SKILL_IDS = Object.keys(SKILL_FILES);

export function skillEntries() {
  return SKILL_IDS.flatMap((id) =>
    SKILL_FILES[id].map((file) => ({
      template: `templates/skills/${id}/${file}`,
      target: `.agents/skills/${id}/${file}`,
      mode: 'managed',
    })),
  );
}

export function normalizeRuntime(value = 'opencode') {
  const normalized = RUNTIME_ALIASES[value] ?? value;
  if (!RUNTIMES.includes(normalized)) {
    throw new Error(`unsupported runtime "${value}"; use one of ${RUNTIMES.join(', ')}`);
  }
  return normalized;
}

export function blockTarget(runtime) {
  return BLOCK_FILE[runtime] ?? null;
}

/**
 * The canonical source lives in `templates/`. Installed files are copied to a
 * fixed project layout:
 *
 *   .kitskill/router.md              always-on router
 *   .kitskill/scripts/*.mjs          deterministic scripts
 *   state/STATE.md                   current session state
 *   memory/PROJECT.md                durable project facts
 *   memory/decisions/ADR-*.md        decisions and supersession
 *   docs/lessons/*.md                project lessons
 *
 * `managed` files are owned by the kit and hash-checked. `preserve` files are
 * created once and then owned by the project; updates never overwrite them.
 */
export function coreEntries() {
  return [
    { template: 'templates/core/router.md', target: '.kitskill/router.md', mode: 'managed' },
    ...SCRIPT_NAMES.map((name) => ({
      template: `templates/scripts/${name}`,
      target: `.kitskill/scripts/${name}`,
      mode: 'managed',
    })),
    { template: 'templates/core/state/STATE.md', target: 'state/STATE.md', mode: 'preserve' },
    { template: 'templates/core/memory/PROJECT.md', target: 'memory/PROJECT.md', mode: 'preserve' },
    {
      template: 'templates/core/memory/decisions/ADR.md',
      target: 'memory/decisions/ADR-0000-template.md',
      mode: 'preserve',
    },
    {
      template: 'templates/core/docs/lessons.template.md',
      target: 'docs/lessons/lessons.template.md',
      mode: 'preserve',
    },
    ...skillEntries(),
  ];
}

export function blockContent(version) {
  return [
    BLOCK_START,
    '## kitskill',
    '',
    'Read `.kitskill/router.md` every turn and follow it: triage, stop conditions,',
    'scope, evidence, and memory rules.',
    '',
    'Before claiming done, run `node .kitskill/scripts/verify.mjs`.',
    'Every bug fix gets a regression test.',
    'Apply `.kitskill/router.md` stop conditions before editing.',
    'Keep `state/STATE.md` and `memory/PROJECT.md` current; memory never beats code,',
    'tests, or git.',
    '',
    `Installed by ${PACKAGE_NAME} ${version}. Do not edit this block.`,
    BLOCK_END,
  ].join('\n');
}
