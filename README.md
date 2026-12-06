# Kit Skill — rebuild

Status: **M1 core implemented; skills not yet shipped.** The package is private and
is not published from this tree. No skill has a quality claim for the rebuild.

## Source of truth

- Specification: `specs/kitskill.md`
- References: `specs/references/`
- Evidence protocol: `evals/README.md` and `evals/pins.json`
- Previous implementation: preserved in the local git branch
  `archive/pre-rebuild-2026-12-06` (not published).

`specs/` is local reference material under the repository contract; it is not part of
the npm tarball.

## What is implemented

- `init`, `doctor`, `update`, and `uninstall` in `bin/` and `lib/`.
- A hash-aware manifest at `.kitskill/manifest.json`.
- A small always-on router at `.kitskill/router.md`.
- Project memory templates: `state/STATE.md`, `memory/PROJECT.md`,
  `memory/decisions/ADR-*.md`, and `docs/lessons/`.
- Six deterministic scripts under `.kitskill/scripts/`.
- Runtime shims as a managed block in `AGENTS.md` or `CLAUDE.md`.
- Tests with the Node built-in test runner and zero dependencies.

## Usage

```bash
node bin/kitskill.mjs init --target /path/to/project --runtime opencode --dry-run
node bin/kitskill.mjs init --target /path/to/project --runtime opencode
node bin/kitskill.mjs doctor --target /path/to/project
node bin/kitskill.mjs update --target /path/to/project
node bin/kitskill.mjs uninstall --target /path/to/project
```

`generic` installs the core without a runtime block. `opencode`, `codex`, and
`cursor` write a managed block to `AGENTS.md`; `claude` writes to `CLAUDE.md`.
Project memory files are created once and never overwritten by `update`.

## Installed layout

```text
.kitskill/router.md
.kitskill/scripts/shrink-output.mjs
.kitskill/scripts/review-packet.mjs
.kitskill/scripts/verify.mjs
.kitskill/scripts/ui-audit.mjs
.kitskill/scripts/security-audit.mjs
.kitskill/scripts/scope-guard.mjs
state/STATE.md
memory/PROJECT.md
memory/decisions/ADR-0000-template.md
docs/lessons/lessons.template.md
.kitskill/manifest.json
```

## Deterministic scripts

| Script | Purpose |
|---|---|
| `verify` | Run commands and report PASS, FAIL, or UNVERIFIED with exit codes |
| `review-packet` | Build a review packet from the merge-base, with flags and diff |
| `shrink-output` | Remove noise, collapse duplicates, and cap noisy output |
| `ui-audit` | Static accessibility and UI checks |
| `security-audit` | Candidate-only security findings with redacted evidence |
| `scope-guard` | Fail when changed files leave the agreed scope |

## Evidence state

The historical numbers in `CHANGELOG.md` are archived evidence, not rebuild claims.
The rebuild protocol is in `evals/`; the first target is to re-run
`release-security` against the pinned DeepSeek baseline before writing `ks-secure`.
A skill without a measured advantage over pure DeepSeek does not ship.

## Current release state

- Published npm version: `kitskill@0.2.2` (unchanged).
- This tree is a rebuild; do not publish it.
- No telemetry, no runtime network calls, no secrets.
