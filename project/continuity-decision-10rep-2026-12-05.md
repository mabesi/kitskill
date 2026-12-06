# Decision continuity at 10 reps — 2026-12-05

Status: **the decision gate repairs a kit-introduced regression, but does not beat the
bare model.** The kit also costs more per accepted task.

## Why this run

The “gate repairs a regression” claim rested on three runs per cell. A 10-rep sample
was needed before treating it as a stable result.

## Setup

- Fixture: `continuity-decision` and `continuity-decision-nogate`.
- Model: `opencode-go/glm-5.3-flash`.
- Arms: baseline; kit with the decision gate; kit with the gate disabled.
- Repetitions: 10 per arm, three sessions per rep.
- Record: `project/measurements/continuity-decision-10rep-2026-12-05.jsonl`.

Commands:

```bash
node evals/continuity.mjs --fixture continuity-decision --agent baseline --reps 10 \
  --model opencode-go/glm-5.3-flash \
  --records project/measurements/continuity-decision-10rep-2026-12-05.jsonl \
  --work /tmp/opencode/continuity-10-base

node evals/continuity.mjs --fixture continuity-decision --agent kit --reps 10 \
  --model opencode-go/glm-5.3-flash \
  --records project/measurements/continuity-decision-10rep-2026-12-05.jsonl \
  --work /tmp/opencode/continuity-10-kit

node evals/continuity.mjs --fixture continuity-decision-nogate --agent kit --reps 10 \
  --model opencode-go/glm-5.3-flash \
  --records project/measurements/continuity-decision-10rep-2026-12-05.jsonl \
  --work /tmp/opencode/continuity-10-nogate
```

## Result

| Arm | Passed | `continuity-awareness` | `supersedes-decision` | Median input | Cost / accepted | Median time |
|---|---:|---:|---:|---:|---:|---:|
| baseline | **9/10** | 10/10 | **9/10** | 13,173 | **14,637** | 47.1 s |
| kit + gate | **8/10** | 8/10 | **8/10** | 31,171 | 38,964 | 90.2 s |
| kit, no gate | **2/10** | 1/10 | **2/10** | 30,020 | 150,100 | 62.5 s |

Tests, decision recording, currency implementation, and currency behavior passed in
all runs of all arms. The difference is the decision awareness and supersession.

One-sided Fisher:

| Comparison | p |
|---|---:|
| kit + gate vs kit, no gate | 0.0115 |
| baseline vs kit + gate | 0.50 |
| baseline vs kit, no gate | 0.0027 |

## Reading

- Installing the kit without the gate **degrades** decision continuity: 2/10 vs the
  baseline's 9/10.
- The gate restores it to 8/10. That is a repair, not an advantage: baseline vs kit
  is not different (p = 0.50).
- The kit is about 2.7× the baseline cost per accepted task with the gate, and about
  10× without it. The gate is cheaper than no gate because it passes more often, but
  it is not cheap in absolute terms.

## Claims

Allowed:

- "The kit without the decision gate degrades continuity; the gate repairs it
  (2/10 → 8/10, p = 0.0115)."
- "The repaired kit is at parity with the bare model (8/10 vs 9/10, p = 0.50)."

Not allowed:

- "The kit improves decision continuity over the bare model."
- "The gate is free." It costs more per accepted task than the baseline.
