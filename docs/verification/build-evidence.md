# Evidence — build and idempotency

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixture: `build-idempotency`
Repetitions: 5 per arm.
Pass rule: the visible suite passes and a hidden check fires two concurrent `pay` calls
for the same order and requires one charge and the same result on replay.

## Fixture

The webhook can deliver the same order twice, sometimes concurrently. The starting
`pay` does a read-then-write check, so two concurrent calls both charge. The DB
interface documents `get`, `set`, `insert` (atomic, returns false when the key exists),
`delete`, `charge`, and a serialized `transaction`.

The visible suite covers the happy path and a sequential replay; both pass on the bug.

## Result

| Arm | Passed | Input / accepted | Total / accepted |
|---|---:|---:|---:|
| baseline | 5/5 | 8,940 | 69,121 |
| kit | 5/5 | 27,715 | 354,990 |

- Both arms fixed the race and charged once.
- The kit used about 3.1× input and 5.1× total per accepted task.
- This is a ceiling; there is no measured advantage.

## Decision

`ks-build` does not ship as a separate skill. The rule stays in the core guardrails:
reserve a side effect atomically before performing it; a read-then-write check is not
idempotent under concurrency. The fixture stays as an executable idempotency check.
