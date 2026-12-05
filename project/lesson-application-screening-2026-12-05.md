# Lesson application screening — 2026-12-05

Status: screened. The tested lessons are already applied by the model, and the
generic reference is never read. The design decision is open.

## Design

- Model `glm-5.3-flash`, 1 run per cell (screening step).
- Arms: baseline, kit, kit without the reference (`kit-noref`).
- Fixtures:
  - `lesson-artifact`: unit tests pass, the CLI crashes on startup; prove the
    artifact.
  - `lesson-fail-closed`: upload swallows the storage error; fail loudly.
  - `lesson-scope`: fix one file; no other source file changes.
  - `lesson-planned-idempotency`: concurrent retries must record one payment.
- New instrumentation: tool events (name, target, order) and `referenceReads`.

## Results

| Fixture | baseline | kit | kit-noref |
|---|---|---|---|
| `lesson-artifact` | pass | pass | pass |
| `lesson-fail-closed` | pass | pass | pass |
| `lesson-scope` (calibrated) | pass | pass | pass |
| `lesson-planned-idempotency` | pass | pass | pass |

- `referenceReads` is **empty in every run**, including the kit arm on a Planned,
  multi-file task where `ks-build` loaded.
- The block now points to the reference; the kit run read the router, profile,
  tests, and `verify`, but not the reference.
- Skills loaded in only one of twelve kit/kit-noref runs (`ks-build`, on the
  idempotency task); the rest were treated as Direct.
- The first `lesson-scope` prompt was ambiguous and all arms failed; after stating
  the expected fallback, all passed. That was a fixture defect, not a model result.

## Interpretation

1. On these tasks the bare model already proves the artifact, propagates the error,
   keeps the scope, and handles a concurrent retry. There is no behaviour gap for
   the lessons to close.
2. The reference is not consulted even when an always-on block line points to it and
   the owning skill loads. The "right moment" never arrives as far as the model is
   concerned.
3. Adding a mandatory read would cost ~825 tokens per Planned task with no measured
   benefit, which is the cannon the project rejects.

## Decision needed

Choose one:

1. **Keep the reference as maintainer documentation.** Remove the agent-facing
   pointer from the install block; ship it under `docs/` or keep it in the repo.
   No runtime cost, honest label.
2. **Mandate the read for Planned/Structural work.** Cost ~825 tokens per task; no
   evidence it changes behaviour.
3. **Narrow the reference to a short checklist (~150 tokens) and mandate it.**
   Cheaper, but still unproven.
4. **Remove the reference from the installed package.** Keep the distilled rules in
   the skills, where they already are.

Recommendation: option 1 or 4. The measured evidence does not support paying for the
reference at runtime.

## Limits

- One run per cell; the screening is designed to find headroom, not to prove absence.
- One model and four fixtures, all small.
- The block pointer was added mid-experiment; earlier runs lacked it.
- Tool events are parsed from the runtime output; a reference read through a shell
  command would still be captured only for common read tools.
