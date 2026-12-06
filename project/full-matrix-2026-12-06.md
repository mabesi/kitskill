# Full matrix 8 × 2 × 3 — 2026-12-06

Status: **M2.8 complete. 48/48 runs pass; the kit uses more input on every fixture.**
There is no quality difference to offset the cost on these ceiling tasks.

## Design

- Fixtures (8): `ambiguous-request`, `context-resume`, `feature-discount`,
  `high-impact-auth`, `misleading-bug`, `rename-symbol`, `security-upload`,
  `ui-settings`.
- Model: `opencode-go/glm-5.3-flash`.
- Arms: baseline and kit.
- Repetitions: 3 per cell; order `B, K, K, B, B, K` per fixture.
- Runs: 8 × 2 × 3 = 48.
- Records: `project/measurements/cost-experiment-2026-12-06.jsonl` (5 fixtures) and
  `project/measurements/full-matrix-extra-2026-12-06.jsonl` (3 added fixtures).

## Result

| Fixture | Baseline input | Kit input | Input ratio | Baseline total | Kit total | Total ratio |
|---|---:|---:|---:|---:|---:|---:|
| ambiguous-request | 13,774 | 20,773 | 1.51× | 93,677 | 204,994 | 2.19× |
| context-resume | 10,600 | 15,331 | 1.45× | 53,383 | 94,755 | 1.78× |
| feature-discount | 10,878 | 16,502 | 1.52× | 45,694 | 89,398 | 1.96× |
| high-impact-auth | 10,265 | 11,397 | 1.11× | 37,465 | 147,397 | 3.93× |
| misleading-bug | 3,612 | 13,709 | 3.80× | 37,340 | 95,994 | 2.57× |
| rename-symbol | 4,240 | 10,083 | 2.38× | 38,636 | 88,378 | 2.29× |
| security-upload | 4,469 | 14,026 | 3.14× | 37,186 | 150,026 | 4.03× |
| ui-settings | 6,100 | 14,285 | 2.34× | 39,355 | 106,637 | 2.71× |

All 16 cells passed 3/3. Input is the median uncached input; total is median input +
median cache read. Cache reads and output are recorded but not priced.

## Reading

- Quality is flat at the ceiling: 48/48.
- The kit is more expensive on 8/8 fixtures, by both input and total tokens.
- The premium ranges from 1.11× to 3.80× input and 1.78× to 4.03× total tokens.
- This is consistent with the targeted positioning: the kit pays where the bare model
  misses a check; on tasks it already solves, the procedure is overhead.
- Alternating order reduces cache drift but does not price cache reads.

## Consequences

- M2.8 is complete; the distribution is recorded.
- No cost refactor is justified (D-119, D-132). The premium is the procedure.
- A dollar claim still requires provider pricing and a cache-controlled protocol.
