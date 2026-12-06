# Release checklist

Status: draft. **No publication without explicit maintainer approval at the time.**

## Preconditions

- M1 foundation gate met: install, doctor, update, uninstall, OpenCode discovery.
- M2 reliability gate met: skills, permissions, bounded UI, evaluation harness.
- Full matrix with three repetitions per fixture recorded, or the limitation is
  documented and accepted.
- No README, npm, or release-note claim lacks a recorded run.
- CI green on the release commit.
- Working tree clean; no local reference material staged.

## Package identity

- Revalidate only for a new scope or a rename. The name belongs to this project:
  `0.1.0` published 2026-12-02, `0.1.1` via OIDC the same day, `0.2.0` and the
  docs-only `0.2.1` via OIDC on 2026-12-05; `0.2.2` is the evidence/docs update
  published the same day.
- Confirm the scope or owner and account access.
- Confirm the repository will be public: README doc links use absolute GitHub
  URLs and break while the repository is private.
- Remove `"private": true` only for the release commit.
- Set the Semantic Versioning number; update `CHANGELOG.md`.
- Confirm the `files` allowlist still covers `bin/`, `lib/`, `templates/`,
  `README.md`, `LICENSE`, and `THIRD-PARTY-NOTICES.md`.

## Contents

- `npm pack --dry-run` lists no `docs/`, `project/`, `tests/`, `evals/`, `specs/`,
  `examples/`, or `graphify-out/`.
- `LICENSE` and `THIRD-PARTY-NOTICES.md` are present.
- Install the packed tarball in a temporary directory and run:
  - `kitskill --version`;
  - `kitskill --help`;
  - `kitskill init --dry-run`;
  - a real install, `doctor`, and `uninstall`.
- Confirm the tarball has no secrets, local paths, or development-only files.

## CI

- `npm test` passes on the release commit.
- `npm run tokens` reports the expected footprint.
- `npm pack --dry-run` passes.
- The tarball check test passes.
- No workflow file or secret is added without the required approval.

## Repository

- Repository is public since 2026-12-02. Visibility changes, GitHub releases, and
  `git push` each require explicit approval for that action.
- Topics, description, and default branch are correct.
- Release notes summarize behavior and link to the recorded evaluation, without
  unmeasured percentages.

## npm publication

- Account/organization access confirmed.
- Two-factor authentication enabled.
- Trusted publishing or a scoped token configured; no token in the repository.
- `npm publish` run only after explicit approval.
- Provenance enabled where supported.
- Post-publish: install from the registry in a clean directory and repeat the
  smoke checks.

### Subpackages (`packages/*`)

Each package under `packages/` is released independently from the same
repository. Per package:

- Name revalidated against the registry immediately before release.
- Remove `"private": true` from `packages/<name>/package.json` in the release
  commit.
- Tag is `<name>-v<version>`; the root `v*` workflow does not match it.
- `npm pack --dry-run` inside `packages/<name>/` lists exactly `LICENSE`,
  `README.md`, and `package.json`; the workflow enforces this.
- Trusted publisher for the package points at `mabesi/kitskill` and
  `.github/workflows/publish-<name>.yml`.
- Expect the first publish to be manual: trusted publishing is configured on the
  package settings page, which assumes the package exists. This mirrors the
  recorded path for `kitskill` (0.1.0 manual, 0.1.1 via OIDC).
- After the first publish, set the deprecation notice that points at `kitskill`.
- Record the published version, date, tarball hash, and smoke-check result.

Status:

- `skilltool` — released 0.1.0 on 2026-12-03, deprecated, trusted publisher
  configured. See `project/skilltool-release-2026-12-03.md`.
- `skillrunner` — released 0.1.0 on 2026-12-03, deprecated, trusted publisher
  configured. See `project/skillrunner-release-2026-12-03.md`.

## Post-release

- Record the published version, date, tarball hash, and smoke-check result.
- Update `CHANGELOG.md` and the token history.
- Open follow-up issues for deferred plugins and runtime probes.
