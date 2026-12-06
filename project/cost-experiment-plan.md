# Cost experiment plan

Status: executed 2026-12-06. Results: `project/cost-experiment-2026-12-06.md`.

## Question

When prompt-cache state is controlled, does agent-kit change **cost per accepted
task**? The raw input totals from matrix 5 are cache-dominated and cannot answer
this.

## What is already known

- Matrix 5: 16/16 pass, zero timeouts.
- Sessions show **zero skill-tool loads**, comparable read/tool counts, and large
  differences in the split between uncached input and cache read.
- The package footprint is small (router 882 + skill metadata 353 estimated
  tokens). The observed gap is not explained by bundled instructions alone.

## Design

- Fixtures: `feature-discount`, `high-impact-auth`, `context-resume`,
  `misleading-bug`, `security-upload`.
- Arms: baseline and kit.
- Repetitions: 3 per cell → 5 × 2 × 3 = 30 runs.
- Model, runtime, reasoning setting, and fixture seed held constant.
- **Alternate order** (`B, K, K, B, B, K, ...`) instead of running all baseline
  then all kit, to reduce cache drift between blocks.
- Optional warm-up run per arm with a neutral prompt, discarded from results.
- Record: uncached input, cache read, cache write, output, tool calls, duration,
  checks, pass, and provider cost when available.

## Commands

```bash
# one cell, separate records
node evals/run.mjs run feature-discount --agent baseline \
  --records project/measurements/cost-experiment.jsonl \
  --model provider/model --runs 3 --execute

# report and compare
node evals/run.mjs report --records project/measurements/cost-experiment.jsonl
node scripts/compare-evals.mjs \
  project/measurements/eval-runs-matrix-5.jsonl \
  project/measurements/cost-experiment.jsonl
```

## Metrics

- **Uncached input per accepted task** — the primary cost signal.
- Cache read/write per accepted task.
- Output tokens per accepted task.
- Tool calls and wall time.
- First-pass acceptance.
- Provider-reported cost, if the runtime exposes it.

## Decision rule

- No claim from one run.
- Report median and spread across three runs.
- A savings claim requires a consistent direction in uncached input or cost per
  accepted task, plus no quality regression.
- A cost regression claim requires the same evidence in the opposite direction.
- If the result is mixed, say so and keep the quality-first positioning.

## Risks

- Provider cache behavior is opaque; warm-up may not persist.
- Model latency and output vary across runs.
- Alternating order reduces, but does not eliminate, cache drift.
- Deterministic checks do not measure architecture or taste.

## Policy

No public number until this experiment is recorded and reviewed.
