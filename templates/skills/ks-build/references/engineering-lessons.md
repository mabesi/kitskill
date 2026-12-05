# Engineering lessons (transferable)

Generic rules distilled from shipped projects. Apply judgement; the specific lessons
for this repository live in `docs/lessons/<project>_lessons_learned.md`.

## Verification

- Prove the artifact the user runs, not the test double. Typecheck, unit tests, and
  lint do not prove install, startup, or the real flow.
- Environment is part of the contract: versions, configuration, permissions, data,
  and external services can differ from the repository.
- Reproduce before fixing. Keep the failing output that proves the failure.
- One evidence item per acceptance criterion; mark what was not run `UNVERIFIED`.

## Product states

- Model states explicitly: loading, empty, error, denied, offline, partial.
- Persist semantics, not presentation; do not key domain logic on translated text,
  color, or screen position.
- Derive state from one source of truth; do not duplicate the calculation.
- Invalidate derived state after import, restore, delete, or rename.
- Disable impossible actions, show errors inline, and keep user input.

## Data

- Money in minor units; no floating-point arithmetic for currency.
- Calendar dates as `YYYY-MM-DD`; instants as ISO 8601 with offset; never parse a
  locale implicitly.
- Serialize read-modify-write; concurrent writes lose data silently.
- Idempotency, ordering, retry, and discard travel together; a retry without a
  deterministic id trades one bug for another.
- A migration is a destructive operation: back it up, make it reversible, fail
  closed on unknown values.

## Errors

- Never swallow an error; keep the cause and report the next step.
- Fail closed on invalid state rather than degrading silently.
- Distinguish retryable failures from terminal ones.
- No debug information, placeholders, or development copy in user-facing surfaces.

## Contracts and configuration

- Public contracts have consumers: check for a freeze, deprecation, or approval
  requirement before changing one.
- Generated build artifacts and platform configuration are part of the contract;
  changing source configuration is not enough until the artifact is rebuilt.
- One source of truth per configuration value; versions, ids, and flags must not
  diverge between file, build, and runtime.

## Scope and specification

- "Same as the other app" is not a specification; confirm observable behavior.
- Defaults, naming, ranges, padding, and what must not change need an explicit
  answer.
- Smallest diff; no unrelated refactors, formatting sweeps, or dependency upgrades.
- Do not change behavior nobody asked to change.

## Communication

- Separate verified from assumed; an assumption is debt.
- Surface a conflict instead of reconciling silently.
- Ask with options and a recommendation when the decision is ambiguous.
- State risk, trade-off, and blocked items before they become surprises.

## Trail

- A failing test that reproduces, a command that verifies, a document that explains.
- Small commits, one concern each; documentation updated in the same change.
- After a bug, incident, or release, append the lesson: symptom, cause, rule,
  evidence.
