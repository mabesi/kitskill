# Token accounting — 2026-12-05

Status: **the public "cost per accepted task" is uncached input tokens per accepted
task.** It excludes output and cache reads. Adding cache reads can reverse the pack
ordering. No dollar claim is made.

## Why this record

The evaluation records include uncached input, cache read, and output. The published
tables use only uncached input divided by pass rate. That is a useful, reproducible
signal, but calling it "cost" invites a stronger reading than the data supports.

## Aggregation

Medians over the recorded runs; total = median input + median cache read. Cache-read
pricing is provider-specific and is not recorded.

| Fixture / model / arm | Pass | Input | Cache read | Output | Total | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|---:|---:|---:|
| false-done / glm / baseline | 9/30 | 9,176 | 34,816 | 269 | 43,992 | 30,587 | 146,640 |
| false-done / glm / kit | 15/15 | 15,558 | 104,448 | 901 | 120,006 | 15,558 | 120,006 |
| false-done / glm / kit-noref | 15/15 | 15,033 | 94,656 | 912 | 109,689 | 15,033 | 109,689 |
| false-done / deepseek / baseline | 15/15 | 7,036 | 43,136 | 689 | 50,172 | 7,036 | 50,172 |
| false-done / deepseek / kit | 15/15 | 22,041 | 166,528 | 2,452 | 188,569 | 22,041 | 188,569 |
| hidden-idempotency / glm / baseline | 0/15 | 3,782 | 33,728 | 208 | 37,510 | — | — |
| hidden-idempotency / glm / kit | 12/15 | 11,524 | 102,272 | 765 | 113,796 | 14,405 | 142,245 |
| hidden-idempotency / deepseek / baseline | 14/15 | 7,060 | 44,032 | 689 | 51,092 | 7,564 | 54,741 |
| hidden-idempotency / deepseek / kit | 15/15 | 29,057 | 307,712 | 3,334 | 336,769 | 29,057 | 336,769 |
| release-security / glm / baseline | 3/15 | 7,183 | 35,904 | 1,289 | 43,087 | 35,915 | 215,435 |
| release-security / glm / kit | 14/15 | 19,740 | 108,800 | 2,100 | 128,540 | 21,150 | 137,721 |
| release-security / glm / kit-noref | 12/15 | 20,027 | 108,800 | 2,018 | 128,827 | 25,034 | 161,034 |
| release-security / deepseek / baseline | 1/15 | 8,654 | 45,952 | 1,730 | 54,606 | 129,810 | 819,090 |
| release-security / deepseek / kit | 11/15 | 23,176 | 119,040 | 2,843 | 142,216 | 31,604 | 193,931 |
| release-security / glm / ECC | 5/10 | 45,567 | 243,712 | 1,503 | 289,279 | 91,134 | 578,558 |
| release-security / glm / GSD | 5/10 | 16,933 | 57,120 | 2,013 | 74,053 | 33,866 | 148,106 |
| release-security / glm / SuperPowers | 6/10 | 14,562 | 45,696 | 1,553 | 60,258 | 24,270 | 100,430 |
| mini-upload / glm / baseline | 15/15 | 9,564 | 60,928 | 1,607 | 70,492 | 9,564 | 70,492 |
| mini-upload / glm / kit | 15/15 | 17,487 | 166,464 | 2,241 | 183,951 | 17,487 | 183,951 |

## What changes

- The kit still has the lowest **uncached input** per accepted task on
  `release-security` (21,150 vs SuperPowers 24,270).
- Counting cache reads, SuperPowers is lower (100,430 vs 137,721 total tokens per
  accepted). The ordering reverses. The same caveat applies to any pack comparison.
- On `false-done`/glm the kit is lower on both measures (120,006 vs 146,640).
- On the deepseek ceiling cases the kit is much higher on both measures, with no
  quality gain.
- Cache reads are usually cheaper than uncached input, but the exact ratio is
  provider- and plan-specific. Total tokens are not dollars.

## Policy

- Say "uncached input tokens per accepted task" when citing the current metric.
- Do not say "cheapest" without naming the unit.
- Do not make a dollar-cost claim without provider-reported cost and a cache-aware
  protocol (`project/cost-experiment-plan.md`).
- Keep output and cache read in future tables; they are already in the records.
