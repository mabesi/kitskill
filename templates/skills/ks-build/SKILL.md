---
name: ks-build
description: "Implement or debug application code with behavior-first tests and the smallest correct diff. Use when code is the main surface; skip when an API contract, migration, UI direction, security review, or docs skill owns the task."
license: MIT
---

# ks-build

Implement the agreed change without widening its scope.

## When to use

- Planned or Structural work with acceptance criteria.
- A bug fix; prove the root cause first when it is not already established.
- A refactor that must preserve behavior.

Skip for unclear requirements (use `ks-plan`). If the cause is unknown, reproduce
and prove it before editing; see Debugging.

## Before editing

1. Read the target code, its callers, its tests, and the relevant contracts.
2. Confirm the acceptance criteria and the mode.
3. Find the closest existing pattern and reuse it instead of inventing a new one.
4. If the change alters a public contract, state the impact before editing.
5. Read `docs/lessons/<project>_lessons_learned.md` when the change is non-trivial;
   project history outranks generic advice.

## Procedure

1. Write a failing test for the next behavior. Run it and confirm it fails for the
   intended reason.
2. Make the smallest change that passes.
3. Run only the tests related to the touched files.
4. Refactor only what the change touched; keep behavior fixed.
5. Repeat for each acceptance criterion.
6. Full suite at close for Planned/Structural; for Direct, focused tests plus
   affected callers.

## Test rules

- Test behavior and contracts, never private internals.
- A mock must match the real dependency's signature and failure modes.
- Do not assert on details a refactor may change.
- Every bug fix gets a regression test.
- Keep tests independent and fast.

## Change rules

- No unrelated refactors, formatting sweeps, or dependency upgrades.
- No premature abstraction for a single use.
- No duplicated utility when the project already has one.
- Preserve existing error handling and logging conventions.
- Keep the diff reviewable: one concern per change.
- Prove the artifact the user runs, not only tests and typecheck.
- Model states (loading, empty, error, denied), not booleans.
- Never swallow an error; fail closed on invalid state.

Deeper transferable rules: `references/engineering-lessons.md`.

## Output

- What changed and why.
- Tests added or updated, with the command run.
- Anything left `UNVERIFIED`.
- When the fix taught something, append the lesson to
  `docs/lessons/<project>_lessons_learned.md`: symptom, cause, rule, evidence.

## Exit criteria

- Acceptance criteria are covered by tests or evidence.
- Focused tests pass; the full suite passes or the failure is explained.
- No unrelated files changed.
- Public contract changes are documented.

## Anti-patterns

- Writing code before a failing test.
- Mocking away the behavior under test.
- Fixing a symptom instead of the proven cause.
- Hiding a failure by skipping or weakening a test.

## Debugging

Use this when the cause is unknown.

1. Reproduce with the exact command, input, environment, and observed result. If
   you cannot reproduce, say so and gather more evidence.
2. Preserve the failing output; do not truncate the part that proves the failure.
3. List hypotheses and rank them by evidence, not by convenience.
4. Investigate one at a time; add temporary instrumentation and remove it.
5. Prove the root cause: show why this input produces this result. Correlation is
   not causation.
6. Fix the cause, not the symptom.
7. Add a regression test that fails without the fix.
8. Rerun the reproducer, the focused tests, and the related suite.

No shotgun debugging; no disabling, skipping, or loosening a test; no speculative
dependency upgrades. If the evidence points outside the code (data, config,
environment), verify there. If two causes remain possible, report that instead of
guessing.
