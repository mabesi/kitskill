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

## Screening round 2 — money/dates, states, trail

Same arms and model, 1 run per cell:

| Fixture | baseline | kit | kit-noref |
|---|---|---|---|
| `lesson-money-date` | pass | pass | pass |
| `lesson-states` | pass | pass | pass |
| `lesson-trail` (first run) | fail | fail | pass |

Money/date and states are also at ceiling: the model implements cents, ISO dates,
leap rollover, and UI states without the kit. The single `lesson-trail` pass in the
no-reference arm was variance: the rule lives in `ks-build`, which does not load on
a Direct bug fix.

## Lesson that lands: regression test

`every bug fix gets a regression test` was promoted from `ks-build` to the
always-visible install block. Re-run with 3 repetitions per arm:

| Arm | Pass |
|---|---:|
| baseline | **0/3** |
| kit | **3/3** |
| kit-noref | **3/3** |

The bare model fixes the behavior but does not add a regression test in any run. The
kit does, and the reference is irrelevant: the no-reference arm matches the full
kit. This is the first lesson in the screening that changes behaviour at the moment
it targets.

Cost: kit ~14.3k input against baseline ~10.5k for the same fix, for three
regression tests the baseline did not write.

Replication and control:

- `lesson-trail-2` (off-by-one in a slice): baseline **0/3**, kit **3/3**.
- `lesson-trail-control` (copyright year, not a bug): kit **3/3**, with no test file
  changed in any run.

Across two bug shapes the rule gives 6/6 against 0/6; it does not over-fire on a
non-bug edit.

## Method conclusion

- A lesson that must apply on Direct work has to be in the always-visible block or
  the router. A lazy skill is the wrong carrier: it does not load.
- The reference is not the mechanism that changes behaviour; it is depth for later
  reading. This matches D-116: keep it, do not rely on it for enforcement.
- Ceiling fixtures (artifact, fail-closed, scope, money/date, states, idempotency)
  should be dropped from confirmation; they measured model competence, not the kit.

## Decisions

- The reference stays in the package as advisory depth (D-116). There is no evidence
  to mandate reading it.
- `every bug fix gets a regression test` moves to the always-visible block; it is the
  only lesson in this screen with a measured behaviour change (D-117).

## Limits

- Screening is one run per cell; only the trail rule was confirmed with three.
- One model and seven fixtures, all small.
- The block pointer was added mid-experiment; earlier runs lacked it.
- Tool events are parsed from the runtime output; a reference read through a shell
  command would still be captured only for common read tools.
