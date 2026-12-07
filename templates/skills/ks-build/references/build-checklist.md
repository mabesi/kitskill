# Build and debugging checklist

## Contract

- Input, output, error, status, side effect, caller.
- Existing behavior that must not change.
- Compatibility with a deployed consumer or stored data.

## Cause

- Reproduce with a command or test; record it.
- Read the caller and the data shape before editing.
- Separate FACT, HYPOTHESIS, and DECISION.
- Fix the cause; do not mask the symptom.

## Edges

- Empty, null, zero, negative, boundary, overflow, rounding.
- Error, partial failure, retry, timeout.
- Duplicate delivery, concurrency, lost update, ordering.
- Idempotency: a side effect runs once for the same key.
- Migration and rollback for stored data.

## Evidence

- Regression test fails before the fix and passes after.
- Full suite passes; command and exit code recorded.
- Anything not executed is `UNVERIFIED`.
