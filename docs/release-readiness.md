# Private release readiness

Date: 2026-12-07
Version in tree: `kitskill@0.3.0-alpha.0` (`private: true`)
Published npm version: `kitskill@0.2.2` (unchanged)

This document is a readiness check, not an approval to publish. Pushing, tagging, or
publishing requires explicit approval at the time.

## Portfolio

| Item | State | Claim |
|---|---|---|
| Core router, installer, memory, verify, six scripts | ready | none; coverage and tests below |
| `ks-secure` | candidate, measured | unadvertised authorization and state-change/NoSQL defects |
| `ks-deliver` | candidate, measured | complete executable handoff when the prompt omits the section list |
| Plan / review / test / build / api / data rules | merged into core | measured once; no separate skill |
| `ks-design` references | packaged, not installed | none; needs a rubric and fixture |

No skill ships without evidence. Skills that reached a ceiling or lost on cost were
removed rather than kept as catalog entries.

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
| `deliver-handoff` (15) | 1/15 | 14/15 | +86.7 pp [53.9, 94.4]; candidate, one fixture |

Limits:

- `ks-secure` is narrow: it is not a general security-quality claim; several held-out
  classes were ceiling or near-ceiling.
- `review-seeded` is one discriminating fixture; a second seeded diff was a ceiling.
- `plan-conflict` is one discriminating fixture; competitors reached the same quality.
- `deliver-handoff` discriminates only when the prompt omits the section list; with the
  list, the baseline passes and the fixture is a ceiling.
- `deliver-incident` did not reproduce the handoff gain: baseline 4/5, kit 3/5.
- `data-migration` timeouts make its cost comparison unusable.

## Verification

- `npm test`: 124 tests, 0 failed.
- `npm run test:coverage`: see the latest run; the gate is 80% line.
- `npm pack --dry-run`: 48 files, 59.5 kB, private.
- Packed tarball installed in a clean consumer project: `init` created 18 files,
  `doctor` returned PASS, `update` kept 14 unchanged and preserved 4 project files,
  `uninstall` removed 18. The tarball contains no `specs/`, `evals/`, `examples/`, or
  environment files.
- `node bin/kitskill.mjs init --target <tmp> --runtime opencode` then
  `doctor`: `verdict: PASS`, 18 created files plus the `AGENTS.md` block.
- `node templates/scripts/security-audit.mjs .`: 0 candidates.
- No telemetry, no runtime network calls, no secrets.

## Blockers before any public release

- [ ] Explicit publish approval.
- [x] Local test runs on Node 22 and 24 (`v22.13.1`, `v24.23.0`; 124/124 each).
- [ ] CI matrix on GitHub (runs on push; not executed here).
- [ ] Pilot with one participant (M4).
- [ ] A second discriminating fixture for any skill that would carry a public claim.
- [ ] Review the packaged design references for license/provenance before install.
- [x] Keep the unmeasured design references in the tarball (decided 2026-12-07);
  they are not installed and carry no skill claim.

## Reproduce

```sh
npm test
npm run test:coverage
npm pack --dry-run
node bin/kitskill.mjs init --target "$(mktemp -d)" --runtime opencode
node templates/scripts/security-audit.mjs .
node evals/run.mjs list
```
