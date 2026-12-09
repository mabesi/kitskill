# Private release readiness

Date: 2026-12-07
Version in tree: `kitskill@0.3.0-alpha.0` (`private: true`)
Published npm version: `kitskill@0.2.2` (unchanged)

This document is a readiness check, not an approval to publish. Pushing, tagging, or
publishing requires explicit approval at the time.

## Portfolio

| Item | State | Claim |
|---|---|---|
| Core router, installer, memory, verify, seven scripts | ready | none; coverage and tests below |
| `ks-secure` | candidate, measured | unadvertised authorization and state-change/NoSQL defects |
| `ks-deliver` | candidate, measured (2 fixtures) | complete executable handoff when the prompt omits the section list |
| Plan / review / test / build / api / data rules | merged into core | measured once; no separate skill |
| `ks-design` | installed by owner decision | no measured advantage; selects among documented directions and stops for approval |

Skills that reached a ceiling or lost on cost were removed rather than kept as catalog
entries. `ks-design` is installed by owner decision without a visual-quality
measurement; its behavioral fixture is a procedure check, not a design-quality claim.

## Measured claims

| Fixture | Baseline | Kit | Result |
|---|---:|---:|---|
| `release-security` (30) | 3/30 | 29/30 | +86.7 pp [66.1, 93.8] |
| `heldout-injection` (15) | 2/15 | 15/15 | +86.7 pp [54.8, 96.3] |
| `heldout-subtle` (15) | 1/15 | 15/15 | +93.3 pp [62.5, 98.8] |
| `review-seeded` (15) | 6/15 | 15/15 | +60.0 pp [28.3, 80.2]; merged |
| `review-clean` (15) | 14/15 | 15/15 | +6.7 pp; precision ceiling |
| `plan-conflict` (15) | 8/15 | 15/15 | +46.7 pp [16.8, 69.9]; merged |
| `test-mutation` (5) | 5/5 | 5/5 | ceiling; removed |
| `build-idempotency` (5) | 5/5 | 5/5 | ceiling; removed |
| `api-contract` (5) | 5/5 | 5/5 | ceiling; removed |
| `data-migration` (5) | 5/5 | 1/5 completed | ceiling plus kit timeouts; removed |
| `deliver-handoff` (15) | 1/15 | 14/15 | +86.7 pp [53.9, 94.4]; two-fixture claim |
| `deliver-onboarding` (15) | 2/15 | 13/15 | +73.3 pp [38.6, 86.9]; two-fixture claim |
| `deliver-incident` (5) | 4/5 | 3/5 | ceiling; not claimed |
| `design-brief` (5) | 4/5 | 5/5 | +20 pp, interval includes parity; no claim |
| `design-reject` (5) | 5/5 | 5/5 | ceiling; kit 11.6× total cost |
| `design-fit` (1) | 14/19 contract | 19/19 contract | contract only; judge leans baseline 5–2, no claim |

Limits:

- `ks-secure` is narrow: it is not a general security-quality claim; several held-out
  classes were ceiling or near-ceiling.
- `review-seeded` is one discriminating fixture; a second seeded diff was a ceiling.
- `plan-conflict` is one discriminating fixture; competitors reached the same quality.
- `deliver-handoff` and `deliver-onboarding` discriminate only when the prompt omits
  the section list; with the list, the baseline passes and the fixture is a ceiling.
- `deliver-incident` did not reproduce the gain: baseline 4/5, kit 3/5.
- `ks-design` has no measured advantage: `design-brief` baseline 4/5 vs kit 5/5 with
  the interval including parity; `design-reject` is 5/5 vs 5/5 at 11.6× total cost. On
  `design-fit` the kit passes 19/19 contract dimensions vs baseline 14/19, but a blind
  judge leans baseline 5–2 and is order-inconsistent. A blind human review ranked the
  kit 4th of 4 (“same standard layout”), behind Impeccable, baseline, and UI/UX Pro
  Max. It stays installed by owner decision, with no visual-quality claim.
- Impeccable and UI/UX Pro Max timed out at 30 minutes on `design-fit`; the design
  competitor comparison is `UNVERIFIED`.
- `data-migration` timeouts make its cost comparison unusable.

## Verification

- `npm test`: 137 tests, 0 failed on Node 22.13.1 and 24.23.0.
- `npm run test:coverage`: see the latest run; the gate is 80% line.
- `npm pack --dry-run`: 60 files, 87.2 kB, private.
- Packed tarball installed in a clean consumer project: `init` created 35 files,
  `doctor` returned PASS, `update` kept 31 unchanged and preserved 4 project files,
  `uninstall` removed 35. The tarball contains no `specs/`, `evals/`, `examples/`, or
  environment files.
- `node bin/kitskill.mjs init --target <tmp> --runtime opencode` then
  `doctor`: `verdict: PASS`, 35 created files plus the `AGENTS.md` block.
- `node templates/scripts/security-audit.mjs .`: 0 candidates.
- M4 facilitator dry run from a packed tarball: `init` 45 files, `doctor` PASS,
  `update` 41 unchanged / 4 preserved, `uninstall` 45 removed.
- No telemetry, no runtime network calls, no secrets.

## Blockers before any public release

- [ ] Explicit publish approval.
- [x] Local test runs on Node 22 and 24 (`v22.13.1`, `v24.23.0`; 137/137 each).
- [x] CI matrix on GitHub: run 48218657990 on `9d9579a`, `test (22)` and `test (24)`
  both success (https://github.com/mabesi/kitskill/actions/runs/48218657990).
  Locally reproduced on `v22.13.1` and `v24.23.0`: 137/137 tests each, package 60 files
  / 87.2 kB, scaffold check pass.
- [ ] Pilot with one participant (M4). Protocol ready at `docs/pilot/M4.md`; the
  facilitator dry run passed init (45 files), doctor (PASS), update (41 unchanged, 4
  preserved), and uninstall (45 removed). Deferred by the owner on 2026-12-09; no
  participant scheduled.
- [ ] A second discriminating fixture for any skill that would carry a public claim.
- [x] Review the packaged design references for license/provenance before install
  (`docs/verification/design-license-review.md`, 2026-12-09).
- [x] Keep the unmeasured design references in the tarball (decided 2026-12-07);
  they are installed with `ks-design`, which has no measured advantage and no claim.

## Reproduce

```sh
npm test
npm run test:coverage
npm pack --dry-run
node bin/kitskill.mjs init --target "$(mktemp -d)" --runtime opencode
node templates/scripts/security-audit.mjs .
node evals/run.mjs list
```
