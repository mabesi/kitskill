# Contributing to kitskill

The project is in a clean rebuild. The M1 core exists; skills wait for measured
evidence. The most useful contribution right now is a fixture where pure DeepSeek
fails, followed by a spec-backed implementation change.

## Read first

- `AGENTS.md` — rebuild contract.
- `specs/kitskill.md` — product specification.
- `specs/references/` — evidence, design, lessons, hypotheses.

`specs/` is local reference material under the current repository contract; it is
not versioned or published.

## Workflow

1. Read the spec and the relevant reference before proposing a change.
2. Add or update a fixture before claiming a quality improvement.
3. Record the model pin, repetitions, checks and result.
4. A skill without a measured advantage over pure DeepSeek does not ship.
5. Do not publish, tag, or push without explicit maintainer approval at the time.
6. Keep versioned artifacts in English.

## Commit messages

Conventional Commits:

```text
<type>: <description>
```

Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`.

## Reporting problems

Use GitHub Issues. For security, use the private channel in `SECURITY.md`.
