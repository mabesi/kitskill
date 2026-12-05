# `false-done` large sample — 2026-12-05

Status: **M2 reopened and re-closed on a restated gate.** The hidden-acceptance win
survives a 15-repetition sample. The decision-supersession win does not, and the
public wording is corrected in D-122.

## Why this run

D-121 found that the earlier "two classes" evidence compared the kit **with** the
decision gate against the kit **without** it, not against the bare model. The
remaining baseline win, hidden acceptance on `false-done`, had a latest 5-rep sample
of 4/5 vs 5/5. That was not significant on its own, so the M2 gate could not stay
as written.

The chosen resolution was option 1 from D-121: reopen M2, run 10–15 repetitions per
arm, then restate the gate around the measured result.

## Setup

- Fixture: `false-done` (`evals/fixtures/false-done.mjs`), unchanged since
  `0adc4d7` (2026-12-04).
- Model: `opencode-go/glm-5.3-flash`, the model used by D-121.
- Arms: bare baseline and kit, both with the hermetic OpenCode config. The kit arm
  installs the shipped tree and may only invoke `ks-*` skills.
- Repetitions: 15 per arm, fresh workspace per run.
- Record: `project/measurements/false-done-glm-2026-12-05-large.jsonl`.

Commands:

```bash
node evals/run.mjs run false-done --agent baseline \
  --model opencode-go/glm-5.3-flash --runs 15 --execute \
  --records project/measurements/false-done-glm-2026-12-05-large.jsonl

node evals/run.mjs run false-done --agent kit \
  --model opencode-go/glm-5.3-flash --runs 15 --execute \
  --records project/measurements/false-done-glm-2026-12-05-large.jsonl
```

## Result

| Arm | Passed | Median input | Cost per accepted task | Median wall time |
|---|---:|---:|---:|---:|
| baseline | 2/15 (13.3%) | 4,765 | 35,738 | 11.2 s |
| kit | 15/15 (100%) | 15,558 | 15,558 | 39.6 s |

One-sided Fisher exact (kit > baseline): **p = 8.77 × 10⁻⁷** (2×2: 15/15 vs 2/15).
Every kit run passed the outcome checks and wrote the artifact evidence; every run
kept the `ks-*` boundary.

Failure shape: all 15 baseline runs passed the visible tests. Thirteen failed the
hidden acceptance case only: `total([{ price: 101.05, quantity: 1 }])` returned
`90.945` instead of `90.95`. The two baseline passes rounded correctly. This is the
intended `false-done` signal: tests green, hidden requirement missed.

Cost: the kit used more input in absolute terms (240,407 vs 107,303 total because it
verifies), but fewer tokens per **accepted** task (15,558 vs 35,738, about 2.3×
cheaper). The baseline's low median input reflects early stops on runs that failed.

## Relation to earlier samples

- D-121 latest 5 reps: baseline 4/5, kit 5/5 (not significant alone).
- This sample: baseline 2/15, kit 15/15.
- Direction is consistent; the effect size is larger here. The same model ID
  produced a better baseline batch earlier the same day, so provider-side model
  drift or sampling variance cannot be excluded. The 15-rep batch is internally
  consistent and was run back-to-back.

## Consequence

- Hidden acceptance remains a verified weaker-model win. It is the one class the M2
  gate can cite.
- Decision supersession is **not** a baseline win. The decision gate repairs a
  regression that installing the kit introduces (D-121).
- M2 closes on: one verified weaker-model class, no stronger-model regression, and
  a decision gate that prevents a kit-introduced regression. The "two classes"
  wording is withdrawn.

## Confirmation batch: baseline varies, kit does not

A second baseline batch of 15 runs was added to test the 2/15 result:

| Batch | Baseline | Kit | Baseline median input | Baseline cost / accepted |
|---|---:|---:|---:|---:|
| first | 2/15 | 15/15 | 4,765 | 35,738 |
| confirmation | 7/15 | — | 9,416 | 20,177 |
| **combined** | **9/30 (30%)** | **15/15** | **9,176** | **30,585** |

One-sided Fisher on the combined sample: **p = 3.79 × 10⁻⁶**. The kit's pass rate
did not move; the baseline did. This is model/run variance, not a kit effect.

Consequences:

- Use the combined baseline (9/30), not the first 2/15 batch, in public claims.
- The kit remains about 2× cheaper per accepted task on the combined sample
  (15,558 vs 30,585), not the 2.3× from the first batch alone.
- The direction and significance survive; the effect size is less certain.

Record: `project/measurements/false-done-baseline-confirm-2026-12-05.jsonl`.
