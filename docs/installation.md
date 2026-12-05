# Installation

## Requirements

- Node.js 22 or newer.
- Git is recommended for the review packet and merge-base diffs.
- No external runtime dependencies.

## Install

`kitskill@0.1.1` is published on npm. `0.2.0` is prepared in the repository and is
not published yet. Quick start:

```bash
npx kitskill init
```

Or install it globally and use the CLI:

```bash
npm install -g kitskill
kitskill init
```

From a checkout, use the CLI directly:

```bash
node bin/cli.mjs init
```

## Targets

```bash
kitskill init --target opencode
kitskill init --target claude
kitskill init --target codex
kitskill init --target cursor
kitskill init --target all
```

`opencode` is the default. `all` installs the canonical tree, the Claude Code
shim, and AGENTS.md instructions for OpenCode, Codex, and Cursor. Codex 0.172.0
and Cursor Agent 2026.12.01 are discovery-verified; Cursor requires a login even
for read-only runs. Antigravity reads the canonical tree with no extra target.

## What is created

```text
project/
├── .kitskill/
│   ├── router.md
│   ├── scripts/
│   │   ├── shrink-output.mjs
│   │   ├── review-packet.mjs
│   │   ├── ui-audit.mjs
│   │   ├── graph-client.mjs
│   │   ├── verify.mjs
│   │   └── decisions.mjs
│   ├── state/STATE.md
│   ├── memory/PROJECT.md
│   ├── memory/decisions/ADR.template.md
│   └── manifest.json
├── .agents/skills/
│   ├── ks-plan/SKILL.md
│   ├── ks-build/SKILL.md
│   ├── ks-review/SKILL.md
│   ├── ks-secure/SKILL.md
│   ├── ks-design/SKILL.md
│   ├── ks-api/SKILL.md
│   ├── ks-data/SKILL.md
│   └── ks-deliver/SKILL.md
├── docs/lessons/
│   └── <project>_lessons_learned.md
└── .claude/skills/ks-*        # only with the claude target (symlinks)
```

A delimited block is inserted into `AGENTS.md` for OpenCode and into `CLAUDE.md`
for Claude Code. Existing content is preserved; the block is idempotent.

## Preserve existing files

`init` never overwrites an existing file. If a file already exists, it is skipped
and reported. Use `update` for managed updates.

## Dry run

```bash
kitskill init --dry-run
```

Prints every planned file and symlink without writing.

## Permissions

OpenCode only, opt-in:

```bash
kitskill init --target opencode --apply-permissions
```

Writes `opencode.json` with a least-privilege profile. If a config already
exists, the command refuses to overwrite it and reports the conflict.

## Update

```bash
kitskill update
```

Only files whose hash still matches the manifest are updated. Modified files and
state are preserved.

## Diagnose

```bash
kitskill doctor
kitskill doctor --json
```

## Uninstall

```bash
kitskill uninstall
kitskill uninstall --dry-run
kitskill uninstall --purge-state --force
```

Default behavior preserves modified files and state.

## Windows

The Claude Code shim uses a directory symlink. If symlink creation is not
permitted, the installer copies the directory instead and records it as a copied
fallback, which is preserved on uninstall unless `--force` is used.

## Troubleshooting

- **Skill not listed:** check that the file is `.agents/skills/<id>/SKILL.md` and
  that the directory name matches the frontmatter `name`.
- **Wrong skill version:** a higher-precedence source may define the same ID.
  Run `kitskill doctor` and check for duplicate IDs.
- **Instruction block missing:** run `kitskill doctor`; re-run `init` only after
  confirming no manifest exists.
- **Permission prompt on every shell command:** the opt-in profile asks for shell
  commands by default. Add narrow allow rules for the commands you trust.
