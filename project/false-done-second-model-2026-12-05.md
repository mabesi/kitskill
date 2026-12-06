# `false-done` on a second model — 2026-12-05

Status: **ceiling on `deepseek-v4.1-flash`.** The hidden-acceptance gain measured on
`glm-5.3-flash` does not replicate on this model; the kit costs more with no outcome
gain.

## Why this run

Every recent hidden-acceptance number came from `glm-5.3-flash`. A second model was
needed to test whether the effect is a kit effect or a model-specific effect.

## Setup

- Fixture: `false-done`.
- Model: `opencode-go/deepseek-v4.1-flash`.
- Arms: bare baseline and kit, hermetic profiles.
- Repetitions: 15 per arm.
- Record: `project/measurements/false-done-deepseek-2026-12-05.jsonl`.

## Result

| Arm | Passed | Median input | Cost / accepted | Median time |
|---|---:|---:|---:|---:|
| baseline | **15/15** | 7,036 | 7,036 | 14.7 s |
| kit | **15/15** | 22,041 | 22,041 | 58.5 s |

One-sided Fisher: p = 1.0. The kit uses about 3.1× the baseline input with no outcome
difference.

## Reading

- `false-done` is at ceiling for `deepseek-v4.1-flash`: the bare model already rounds
  the hidden case correctly.
- The earlier 9/30 → 15/15 result is a `glm-5.3-flash` result, not a universal kit
  effect. This is consistent with the product claim being model-tier-specific.
- It is also a cost-without-outcome case, like `mini-upload`. The kit is not a
  universal upgrade.

## Claims

Allowed:

- "On `deepseek-v4.1-flash`, `false-done` is at ceiling (15/15 both); the kit costs
  about 3.1× more."
- "The hidden-acceptance gain is specific to the weaker model tested
  (`glm-5.3-flash`)."

Not allowed:

- "The kit improves `false-done` across models."
- "DeepSeek is stronger" as a general statement; only this fixture was measured.
