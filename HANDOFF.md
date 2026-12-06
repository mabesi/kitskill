# Handoff — kitskill rebuild

Use this file when opening a new session without the previous context.

## Current state

- Working tree: **M1 core implemented, uncommitted.**
- `main` is **2 commits ahead** of `origin/main`: `b8812c6` (reset) and
  `ddcf44a` (handoff). No push was made.
- Local Node: `v26.13.0`. CI matrix targets Node 22 and 24; that matrix was not
  executed locally.
- Package: `kitskill@0.3.0-alpha.0`, private, no dependencies, no publish.
- Skills: **none shipped.** No quality claim exists for the rebuild.
- The old tree is preserved on `archive/pre-rebuild-2026-12-06`.
- `specs/` is local and gitignored; `specs/SHA256SUMS` now records 28 files.

## What exists

```text
bin/kitskill.mjs
lib/                 cli, install, manifest, doctor, fs-safe, paths, validate, tokens
templates/core/      router, state, project memory, ADR, lessons
templates/scripts/   shrink-output, review-packet, verify, ui-audit,
                     security-audit, scope-guard
tests/               109 tests, Node built-in runner
evals/               protocol and DeepSeek pin; harness not built
docs/verification/   M1 evidence and acceptance mapping
```

## Verified

- `npm test`: 109 passed.
- `npm run test:coverage`: 90.64% line, 75.30% branch, 94.87% function.
- `npm pack --dry-run`: 26 files, 25.8 kB, private.
- Smoke `init` + `doctor`: PASS; router 507 estimated tokens (`chars / 4` proxy,
  cap 900, not a provider tokenizer).
- `update` preserves edited `state/STATE.md`; `uninstall` keeps modified memory and
  exits 2.
- `specs/SHA256SUMS` verifies with `sha256sum -c`.

## Not verified

- CI on Node 22 and 24.
- Any model evaluation or skill quality claim.
- Browser-rendered UI checks; `ui-audit` is static only.
- Design reference packaging and third-party provenance.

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

## Next task

1. Build the minimal evaluation harness in `evals/`.
2. Re-run `release-security` against the pinned DeepSeek, 15 repetitions per arm.
3. If the kit does not reach +20 percentage points with the confidence interval
   excluding parity, `ks-secure` does not ship.
4. Only after that, implement `ks-secure` with its fixture and record the result.

## Commands

```bash
npm test
npm run test:coverage
npm pack --dry-run
node bin/kitskill.mjs init --target /tmp/kitskill-smoke --runtime opencode --dry-run
node bin/kitskill.mjs init --target /tmp/kitskill-smoke --runtime opencode
node bin/kitskill.mjs doctor --target /tmp/kitskill-smoke
node bin/kitskill.mjs uninstall --target /tmp/kitskill-smoke
```

## Cautions

- Do not delete `archive/pre-rebuild-2026-12-06`.
- Do not publish the private package or push without explicit approval.
- Do not cite historical quality numbers as rebuild claims.
- Do not reintroduce a graph client without a measured gain.
- Do not reintroduce a skill without a fixture where pure DeepSeek fails.
