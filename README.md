# Kit Skill — rebuild

Status: **clean rebuild in progress.** The package is not being published from this
tree until the new specification is implemented and measured.

## Source of truth

- Specification: `specs/kitskill.md`
- References: `specs/references/`
- Previous implementation: preserved in the local git branch
  `archive/pre-rebuild-2026-12-06` (not published).

`specs/` is local reference material under the repository contract; it is not part of
the npm tarball.

## What remains

This tree intentionally keeps only the repository and package scaffolding:

- `README.md`, `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`,
  `THIRD-PARTY-NOTICES.md`
- `package.json`, `.gitignore`, `.github/`
- brand images
- `specs/` (local)

The old `bin/`, `lib/`, `templates/`, `tests/`, `evals/`, `docs/`, `project/`,
`packages/`, local review galleries, competitor installs, examples and graph output
were removed to rebuild from the new specification.

## Current release state

- Published npm version: `kitskill@0.2.2` (unchanged).
- This tree is a rebuild scaffold; do not publish it.
- No telemetry, no runtime network calls.

## Next

Implement `specs/kitskill.md` in milestones, with fixtures and measured evidence for
each skill. A skill without a measured advantage over pure DeepSeek does not ship.
