# Review checklist

## Contract

- Did a field, type, status, error code, default, or ordering change?
- Is the public contract consumed elsewhere? Search callers and tests.
- Does a 200/400/404/409/422 still mean the same thing?
- Does the change require a version, migration, or compatibility window?

## Logic

- Boundary: `<` vs `<=`, first/last page, empty list, zero, negative, max.
- Units: money, currency, timezone, date, percentage, rounding.
- Null/undefined/partial data; default that hides missing data.
- Partial failure and retry; duplicate request; second call.

## Concurrency

- Read-check-write without a transaction or atomic update.
- Lost update, double spend, duplicate webhook, retried job.
- Lock scope, ordering, deadlock, transaction boundary.

## Security

- Server-side authorization per action; object/tenant/role; deny by default.
- Input validation; SQL/NoSQL/shell/path/SSRF; upload type/size.
- Output encoding; secret/log/error exposure; CORS/CSRF.

## Errors and tests

- Catch that swallows the error, returns success, or loses the cause.
- Wrong status or partial commit.
- Test asserts a mock call rather than behavior; test only mirrors implementation.
- Missing regression for the bug being fixed; hidden case untested.

## Scope

- File outside the agreed diff; unexpected refactor; dead code.
- Duplicated rule that will drift.
- Caller not updated; migration/backfill/rollback missing.

## Precision

- No finding without `file:line` and a failure scenario.
- A comment or documented boundary is evidence against an exploit.
- Loose equality on a value documented/validated as a number is not a finding unless
  external coercion reaches it. Mark it `n/a`; do not include a low/suspect finding.
- A clean file, a style preference, or a decoy is not a finding.
- A new route/handler without a visible authorization check is a finding; the route is
  the scenario.
- A test that only asserts a mock call while behavior/security changed is a
  test-quality finding.
- Mark `suspected`/`unverified` separately; do not inflate severity.
