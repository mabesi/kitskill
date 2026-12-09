<sub><a href="./index.md">Documentation portal</a> / Installation</sub>

# Installation

## Requirements

- Node.js 22 or newer.
- Git is recommended for the review packet and merge-base diffs.
- No external runtime dependencies.

## Install

`kitskill` is published on npm. The rebuild is on the `next` tag:

```bash
npm install -g kitskill@next
kitskill init
```

Or run it without a global install:

```bash
npx kitskill@next init
```

From a checkout:

```bash
node bin/kitskill.mjs init --target /path/to/project --runtime opencode
```

## Runtimes

```bash
kitskill init --runtime opencode   # default
kitskill init --runtime claude
kitskill init --runtime codex
kitskill init --runtime cursor
kitskill init --runtime generic
```

The runtime selects the instruction file:

| Runtime | Instruction file |
|---|---|
| `opencode` | `AGENTS.md` |
| `codex` | `AGENTS.md` |
| `cursor` | `AGENTS.md` |
| `claude` | `CLAUDE.md` |
| `generic` | none |

All runtimes install the canonical tree under `.agents/skills/`. The instruction block
is delimited by `<!-- kitskill:start -->` and `<!-- kitskill:end -->` and preserves any
existing content in the file.

## What is created

A fresh install creates 45 files:

```text
project/
├── .kitskill/
│   ├── router.md
│   ├── scripts/
│   │   ├── shrink-output.mjs
│   │   ├── review-packet.mjs
│   │   ├── verify.mjs
│   │   ├── ui-audit.mjs
│   │   ├── security-audit.mjs
│   │   ├── scope-guard.mjs
│   │   ├── render-check.mjs
│   │   └── design-sample.mjs
│   └── manifest.json
├── .agents/skills/
│   ├── ks-design/
│   ├── ks-deliver/
│   └── ks-secure/
├── state/STATE.md
├── memory/PROJECT.md
├── memory/decisions/ADR-0000-template.md
└── docs/lessons/lessons.template.md
```

The installer also adds the managed block to `AGENTS.md` or `CLAUDE.md` when the
runtime has one.

## Preserve existing files

`init` never overwrites an existing file. Existing project files are skipped and
reported. Managed files that already differ are reported as conflicts and make the
command exit with code 2.

`state/STATE.md`, `memory/PROJECT.md`, the ADR template, and the lessons template are
created once and then owned by the project. `update` never overwrites them.

## Dry run

```bash
kitskill init --dry-run
```

Prints every planned action without writing.

## Update

```bash
kitskill update
```

Only managed files whose hash still matches the manifest are updated. Modified managed
files are reported as conflicts and preserved unless `--force` is used.

## Diagnose

```bash
kitskill doctor
kitskill doctor --json
```

`doctor` checks the manifest schema, file hashes, instruction blocks, the router token
budget, state and project line caps, script syntax, and network imports. It exits 1
when an error-level check fails.

## Uninstall

```bash
kitskill uninstall
kitskill uninstall --dry-run
kitskill uninstall --force
```

Uninstall removes managed files and the instruction block. Modified files, project
memory, and state are preserved. If anything is kept, the command exits with code 2.

## Troubleshooting

- **“missing .kitskill/manifest.json”** — run `init` first; `doctor` and `update`
  require a manifest.
- **Conflict on init** — a managed file already exists with different content. Inspect
  it, then use `--force` only if the kit version should replace it.
- **Instruction block missing** — run `kitskill doctor`; re-run `init` only after
  confirming there is no manifest.
- **Router over budget** — `doctor` reports the estimated tokens; keep edits within the
  900-token proxy cap.
- **Skill not discovered** — confirm the file is
  `.agents/skills/<id>/SKILL.md` and the directory name matches the frontmatter name.
---

<p align="center">
  <a href="./introduction.md">← Introduction</a> · <a href="./index.md">Documentation portal</a> · <a href="./quick-start.md">Quick Start →</a>
</p>
