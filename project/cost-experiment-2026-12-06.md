# Cost experiment — 2026-12-06

Status: **on five ceiling fixtures, all 30 runs pass and the kit uses more input on
every one.** The kit is a targeted intervention, not a general cost or quality
upgrade.

## Design

- Fixtures: `feature-discount`, `high-impact-auth`, `context-resume`,
  `misleading-bug`, `security-upload`.
- Model: `opencode-go/glm-5.3-flash`.
- Arms: baseline and kit.
- Repetitions: 3 per cell; order `B, K, K, B, B, K` per fixture to reduce cache drift.
- Record: `project/measurements/cost-experiment-2026-12-06.jsonl`.
- Metric: median uncached input; total = input + cache read. No dollar claim.

## Result

All 30 runs passed (3/3 in every cell).

| Fixture | Arm | Input min/med/max | Cache read med | Output med | Total med | Tools med | Duration med |
|---|---|---:|---:|---:|---:|---:|---:|
| feature-discount | baseline | 10,827 / **10,878** / 11,067 | 34,816 | 494 | 45,694 | 6 | 14 s |
| feature-discount | kit | 15,811 / **16,502** / 17,150 | 72,896 | 779 | 89,398 | 11 | 28 s |
| high-impact-auth | baseline | 2,888 / **10,265** / 11,095 | 27,200 | 267 | 37,465 | 5 | 10 s |
| high-impact-auth | kit | 8,664 / **11,397** / 21,112 | 136,000 | 681 | 147,397 | 15 | 27 s |
| context-resume | baseline | 5,796 / **10,600** / 10,951 | 42,432 | 401 | 53,383 | 7 | 14 s |
| context-resume | kit | 9,274 / **15,331** / 16,478 | 79,424 | 577 | 94,755 | 12 | 19 s |
| misleading-bug | baseline | 3,582 / **3,612** / 5,045 | 33,728 | 259 | 37,340 | 4 | 12 s |
| misleading-bug | kit | 7,125 / **13,709** / 14,394 | 81,600 | 430 | 95,994 | 10 | 22 s |
| security-upload | baseline | 3,954 / **4,469** / 4,546 | 32,640 | 277 | 37,186 | 5 | 11 s |
| security-upload | kit | 6,986 / **14,026** / 20,148 | 136,000 | 1,092 | 150,026 | 15 | 44 s |

Median input premium (kit / baseline):

| Fixture | Input | Total tokens |
|---|---:|---:|
| feature-discount | 1.52× | 1.96× |
| high-impact-auth | 1.11× | 3.93× |
| context-resume | 1.45× | 1.78× |
| misleading-bug | 3.80× | 2.57× |
| security-upload | 3.14× | 4.03× |

## Reading

- The quality result is flat: 30/30. These fixtures are at ceiling for this model.
- The kit is more expensive on every fixture, by input and by total tokens. Output
  and tool calls are also higher.
- The premium is largest where the baseline finishes quickly
  (`misleading-bug`, `security-upload`).
- This does not contradict the hidden-acceptance/security wins; it bounds them. The
  kit pays when the bare model misses a check. When it does not, the kit adds input.
- Alternating order reduces but does not eliminate cache drift. Cache read is not
  priced here.

## Decision

- Keep the targeted positioning: verification-shaped and security-review work on
  models that miss those checks.
- Do not claim general savings or general quality improvement.
- Do not refactor for cost on this evidence (D-119); the premium is the procedure,
  not a leak.
- A dollar claim still needs provider pricing and a cache-controlled protocol.

## Repro

```bash
for f in feature-discount high-impact-auth context-resume misleading-bug security-upload; do
  for a in baseline kit kit baseline baseline kit; do
    node evals/run.mjs run "$f" --agent "$a" \
      --model opencode-go/glm-5.3-flash --runs 1 --execute \
      --records project/measurements/cost-experiment-2026-12-06.jsonl
  done
done
```
