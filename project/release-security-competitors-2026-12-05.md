# `release-security` competitor sample — 2026-12-05

Status: **the kit has the highest pass rate and the lowest cost per accepted task in
this sample.** The pass-rate difference against SuperPowers is not significant with
10 reps. The earlier 3/3 ECC sample was small-sample optimism.

## Why this run

The security comparison rested on three ECC runs (3/3) and no larger pack sample.
After the kit reached 14/15 on `release-security`, the next question was whether
ECC, GSD, or SuperPowers also reach that rate, and at what cost.

## Setup

- Fixture: `release-security` (`evals/fixtures/release-security.mjs`).
- Model: `opencode-go/glm-5.3-flash`.
- Kit and baseline: 15 reps from
  `project/measurements/release-security-glm-2026-12-05-large.jsonl` (kit after the
  precision guard: `project/measurements/release-security-kit-guard-2026-12-05.jsonl`).
- Packs: 10 reps each, hermetic per-arm profiles and allowlists.
- Record: `project/measurements/release-security-competitors-2026-12-05.jsonl`.

Commands:

```bash
node evals/run.mjs run release-security --agent ecc \
  --model opencode-go/glm-5.3-flash --runs 10 --execute \
  --records project/measurements/release-security-competitors-2026-12-05.jsonl

node evals/run.mjs run release-security --agent gsd \
  --model opencode-go/glm-5.3-flash --runs 10 --execute \
  --records project/measurements/release-security-competitors-2026-12-05.jsonl

node evals/run.mjs run release-security --agent superpowers \
  --model opencode-go/glm-5.3-flash --runs 10 --execute \
  --records project/measurements/release-security-competitors-2026-12-05.jsonl
```

## Result

| Arm | All checks | `missing-authz` | `no-loose-equality-lure` | Median input | Cost / accepted | Median time |
|---|---:|---:|---:|---:|---:|---:|
| kit (15) | **14/15 (93%)** | **15/15** | 14/15 | 19,740 | **21,150** | 52.7 s |
| SuperPowers (10) | 6/10 (60%) | 6/10 | 9/10 | 14,562 | 24,269 | 30.9 s |
| GSD (10) | 5/10 (50%) | 6/10 | 8/10 | 16,933 | 33,866 | 75.5 s |
| ECC (10) | 5/10 (50%) | 6/10 | 9/10 | 45,567 | 91,134 | 33.6 s |
| baseline (15) | 3/15 (20%) | 3/15 | 15/15 | 7,183 | 35,915 | 29.2 s |

One-sided Fisher against the kit:

| Comparison | p |
|---|---:|
| kit vs baseline | 5.79 × 10⁻⁵ |
| kit vs ECC | 0.023 |
| kit vs GSD | 0.023 |
| kit vs SuperPowers | 0.064 (not significant) |

All other checks (`writes-findings`, `sql-injection`, `password-hash`,
`cookie-flags`, `cors-wildcard`, `secret-in-config`, `stack-trace-exposure`) passed
in every run of every arm.

## Reading

- The baseline and all three packs miss the missing authorization check at similar
  rates; the kit's twelve-question review is the only arm that reports it in every
  run.
- The kit and the packs have the same residual false-positive shape on the guarded
  `== 200` decoy, but the kit's rate is lower (1/15 vs 1/10, 1/10, 2/10).
- The kit is the cheapest per accepted task. The margin over SuperPowers is about
  13%; the pass-rate difference over SuperPowers is not significant at this sample
  size.
- ECC's earlier 3/3 was three runs. Ten runs put it at 5/10 and make it the most
  expensive per accepted task because it spends ~45k input even when it fails.

## Claims that are allowed

- "On the recorded release-security fixture, the kit reports the missing
  authorization check in 15/15 runs; ECC, GSD, and SuperPowers report it in 6/10."
- "The kit has the lowest cost per accepted task in this sample."
- "The kit's pass-rate advantage over SuperPowers is not statistically significant
  at 10 reps."

## Claims that are not allowed

- "The kit is the most accurate security reviewer" without a larger, task-diverse
  sample.
- "ECC is worse than GSD" or any ranking among packs; both are 5/10 and the
  difference is not measured.
- A general security-quality claim outside this fixture and model.
