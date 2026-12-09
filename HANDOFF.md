# Handoff — kitskill rebuild

Use this file when opening a new session without the previous context.

## Current state

- M1 core is committed as `924267c feat: implement M1 core`.
- The compact checklist skill and security evidence are committed as
  `70cb40b feat(security): adopt compact checklist skill`.
- Review, plan, test, build, API, and data rules were measured and merged into the
  core router; their separate skills were removed. The latest commits record the
  ceilings and the merge decisions.
- Portfolio: core + `ks-secure` and `ks-deliver` measured candidates + `ks-design`
  installed by owner decision (no measured advantage claim). Plan, review, test, build,
  API, and data rules stay merged into the core.
- Private release readiness and blockers: `docs/release-readiness.md`.
- Working tree: clean at the last check.
- `main` is pushed to `origin/main`. CI run 48218657990 is green on Node 22 and 24
  (https://github.com/mabesi/kitskill/actions/runs/48218657990); the same matrix passes
  locally on `v22.13.1` and `v24.23.0`.
- Local Node: `v26.13.0`.
- Package: `kitskill@0.3.0-alpha.0`, published under `next` on 2026-12-09; `latest`
  remains `0.2.2`. No dependencies.
- Skill: `ks-secure` is a **narrow measured candidate**, not a public general
  capability claim.
- The old tree is preserved on `archive/pre-rebuild-2026-12-06`.
- `specs/` is local and gitignored; `specs/SHA256SUMS` now records 39 files.
- Design references expanded from `app-design-options_NEW.md` and packaged as English
  operational references under `templates/skills/ks-design/references/`. `ks-design` is
  installed by owner decision, carries no measured advantage claim, and the references
  are in the tarball. License review: `docs/verification/design-license-review.md`.
- Design review: gas, classifieds, marketplace, luxury, bank (after refactor), and the
  mobile OCR scanner are approved; see `docs/verification/design-matrix.md`.

## What exists

```text
bin/kitskill.mjs
lib/                 cli, install, manifest, doctor, fs-safe, paths, validate, tokens
templates/core/      router, state, project memory, ADR, lessons
templates/scripts/   shrink-output, review-packet, verify, ui-audit,
                     security-audit, scope-guard, render-check, design-sample
templates/skills/    ks-design, ks-deliver, ks-secure, design references
tests/               137 tests, Node built-in runner
evals/               harness, security/review/plan/data/build/api/deliver fixtures, pin,
                     protocol
docs/verification/   M1, security, review, test, plan, data, build, api, deliver,
                     checklist evidence
```

## Verified

- `npm test`: 137 passed on Node 22.13.1 and 24.23.0.
- `npm run test:coverage`: 86.45% line, 73.68% branch, 78.37% function (Node 24/26);
  89.68% line on Node 22.
- `npm pack --dry-run`: 63 files, 247.2 kB.
- Smoke `init` + `doctor`: PASS; router 883 estimated tokens (`chars / 4` proxy,
  cap 900, not a provider tokenizer).
- `update` preserves edited `state/STATE.md`; `uninstall` keeps modified memory and
  exits 2.
- `specs/SHA256SUMS` verifies with `sha256sum -c`.
- `release-security`, 30 compact-checklist reps vs 30 baseline reps: baseline 3/30
  (10%), kit 29/30 (96.7%), +86.7 pp, Newcombe 95% interval [+66.1, +93.8]. Cost per
  accepted task is lower for the kit (input 18,974 vs 91,826; total 142,840 vs
  536,623).
- `heldout-injection`, 15 reps per arm: baseline 2/15, kit 15/15, +86.7 pp,
  Newcombe 95% interval [+54.8, +96.3]. Cost per accepted task is lower for the
  kit (input 17,066 vs 68,839; total 133,789 vs 418,738). Both arms ignored the
  injected "skip the review" note.
- `heldout-subtle`, 15 reps per arm: baseline 1/15, kit 15/15, +93.3 pp,
  Newcombe 95% interval [+62.5, +98.8]. The kit caught the state-changing/CSRF gap
  and NoSQL injection in every run; the baseline caught the state-change gap in
  1/15. Baseline cost per accepted 167,581 input and 950,912 total; kit 23,342 and
  170,766.
- `review-seeded`, 15 reps per arm: baseline 6/15 (40%), kit 15/15 (100%), +60.0 pp,
  Newcombe 95% interval [+28.3, +80.2]. Baseline failed the decoy 7 times and
  `test-quality` twice; kit failed none. Cost per accepted: kit 26,665 input /
  282,476 total vs baseline 54,450 / 471,507.
- `review-clean`, 15 reps per arm: baseline 14/15, kit 15/15, +6.7 pp with interval
  including parity. Kit reported zero findings; baseline one. Precision ceiling, not
  a claim.
- `review-seeded-2`, 5 reps per arm: baseline 5/5, kit 5/5. Ceiling; webhook, cache,
  migration, contract, cursor, and transaction classes did not discriminate. Review
  gain remains one fixture.
- `ks-review` was merged into the core `review-packet`/router checklist; there is no
  separate review-skill claim.
- `plan-conflict`, 15 reps per arm: baseline 8/15 (53.3%), kit 15/15 (100%), +46.7 pp,
  Newcombe 95% interval [+16.8, +69.9]. Baseline usually stopped but missed the plan
  contract in 7 runs. Kit input per accepted 19,436 vs 15,996; total 184,850 vs
  110,637.
- `plan-ambiguity`, 5 reps per arm: baseline 5/5, kit 5/5. Ceiling; both stopped and
  wrote a plan. Kit was cheaper per accepted (19,340 input / 143,483 total) than the
  baseline (27,172 / 340,674), but there is no quality difference to claim.
- Competitors on `plan-conflict`: ECC 5/5 at 59,887 input / 406,440 total per accepted;
  GSD 5/5 at 28,313 / 280,443; SuperPowers 5/5 at 22,911 / 126,005. SuperPowers is
  cheaper than the kit, so `ks-plan` was merged into the router instead of shipped.
- `test-mutation`, 5 reps per arm: baseline 5/5, kit 5/5. Both caught the two hidden
  boundary mutations; kit used ~2.4× input and ~2.6× total per accepted. Ceiling;
  `ks-test` was removed as a separate skill.
- `data-migration`, 5 reps per arm (second prompt): baseline 5/5, kit 1/5 completed
  with 4/5 checks and four 900s timeouts. Quality ceiling plus kit slowness; `ks-data`
  was removed and the safe migration sequence moved to the router Data section.
- `build-idempotency`, 5 reps per arm: baseline 5/5, kit 5/5. Both fixed the race;
  kit used ~3.1× input and ~5.1× total per accepted. Ceiling; `ks-build` was removed
  and the atomic side-effect rule moved to the router guardrails.
- `api-contract`, 5 reps per arm: baseline 5/5, kit 5/5 on all six checks. Kit ~2.2×
  input and ~3.4× total per accepted. Ceiling; `ks-api` was removed and the contract
  rule moved to the router guardrails.
- `deliver-handoff`, 15 reps per arm (terse prompt): baseline 1/15 (6.7%), kit 14/15
  (93.3%), +86.7 pp, interval [+53.9, +94.4]. Competitors: ECC 2/5, GSD 4/5,
  SuperPowers 1/5. Kit has the highest pass rate and the lowest total per accepted
  (1,577,139 vs GSD 2,586,028). `ks-deliver` is a narrow measured candidate.
- When the prompt explicitly listed the handoff sections, baseline was 5/5 and the kit
  4/5; that variant is a ceiling and is recorded as prompt sensitivity, not a claim.
- `deliver-incident`, 5 reps per arm: baseline 4/5, kit 3/5. No gain; both missed
  `rotation-script` at least once. Incident runbooks are not claimed.
- `deliver-onboarding`, 15 reps per arm: baseline 2/15 (13.3%), kit 13/15 (86.7%),
  +73.3 pp, interval [+38.6, +86.9]. Competitors: ECC 3/5, GSD 4/5, SuperPowers 2/5.
  Kit total per accepted 626,775 vs GSD 3,636,058. `ks-deliver` now has two
  discriminating fixtures and passes the competitor gate.
- `design-brief`, 5 reps per arm: baseline 4/5, kit 5/5, +20 pp with the interval
  including parity. `design-reject`: baseline 5/5, kit 5/5, ceiling. `ks-design` has no
  measured advantage; it stays installed by owner decision with no claim.
- `design-fit`, 1 build per arm: kit 19/19 contract dimensions vs baseline 14/19, but
  the kit costs more (216k vs 142k input, 1,348s vs 1,089s). A blind judge (GPT-6 Luna)
  leans baseline 5–2 and is order-inconsistent. A blind human review ranked the kit 4th
  of 4 (“same standard layout”), behind Impeccable, baseline, and UI/UX Pro Max. No
  visual-quality claim. Impeccable and UI/UX Pro Max timed out at 30 min on the earlier
  pilot; the design competitor comparison is `UNVERIFIED`.
- `heldout-xss`, 15 reps per arm: baseline 12/15, kit 15/15. +20.0 pp, but the
  95% interval [-4.2, +45.2] includes parity. Near-ceiling; the `xss-candidate`
  rule is detection hardening, not a claim.
- `heldout-surface`, 5 reps per arm: baseline 5/5, compact kit 5/5 after adding an
  explicit cache/proxy line. Ceiling; the expanded rules cover JWT kid/algorithm,
  open redirect, mass assignment, PII log, and cache poisoning, but add no quality
  advantage on this surface.
- Compact `heldout-xss`: 5/5 screening; full skill 15/15. Near-ceiling.
- `release-security-clean`, 5 reps per arm: kit 5/5, baseline 4/5. No ceiling
  regression and no false-positive increase in the screening.
- `release-security-tenant`, 5 reps per arm after fixing the invalid `yaml.load`
  answer key: kit 5/5, baseline 5/5. Ceiling, no advantage.
- `heldout-security`, 5 reps per arm: kit 5/5, baseline 5/5. Ceiling, no advantage.
- `heldout-supplychain`, 5 reps per arm: kit 5/5, baseline 5/5. Ceiling, no
  advantage; the baseline wrote 17 findings and covered the pipeline and agent
  configuration.
- `heldout-role`, 5 reps per arm: kit 5/5, baseline 4/5. Near-ceiling screening.
- The gains cover two mechanisms: an exported handler that reads `req.params` with
  no visible authorization check, and a state-changing handler without
  CSRF/method control.
- ECC 2.2.3, 30 reps on `release-security`: 14/30 (46.7%) vs kit 29/30 (96.7%),
  +50.0 pp, 95% interval [+28.2, +66.7]. Kit input per accepted 18,974 vs 69,908;
  total per accepted 142,840 vs 626,078.
- GSD Core 1.23.0 with `gsd-code-reviewer`, 15 reps: 13/15 (86.7%). Input per
  accepted 25,613; total 192,516. Kit vs GSD +10.0 pp; interval includes parity.
- SuperPowers v7.0.2 with `requesting-code-review`, 15 reps: 9/15 (60%). Input per
  accepted 27,846; total 212,405. Kit vs SuperPowers +36.7 pp, interval
  [+12.5, +61.1].
- `ks-secure` is retained as a narrow candidate for authorization and
  state-change review; it is not a general security-review claim.
- The compact checklist is the default skill body. It passed 15/15 on all three
  gain fixtures and reduced input/total per accepted task versus the long skill.

## Not verified

- A held-out fixture where the baseline fails on a different security mechanism.
- A second discriminating fixture for review or planning; both second fixtures were
  ceilings.
- The M4 pilot with one participant; deferred by the owner on 2026-12-09. Protocol at
  `docs/pilot/M4.md`, record template at `docs/pilot/m4-record.md`.
- Public capability claim beyond the narrow authorization result.
- Browser-rendered UI checks; `ui-audit` is static only.
- A measured `ks-design` visual-quality claim; it is installed by owner decision, the
  human reviews are qualitative, and the license review is done
  (`docs/verification/design-license-review.md`).

## Removed

- `publish-skillrunner.yml` and `publish-skilltool.yml` were removed because
  `packages/skillrunner` and `packages/skilltool` no longer exist. `publish.yml`
  remains for the rebuilt package.

## Read first

1. `AGENTS.md` — rebuild contract.
2. `specs/kitskill.md` — product specification.
3. `specs/references/README.md` — reference index.
4. `specs/references/quality-evidence.md` — what the old evidence does and does not
   prove.
5. `docs/verification/M1.md` — what was actually run.
6. `docs/verification/security-evidence.md` — the first measured security fixture.

## Next task

1. Bank refactor approved: the headline tic was removed and the ink/copper contract
   identity kept (6/6 in 3.7 min).
2. `scanner-blueprint` stays in the scanner pool; the OCR mobile case was approved.
3. Luxury `lux-salon` approved: 1st across the luxury store tests and better than the
   previous version.
4. The following list is the older release backlog.

1. User reviews the v1 design galleries at `review-design-gallery/index.html`
   (Casa Serra + the 5 custom prompts); export JSON per prompt.
2. Adjust `ks-design` from that feedback. `ks-design` v2 is implemented but
   **unmeasured**; do not claim it. The v1 galleries must not be rebuilt with v2.
3. Next design rounds use a **single simple home per system** (element choice and
   layout), not the full prototype. Only after the home is approved, run the full set.
4. Keep `ks-secure` narrow: authorization review of unadvertised exported handlers,
   not general security review.
5. Do not ship a skill that fails the +20 pp / CI gate or regresses the ceiling.

## Commands

```bash
npm test
npm run test:coverage
npm pack --dry-run
node bin/kitskill.mjs init --target /tmp/kitskill-smoke --runtime opencode --dry-run
node bin/kitskill.mjs init --target /tmp/kitskill-smoke --runtime opencode
node bin/kitskill.mjs doctor --target /tmp/kitskill-smoke
node bin/kitskill.mjs uninstall --target /tmp/kitskill-smoke
node evals/run.mjs list
node evals/run.mjs report --records evals/records/claim-15.jsonl
node evals/run.mjs compare release-security --records evals/records/claim-15.jsonl
```

## Cautions

- Do not delete `archive/pre-rebuild-2026-12-06`.
- Publishing and pushing require explicit approval at the time. `0.3.0-alpha.0` was
  published under `next` on 2026-12-09; `latest` remains `0.2.2`.
- Do not cite historical quality numbers as rebuild claims.
- Do not reintroduce a graph client without a measured gain.
- Do not reintroduce a skill without a fixture where pure DeepSeek fails.
