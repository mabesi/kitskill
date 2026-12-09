<sub><a href="./index.md">Documentation portal</a> / Contributing</sub>

# Contributing

The project is a clean rebuild. The most useful contribution is a fixture where pure
DeepSeek fails, followed by a spec-backed implementation change.

## Read first

- [`AGENTS.md`](../AGENTS.md) — rebuild contract.
- [`specs/kitskill.md`](../specs/kitskill.md) — product specification (local).
- [`specs/references/`](../specs/references/) — evidence, design, lessons, hypotheses
  (local).

`specs/` is local reference material under the current contract; it is not versioned or
published.

## Workflow

1. Read the spec and the relevant reference before proposing a change.
2. Add or update a fixture before claiming a quality improvement.
3. Record the model pin, repetitions, checks, and result.
4. A skill without a measured advantage over pure DeepSeek does not ship; merge or
   remove it.
5. Do not publish, tag, or push without explicit maintainer approval at the time.
6. Keep versioned artifacts in English.

## Local checks

```bash
npm test
npm run test:coverage
npm pack --dry-run
node bin/kitskill.mjs init --target "$(mktemp -d)" --runtime opencode
node templates/scripts/security-audit.mjs .
```

Node 22 and 24 are the CI matrix. Node 26 is the local runtime.

## Documentation

- Product docs live in `docs/`, with the portal at `docs/index.md`.
- Every page states what is implemented, planned, or unverified.
- No numeric performance claim appears without a recorded run.
- Verification records live in `docs/verification/` and are linked from the portal.
- Keep the README logo, banner, and navigation links intact.

## Design changes

- Do not add a visual system without a category profile and pool entry.
- Keep `cues` and `not_for` semantically honest.
- Run `node templates/scripts/design-sample.mjs --coverage`.
- A design case is approved by human review, not by the model’s own opinion.
- Do not reintroduce the italic/colored headline word tic.

## Commit messages

Conventional Commits:

```text
<type>: <description>
```

Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`.

## Reporting problems

Use GitHub Issues. For security, use the private channel in
[`SECURITY.md`](../SECURITY.md).
---

<p align="center">
  <a href="./roadmap.md">← Roadmap</a> · <a href="./index.md">Documentation portal</a> · <a href="./faq.md">FAQ →</a>
</p>
