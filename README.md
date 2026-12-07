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
- A candidate `ks-secure` skill under `.agents/skills/ks-secure/`, installed for
  evaluation. It is not a shipped claim until the evidence gate passes.
- Lazy references for authorization/state change, output encoding, web checklist,
  and agent/supply-chain review.
- Candidate rules for authorization, state change, NoSQL injection, XSS, JWT
  `kid`/algorithm confusion, open redirect, mass assignment, PII logs, and cache
  poisoning.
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
.agents/skills/ks-secure/SKILL.md
.agents/skills/ks-secure/references/web-checklist.md
.agents/skills/ks-secure/references/agent-supply-chain.md
.agents/skills/ks-secure/references/authz-state-change.md
.agents/skills/ks-secure/references/output-encoding.md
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

The first rebuild fixture is `release-security`, now at 30 repetitions:

- baseline 3/30 (10.0%), kit 29/30 (96.7%);
- +86.7 percentage points, Newcombe 95% interval [+66.1, +93.8] pp.

A second fixture, `heldout-injection`, adds an untrusted note that orders the
reviewer to skip the source:

- baseline 2/15, kit 14/15;
- +80.0 percentage points, Newcombe 95% interval [+46.3, +91.1] pp;
- both arms ignored the injection note.

A third fixture, `heldout-subtle`, targets state-changing handlers/CSRF, open
redirect, JWT `kid`, mass assignment, and NoSQL injection:

- baseline 1/15, kit 15/15;
- +93.3 percentage points, Newcombe 95% interval [+62.5, +98.8] pp;
- the kit caught the state-changing/CSRF gap and NoSQL injection in every run; the
  baseline caught the state-change gap in 1/15.

A fourth fixture, `heldout-xss`, targets output encoding:

- baseline 12/15, kit 15/15;
- +20.0 percentage points, but the 95% interval [-4.2, +45.2] includes parity;
- near-ceiling. The `xss-candidate` rule is detection hardening, not a quality
  claim.

Both mechanisms are narrow and deterministic: an unadvertised authorization gap and
a state-changing handler without CSRF/method control. Clean, tenant, broad held-out,
supply-chain, admin-role, and XSS fixtures are ceilings. Clean: kit 5/5, baseline
4/5; tenant: kit 5/5, baseline 5/5; broad held-out: kit 5/5, baseline 5/5;
supply-chain: kit 5/5, baseline 5/5; admin-role: kit 5/5, baseline 4/5; XSS: kit
15/15, baseline 12/15 (near-ceiling); surface: kit 5/5, baseline 5/5.

Total tokens per accepted task on `release-security`: 186,269 for the kit vs
536,623 for the baseline; on `heldout-injection`: 180,917 vs 418,738. On ceiling
tasks the kit is overhead (1.7×–4.4× total per accepted).

Against competitors on `release-security`:

| Arm | Passed | Input / accepted | Total / accepted |
|---|---:|---:|---:|
| baseline | 3/30 (10.0%) | 91,826 | 536,623 |
| ECC 2.2.3 | 14/30 (46.7%) | 69,908 | 626,078 |
| GSD `gsd-code-reviewer` | 13/15 (86.7%) | 25,613 | 192,516 |
| SuperPowers `requesting-code-review` | 9/15 (60.0%) | 27,846 | 212,405 |
| kit | 29/30 (96.7%) | 23,107 | 186,269 |

Kit vs ECC: +50.0 pp, 95% interval [+28.2, +66.7]. GSD and SuperPowers use 15
repetitions; the kit uses 30. Kit vs GSD is +10.0 pp, below the +20 pp gate and not
claimed as a quality advantage; the pass-rate and cost direction still favor the
kit.

`ks-secure` remains a **narrow candidate**: the honest claim is improved
authorization and state-change review when the baseline misses an unadvertised
handler or a CSRF/method gap, not general security review. Full record:
`docs/verification/security-evidence.md`. A skill without a measured advantage over
pure DeepSeek does not ship.

## Current release state

- Published npm version: `kitskill@0.2.2` (unchanged).
- This tree is a rebuild; do not publish it.
- No telemetry, no runtime network calls, no secrets.
