# Release 0.2.2 — 2026-12-05

Status: **published.** `kitskill@0.2.2` is the npm `latest` after propagation.

## Version

| Version | Commit | Tag | Result |
|---|---|---|---|
| `0.2.2` | `d5d513a` | `v0.2.2` | published 2026-12-05 via GitHub Actions OIDC |

Workflow run: `47589690146`. Tests, package check, tag/version check, and publish
passed.

## Contents

Documentation and evidence only; no runtime change.

- Hidden acceptance now has two fixtures: `false-done` (9/30 baseline → 15/15 kit)
  and `hidden-idempotency` (0/15 → 12/15).
- `release-security` competitor sample: kit 14/15, SuperPowers 6/10, ECC and GSD
  5/10; kit lowest cost per accepted task, not significantly ahead of SuperPowers on
  pass rate.
- `mini-upload` recorded as a ceiling: both arms 15/15, kit ~1.8× cost. No
  security-generalization claim.
- README, evaluation docs, roadmap, site evidence card, and `CHANGELOG.md` updated to
  the combined samples.

## Verification

- `npm test`: 150/150.
- `npm pack --dry-run`: 47 files, no `specs/`, `examples/`, or `graphify-out/`.
- Site: hidden-acceptance card with both fixtures, security card, and the
  "not a universal upgrade" caveat.

## Note

No template or CLI change since `0.2.1`; this release exists so the published README
and evidence match the repository.
