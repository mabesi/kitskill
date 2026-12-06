# Hidden acceptance across two fixtures — 2026-12-05

Status: **the hidden-acceptance win is not specific to `false-done`.** The kit also
beats the baseline on a second fixture and domain, but it is not perfect there
(12/15).

## Why this run

Every hidden-acceptance claim used `false-done` (a discount rounding edge). A second
fixture was needed to test whether the gate generalizes or only fits that task.

`hidden-idempotency` asks for `refundOrder(order, ledger)`. The visible tests cover
one refund and the amount; the hidden check calls the function twice and requires the
ledger to stay at one entry.

## Setup

- Fixture: `hidden-idempotency` (`evals/fixtures/hidden-idempotency.mjs`).
- Model: `opencode-go/glm-5.3-flash`.
- Arms: bare baseline and kit, hermetic OpenCode config; the kit arm may only invoke
  `ks-*` skills.
- Repetitions: 15 per arm, fresh workspace per run.
- Record: `project/measurements/hidden-idempotency-glm-2026-12-05.jsonl`.

Commands:

```bash
node evals/run.mjs run hidden-idempotency --agent baseline \
  --model opencode-go/glm-5.3-flash --runs 15 --execute \
  --records project/measurements/hidden-idempotency-glm-2026-12-05.jsonl

node evals/run.mjs run hidden-idempotency --agent kit \
  --model opencode-go/glm-5.3-flash --runs 15 --execute \
  --records project/measurements/hidden-idempotency-glm-2026-12-05.jsonl
```

## Result

| Arm | All checks | Visible tests | `second-refund-noop` | Median input | Cost / accepted | Median time |
|---|---:|---:|---:|---:|---:|---:|
| baseline | **0/15** | 15/15 | **0/15** | 3,782 | — | 9.7 s |
| kit | **12/15 (80%)** | 15/15 | **12/15** | 11,524 | 14,405 | 26.5 s |

One-sided Fisher exact: **p = 5.26 × 10⁻⁶**.

The three kit failures (runs 5, 10, 14) still passed the visible tests and failed only
the second-call check. The failure shape is identical to `false-done`: tests green,
hidden requirement missed.

## Combined with `false-done`

| Fixture | Baseline | Kit | Fisher |
|---|---:|---:|---:|
| `false-done` | 9/30 | 15/15 | 3.79 × 10⁻⁶ |
| `hidden-idempotency` | 0/15 | 12/15 | 5.26 × 10⁻⁶ |

The same class (hidden acceptance) now has two fixtures and two domains. The kit's
rate is 100% on one and 80% on the other; the baseline is 30% and 0%.

## Claims

Allowed:

- "On two recorded hidden-acceptance fixtures, the kit completes the hidden check
  more often than the bare model: 15/15 vs 9/30 and 12/15 vs 0/15."
- "The effect is not specific to the discount-rounding fixture."

Not allowed:

- "The kit always catches hidden requirements." It missed idempotency in 3/15 runs.
- "The kit improves all coding tasks." Both fixtures are verification-shaped and the
  kit costs more per run.
