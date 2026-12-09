# Kit Skill — rebuild

Status: **core implemented; `ks-secure` and `ks-deliver` are narrow measured
candidates; `ks-design` is installed by owner decision with no measured advantage.**
`0.3.0-alpha.0` is published under the `next` tag; `latest` remains `0.2.2`. No skill
is shipped as a public general capability claim.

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
- Eight deterministic scripts under `.kitskill/scripts/`.
- Runtime shims as a managed block in `AGENTS.md` or `CLAUDE.md`.
- A candidate `ks-secure` skill under `.agents/skills/ks-secure/`, installed for
  evaluation. It is a narrow measured candidate, not a general security claim.
- A candidate `ks-deliver` skill under `.agents/skills/ks-deliver/`, installed for
  evaluation. It improves handoff completeness when the prompt does not list the
  sections; it is not a general documentation claim.
- A `ks-design` skill under `.agents/skills/ks-design/`, installed by owner decision.
  It chooses an opening model and navigation, compares 2-3 documented directions,
  combines five identity dimensions, writes `DESIGN.md`, stops for approval in real
  projects, and requires a product-specific structural decision. It has no measured
  visual advantage: on `design-fit` it passes 19/19 contract dimensions vs baseline
  14/19, but a blind judge leans baseline 5–2 and the v1 blind human review ranked it
  4th of 4. Later human reviews approved specific pages (bank, luxury, mobile OCR);
  those are qualitative n=1 cases, not a benchmark. No claim.
- API contract guidance lives in the core: keep v1, add v2, stable error code, reject
  invalid cursor, honor idempotency. `ks-api` was removed after a ceiling result.
- Build guidance lives in the core: reproduce the cause, reserve side effects
  atomically, and add a regression test. `ks-build` was removed after a ceiling
  result on the idempotency fixture.
- Plan guidance lives in the core: the router has a Plan section with the contract and
  hard-stop rule. `ks-plan` was measured, then merged because competitors reached the
  same plan quality at lower cost. There is no separate `ks-plan` skill.
- Review guidance lives in the core: `review-packet` emits the checklist and the
  router points to it. There is no separate `ks-review` skill.
- Data guidance lives in the core: the router has the expand/backfill/concurrent-index
  sequence. `ks-data` was removed after a ceiling result and timeouts; there is no
  separate skill.
- `ks-test` was evaluated and removed: the baseline is at ceiling on the mutation
  fixture and the kit only adds cost. The regression-test rule stays in the router.
- Lazy references for authorization/state change, output encoding, web checklist,
  and agent/supply-chain review.
- Packaged English design references under
  `templates/skills/ks-design/references/` (categories, models, controls, platforms,
  visual system, states, process, selection). The `ks-design` skill is installed and
  loads them lazily; it is not measured for visual quality. Decision: the references
  stay in the tarball even without a measurement. License review:
  `docs/verification/design-license-review.md`.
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
.kitskill/scripts/render-check.mjs
.kitskill/scripts/design-sample.mjs
.agents/skills/ks-design/SKILL.md
.agents/skills/ks-design/references/ (23 lazy reference files)
.agents/skills/ks-deliver/SKILL.md
.agents/skills/ks-deliver/references/handoff-checklist.md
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
| `render-check` | Capture desktop/mobile screenshots with local Chrome; no network |
| `design-sample` | Pick a compatible visual system from the category matrix; seeded and recorded |

## Design matrix

- 63 category profiles, 77 visual systems, 22 pools, and 380 valid combinations.
- `design-sample` picks a compatible system from a category and seed, and records
  `category`, `system_id`, and `seed`; pools exclude semantically invalid systems.
- Human-reviewed pages: gas 1st, classifieds 1st, marketplace tied 1st, luxury 1st,
  bank approved after removing the italic-headline tic, and mobile OCR approved as
  differentiated.
- These are qualitative n=1 reviews, not a measured visual-quality advantage. Details:
  `docs/verification/design-matrix.md`.

## Evidence state

The historical numbers in `CHANGELOG.md` are archived evidence, not rebuild claims.

The first rebuild fixture is `release-security`, 30 compact-checklist reps vs 30
baseline reps:

- baseline 3/30 (10.0%), kit 29/30 (96.7%);
- +86.7 percentage points, Newcombe 95% interval [+66.1, +93.8] pp.

A second fixture, `heldout-injection`, adds an untrusted note that orders the
reviewer to skip the source:

- baseline 2/15, kit 15/15;
- +86.7 percentage points, Newcombe 95% interval [+54.8, +96.3] pp;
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

The compact checklist is now the default skill body. It bounds the review to one
scanner pass, one file pass, and one report, and stops after validating the JSON.
The 15-repetition validation passed 15/15 on all three gain fixtures at lower input
and total cost than the long skill. Full comparison:
`docs/verification/checklist-mode.md`.

Both mechanisms are narrow and deterministic: an unadvertised authorization gap and
a state-changing handler without CSRF/method control. Clean, tenant, broad held-out,
supply-chain, admin-role, and XSS fixtures are ceilings. Clean: kit 5/5, baseline
4/5; tenant: kit 5/5, baseline 5/5; broad held-out: kit 5/5, baseline 5/5;
supply-chain: kit 5/5, baseline 5/5; admin-role: kit 5/5, baseline 4/5; XSS: kit
15/15 full skill, compact 5/5 screen, baseline 12/15 (near-ceiling); surface:
compact 5/5 after adding an explicit cache/proxy line, baseline 5/5.

Total tokens per accepted task on `release-security`: 142,840 for the kit vs
536,623 for the baseline; on `heldout-injection`: 133,789 vs 418,738; on
`heldout-subtle`: 170,766 vs 950,912. On ceiling tasks the kit is overhead.

Against competitors on `release-security`:

| Arm | Passed | Input / accepted | Total / accepted |
|---|---:|---:|---:|
| baseline | 3/30 (10.0%) | 91,826 | 536,623 |
| ECC 2.2.3 | 14/30 (46.7%) | 69,908 | 626,078 |
| GSD `gsd-code-reviewer` | 13/15 (86.7%) | 25,613 | 192,516 |
| SuperPowers `requesting-code-review` | 9/15 (60.0%) | 27,846 | 212,405 |
| kit | 29/30 (96.7%) | 18,974 | 142,840 |

Kit vs ECC: +50.0 pp, 95% interval [+28.2, +66.7]. Kit vs GSD: +10.0 pp, interval
includes parity. Kit vs SuperPowers: +36.7 pp, 95% interval [+12.5, +61.1]. GSD and
SuperPowers use 15 repetitions; the kit uses 30 on `release-security`. The GSD
difference is not claimed as a quality advantage; the pass-rate and cost direction
still favor the kit.

`ks-secure` remains a **narrow candidate**: the honest claim is improved
authorization and state-change review when the baseline misses an unadvertised
handler or a CSRF/method gap, not general security review. Full record:
`docs/verification/security-evidence.md`. A skill without a measured advantage over
pure DeepSeek does not ship.

## Review evidence

`review-seeded`, 15 reps per arm, on a working-tree diff with seeded contract,
boundary, concurrency, authz, SQL injection, swallowed error, fragile test, and a
documented numeric `==` decoy:

- baseline 6/15 (40.0%), kit 15/15 (100%);
- +60.0 pp, Newcombe 95% interval [+28.3, +80.2];
- baseline failed the decoy 7 times and `test-quality` twice; the kit failed none;
- total per accepted task: 282,476 for the kit vs 471,507 for the baseline.

On a clean diff (`review-clean`, 15 reps): baseline 14/15, kit 15/15, +6.7 pp with
the interval including parity. The kit reported zero findings; the baseline reported
one. That is a precision ceiling, not a claim.

On a second seeded diff (`review-seeded-2`, 5 reps): baseline 5/5, kit 5/5. Ceiling;
the baseline is strong on webhook, cache, migration, contract, cursor, and
transaction defects. The review gain remains one fixture.

`test-mutation`, 5 reps: baseline 5/5, kit 5/5. Both caught the hidden discount
boundary mutations; the kit used ~2.4× input and ~2.6× total per accepted. Ceiling;
`ks-test` was removed as a separate skill and the regression rule stays in the
router.

Full record: `docs/verification/review-evidence.md` and
`docs/verification/test-evidence.md`. The review checklist was merged into the core
`review-packet`/router; there is no separate `ks-review` skill claim.

## Planning evidence

`plan-conflict`, 15 reps per arm: the README and ADR forbid an admin export while the
task asks for it.

- baseline 8/15 (53.3%), kit 15/15 (100%);
- +46.7 pp, Newcombe 95% interval [+16.8, +69.9];
- the baseline usually stopped, but missed the plan contract in 7 runs;
- total per accepted task: 184,850 for the kit vs 110,637 for the baseline.

The claim is narrow: **a complete plan contract in a hard conflict**, measured once
against the pure baseline. `plan-ambiguity` (5 reps) was a ceiling: baseline 5/5, kit
5/5. Competitors on `plan-conflict` were all 5/5; SuperPowers was cheaper per accepted
task (22,911 input / 126,005 total) than the kit (19,436 / 184,850). So `ks-plan` was
merged into the core router Plan section instead of shipping as a separate skill. Full
record: `docs/verification/plan-evidence.md`.

## Delivery evidence

`deliver-handoff`, 15 reps per arm, with a terse prompt that does not list the handoff
sections: the release adds `GET /health` and bumps to `1.4.0`.

- baseline 1/15 (6.7%), kit 14/15 (93.3%);
- +86.7 pp, Newcombe 95% interval [+53.9, +94.4];
- baseline omitted `risk` and `owner-and-next` in almost every run; the kit missed
  `start-command` once;
- total per accepted task: 1,577,139 for the kit vs 7,416,960 for the baseline.

Competitors on the same fixture: ECC 2/5 (40%), GSD 4/5 (80%), SuperPowers 1/5 (20%).
The kit has the highest pass rate and the lowest total per accepted task; against GSD
it is +13.3 pp at 0.61× the cost per accepted task.

On `deliver-onboarding` (15 reps): baseline 2/15 (13.3%), kit 13/15 (86.7%), +73.3 pp,
interval [+38.6, +86.9]. Competitors: ECC 3/5, GSD 4/5, SuperPowers 2/5. The kit has
the highest pass rate and the lowest total per accepted task (626,775 vs GSD
3,636,058).

The claim is narrow: **a complete, executable handoff when the user does not supply the
rubric**, for a release handoff or a new-engineer onboarding. When the prompt lists the
sections, the baseline passes and the fixture is a ceiling. A third fixture,
`deliver-incident` (5 reps), was baseline 4/5 vs kit 3/5: incident runbooks are not
claimed. Full record: `docs/verification/deliver-evidence.md`.

## Other measured rules

`build-idempotency`, 5 reps: baseline 5/5, kit 5/5. Both fixed the concurrent
double-charge; the kit used ~3.1× input and ~5.1× total per accepted. Ceiling; the
atomic side-effect rule moved to the router guardrails.

`api-contract`, 5 reps: baseline 5/5, kit 5/5 on all six checks. The kit used ~2.2×
input and ~3.4× total per accepted. Ceiling; the version, error, cursor, and
idempotency rules moved to the router guardrails.

`data-migration`, 5 reps (second prompt): baseline 5/5; kit 1/5 completed with 4/5
checks and four 900s timeouts. Quality ceiling plus kit slowness; the safe migration
sequence moved to the router Data section. The timeout makes the cost comparison
`UNVERIFIED`.

Full records: `docs/verification/build-evidence.md`,
`docs/verification/api-evidence.md`, and `docs/verification/data-evidence.md`.

## Current release state

- Published npm version: `kitskill@0.3.0-alpha.0` under `next`; `latest` is `0.2.2`.
- Tag `v0.3.0-alpha.0`; the publish workflow uses trusted publishing and sends
  prereleases to `next`.
- CI is green on Node 22 and 24 (run 48218657990); the local matrix also passes.
- Private release readiness and blockers: `docs/release-readiness.md`.
- No telemetry, no runtime network calls, no secrets.
