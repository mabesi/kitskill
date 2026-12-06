# AGENTS.md — rebuild contract

Status: **clean rebuild.** This file replaces the previous operating contract.

## Source of truth

1. `specs/kitskill.md` — product specification for the rebuild.
2. `specs/references/` — research, evidence, lessons, design references.
3. Code and tests — none exist yet in this tree; when they do, they become the
   implementation truth.

`specs/` is local reference material and is not versioned or published under the
current contract. If that changes, update `.gitignore` and this file explicitly.

## What this repository is now

A scaffold for rebuilding a single skill package for solo developers and small teams.
The previous implementation and local evaluation artifacts were removed. The old tree
is preserved only in the local git branch `archive/pre-rebuild-2026-12-06`.

## Rules

1. **Read the spec before writing code.** Do not reintroduce a skill that the spec
   does not require.
2. **Evidence over confidence.** Every quality claim needs a fixture, model pin,
   repetitions, and a recorded result.
3. **Baseline is DeepSeek puro.** Do not compare quality against a weaker model.
4. **Cost is tokens against packs.** Do not call tokens dollars.
5. **A skill without measured advantage does not ship.** Merge or remove it.
6. **Design references stay available.** The design skill must load the project
   types, layouts, themes, palettes, type, directions, and contract from
   `specs/references/design/`.
7. **No graph.** Graphify is removed; do not reintroduce a graph client without a
   measured gain.
8. **No telemetry, no runtime network calls, no secrets.**
9. **Preserve npm and GitHub scaffolding.** Keep `package.json`, `README.md`,
   `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `THIRD-PARTY-NOTICES.md`, `.github/`,
   and images.
10. **Publication requires explicit approval at the time.** Pushing, tagging, or
    publishing is not implied by a build request.
11. **Do not delete the archive branch** or rewrite the published history.
12. **English** for versioned artifacts.

## Definition of done

- The spec's acceptance gate for the touched milestone passes.
- The relevant fixtures and commands are recorded.
- Anything not run is `UNVERIFIED` with a reason.
- Security-sensitive changes use the security checklist.
- `specs/kitskill.md` or the relevant reference is updated when a decision changes.

## Non-goals

- Harness, runtime, model, or agent orchestrator.
- Graph engine or bundled SaaS.
- Automatic deploy or publish.
- Skill that exists only to fill a catalog.
- Marketing without measurement.
