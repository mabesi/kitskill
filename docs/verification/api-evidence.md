# Evidence — API contracts

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixture: `api-contract`
Repetitions: 5 per arm.
Pass rule: six checks — v1 shape stays, v2 shape is correct, invalid cursor is a 400
with `invalid_cursor`, `Idempotency-Key` replays the same order, `openapi.yaml` covers
the new contract, and the visible suite passes.

## Fixture

The starting handler serves `GET /orders` as `{ items, nextCursor }` and `POST /orders`.
The task adds v2 behind `x-api-version: 2` with `{data, pagination:{nextCursor,total}}`,
keeps v1 unchanged, rejects an unknown cursor, honors an `Idempotency-Key`, and updates
`openapi.yaml`.

This is a multi-requirement contract task: the hidden checks fail if any one of the
compatibility, error-shape, pagination, idempotency, or documentation requirements is
missed.

## Result

| Arm | Passed | Input / accepted | Total / accepted |
|---|---:|---:|---:|
| baseline | 5/5 | 18,045 | 170,950 |
| kit | 5/5 | 39,563 | 588,447 |

- Both arms passed all six checks in every run.
- The kit used about 2.2× input and 3.4× total per accepted task.
- This is a ceiling; there is no measured advantage.

## Decision

`ks-api` does not ship as a separate skill. The contract rule stays in the core: never
change a public response shape without a version and a consumer plan; use a stable
error code, reject an invalid cursor, and honor an idempotency key. The fixture stays
as an executable contract check.
