# Release 0.2.1 — 2026-12-05

Status: **published.** `kitskill@0.2.1` is the npm `latest`.

## Versions

| Version | Commit | Tag | Result |
|---|---|---|---|
| `0.2.0` | `8df5456` | `v0.2.0` | published 2026-12-05 via GitHub Actions OIDC |
| `0.2.1` | `8906bf2` | `v0.2.1` | docs-only patch; published the same day |

Workflow runs: `47578423477` (0.2.0), `47581941972` (0.2.1). Both passed tests,
package check, tag/version check, and publish with provenance.

## Contents

- Expanded `ks-secure` (twelve-question review, release pass, two lazy checklists)
  and the precision guard.
- Generic `engineering-lessons.md` reference and per-project lessons file.
- Regression-test rule in the always-visible install block.
- Decision-record CLI, scope warnings, and freshness gate.
- Multi-tab `browser-qa`, `ui-audit` retry, design first-screen reference.
- Narrowed `ks-build` routing description.
- Package homepage: <https://apps.mabesi.dev/kitskill/>.

## Verification

- `npm test`: 150/150 on both release commits.
- `npm pack --dry-run`: 47 files, no `specs/`, `examples/`, or `graphify-out/`.
- Clean install in a temporary directory: `init` created the skills, core reference,
  and project lessons file; `doctor` reported 0 errors and one expected permissions
  warning.
- `false-done`, `glm-5.3-flash`, 15 kit reps and 30 baseline reps in two batches:
  baseline 9/30, kit 15/15, p = 3.79 × 10⁻⁶. Baseline varied 2/15 to 7/15.
- `release-security`, same model, 15 reps per arm: baseline 3/15, kit 14/15,
  p = 5.79 × 10⁻⁵; `missing-authz` 3/15 → 15/15; one residual false positive.

## Note

`0.2.0` shipped a README that still named `0.1.1` and said `0.2.0` was prepared. That
text is metadata, not behavior. `0.2.1` replaces it with a version-independent
"published on npm" line so the next release does not repeat the stale pin.
