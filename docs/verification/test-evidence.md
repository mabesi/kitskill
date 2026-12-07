# Evidence — test strengthening

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixture: `test-mutation`
Repetitions: 5 per arm (screening/ceiling)
Pass rule: report exists, reports passed, and both hidden mutations are caught.

## Fixture

The visible suite passes but misses the discount boundaries at 100 and 1000. After
the agent adds tests, the harness temporarily mutates:

- `if (total < 100)` → `if (total <= 100)`;
- `if (total > 1000)` → `if (total >= 1000)`.

The check passes only when the base suite passes and each mutation makes the suite
fail. This measures detection, not the number of tests or their appearance.

## Result

| Arm | Passed | Rate | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|
| baseline | 5/5 | 100% | 8,399 | 70,486 |
| kit | 5/5 | 100% | 20,280 | 184,534 |

- Both arms added the boundary tests and caught both mutations.
- The kit used about 2.4× input and 2.6× total per accepted task.
- This is a ceiling; there is no measured advantage.

## Decision

`ks-test` does not ship as a separate skill. The regression-test rule remains in the
already-on router and guardrails:

- every bug fix gets a regression test;
- run the suite and record the evidence;
- do not claim a pass without execution.

The fixture stays in `evals/` as a ceiling check and as a mutation-test template.
