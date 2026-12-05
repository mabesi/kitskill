# Continuity and false-done: baseline re-check — 2026-12-05

Status: the decision-gate advantage is against the kit without the gate, not against
the bare model. The only remaining baseline win is `false-done`, and its latest
sample is not significant on its own.

## What was compared before

The 14/15 vs 1/14 result compared **kit with the gate** against **kit without the
gate**. The bare model was a third arm that had rarely been re-run at the same time.
It was read as "kit beats baseline on supersession". That reading is wrong.

## Latest per scenario (glm-5.3-flash, last 3 runs per cell)

| Scenario | baseline | kit | ECC | GSD | SuperPowers |
|---|---:|---:|---:|---:|---:|
| currency | 3/3 | 3/3 | 3/3 | 0/3 | 0/3 |
| API contract | 2/3 | 2/3 | — | — | — |
| account schema | 3/3 | 3/3 | — | — | — |
| **total** | **8/9** | **8/9** | 3/3 (currency) | 0/3 | 0/3 |

- The bare model supersedes recorded decisions at the same rate as the kit.
- Installing the kit **without** the gate degrades that rate (3/9 in the earlier
  batch); the gate restores parity. It prevents a regression caused by the kit.
- Against packs, the kit still wins: ECC matches quality at ~2.1× the kit's input;
  GSD and SuperPowers fail the class while costing as much or more than the kit.

## False-done with the corrected instrument

Latest 5 runs per arm: baseline 4/5, kit 5/5 (not significant alone).

Pooled across every corrected-instrument sample of the same fixture and model:
baseline **5/11**, kit **11/11** (Fisher one-sided ≈ 0.0007). The original 0/3 sample
was genuine on the acceptance check, but the effect is smaller than the headline.

## Consequence for the M2 gate

The gate says the kit improves a weaker model on **two** verification-shaped failure
classes. On this evidence:

- Decision supersession: **not** a baseline advantage. It is a regression the kit
  introduces and the gate repairs.
- Hidden acceptance (`false-done`): still an advantage, pooled, but the latest sample
  is 4/5 vs 5/5.

So the "two classes" claim is not supported as written. Either M2 is reopened, or the
gate and the roadmap are restated around one verified class plus a regression-repair
statement.

## Options

1. **Reopen M2** and run 10–15 repetitions of `false-done` per arm before closing on
   one class.
2. **Restate** the gate: one verified class (hidden acceptance) + "the decision gate
   prevents a regression introduced by installing the kit"; remove "two classes".
3. **Keep M2 closed** and correct only the roadmap wording, accepting the weaker
   evidence.
4. **Drop the claim** that the kit improves decisions; keep the tooling as a
   guardrail for kit users.

Recommendation: option 1 then 2. The public claim should not rest on a comparison
that was actually kit-with-gate vs kit-without-gate.

## Follow-up (2026-12-05): 15-rep hidden-acceptance sample

M2 was reopened and `false-done` was re-run 15 times per arm on the same model.
The first baseline batch passed **2/15**; the kit passed **15/15** (one-sided Fisher
p = 8.77 × 10⁻⁷). In that batch, median input was 4,765 vs 15,558, and cost per
accepted task was 35,738 vs 15,558. Thirteen baseline runs passed the visible tests
and failed only the hidden rounding case (`101.05 → 90.95`).

A second baseline batch of 15 runs produced 7/15, so the combined baseline is 9/30
(30%) against the kit's 15/15 (one-sided Fisher p = 3.79 × 10⁻⁶). Baseline varied
from 2/15 to 7/15 between same-day batches; the kit did not move. Use the combined
sample in public claims.

The larger sample confirms the hidden-acceptance class and does not change the
decision-supersession conclusion: the gate repairs a kit-introduced regression, it
is not a baseline advantage. M2 closes on one verified class plus that
regression-repair statement. Record: `project/false-done-large-sample-2026-12-05.md`.
