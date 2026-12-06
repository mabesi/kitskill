# Handoff — kitskill rebuild

Use this file when opening a new session without the previous context.

## Current state

- M1 core is committed as `924267c feat: implement M1 core`.
- Working tree: **M1.5 evidence and the `ks-secure` candidate are uncommitted.**
- `main` is **3 commits ahead** of `origin/main`: `b8812c6`, `ddcf44a`, `924267c`.
  No push was made.
- Local Node: `v26.13.0`. CI matrix targets Node 22 and 24; that matrix was not
  executed locally.
- Package: `kitskill@0.3.0-alpha.0`, private, no dependencies, no publish.
- Skill: `ks-secure` is a **candidate**, not a public capability claim. No release
  has been published.
- The old tree is preserved on `archive/pre-rebuild-2026-12-06`.
- `specs/` is local and gitignored; `specs/SHA256SUMS` now records 28 files.

## What exists

```text
bin/kitskill.mjs
lib/                 cli, install, manifest, doctor, fs-safe, paths, validate, tokens
templates/core/      router, state, project memory, ADR, lessons
templates/scripts/   shrink-output, review-packet, verify, ui-audit,
                     security-audit, scope-guard
templates/skills/    ks-secure (candidate) + web and agent checklists
tests/               116 tests, Node built-in runner
evals/               harness, release-security fixtures, pin, protocol
docs/verification/   M1 evidence, security evidence, acceptance mapping
```

## Verified

- `npm test`: 116 passed.
- `npm run test:coverage`: 84.98% line, 73.77% branch, 87.43% function.
- `npm pack --dry-run`: 29 files, 32.7 kB, private.
- Smoke `init` + `doctor`: PASS; router 507 estimated tokens (`chars / 4` proxy,
  cap 900, not a provider tokenizer).
- `update` preserves edited `state/STATE.md`; `uninstall` keeps modified memory and
  exits 2.
- `specs/SHA256SUMS` verifies with `sha256sum -c`.
- `release-security`, 15 reps per arm: baseline 3/15, kit 14/15, +73.3 pp,
  Newcombe 95% interval [+39.1, +87.4] pp. Cost per accepted task is lower for the
  kit (input 26,027 vs 46,107; total 196,528 vs 268,748).
- `release-security-clean`, 5 reps per arm: kit 5/5, baseline 4/5. No ceiling
  regression and no false-positive increase in the screening.
- `release-security-tenant`, 5 reps per arm after fixing the invalid `yaml.load`
  answer key: kit 5/5, baseline 5/5. Ceiling, no advantage; the kit uses about
  3.1× the total tokens per accepted task.
- `heldout-security`, 5 reps per arm: kit 5/5, baseline 5/5. Ceiling, no advantage;
  the kit uses about 4.4× the total tokens per accepted task.
- `ks-secure` is retained as a narrow candidate for high-risk security review; only
  `release-security` shows a gain.

## Not verified

- CI on Node 22 and 24.
- Competitor packs for the cost gate.
- A held-out fixture where the baseline fails and the kit changes the result.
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
6. `docs/verification/security-evidence.md` — the first measured security fixture.

## Next task

1. Find or build a held-out fixture where the baseline fails and the kit changes the
   result; the current held-out fixture is a ceiling.
2. Run competitor packs on `release-security` for the cost gate.
3. Keep `ks-secure` narrow: load it only when the change touches auth, input,
   secrets, data, infra, CI, or agent configuration.
4. Do not ship a skill that fails the +20 pp / CI gate or regresses the ceiling.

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
- Do not publish the private package or push without explicit approval.
- Do not cite historical quality numbers as rebuild claims.
- Do not reintroduce a graph client without a measured gain.
- Do not reintroduce a skill without a fixture where pure DeepSeek fails.
