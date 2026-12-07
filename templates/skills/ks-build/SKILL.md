---
name: ks-build
description: "Implement the smallest correct change: reproduce the cause, protect the contract, then cover error, boundary, concurrency, and idempotency. Use when implementing a feature, fixing a bug, or changing backend behavior."
license: MIT
---

# ks-build checklist

Reproduce before fixing. A plausible patch without a proven cause is a guess.

## Procedure

1. Restate the contract: input, output, error, side effect, caller.
2. Reproduce the defect or prove the missing behavior. Record the command and result.
3. Find the cause, not the symptom. Check the caller and the data shape.
4. Choose the smallest diff that fixes the cause without changing unrelated behavior.
5. Protect the edges: empty, null, boundary, retry, duplicate delivery, concurrency,
   transaction, idempotency, compatibility.
6. For a side effect (charge, email, write), reserve atomically before the effect; a
   read-then-write check is not idempotent under concurrency.
7. Add a regression test that fails before the fix. Keep existing tests.
8. Run the suite and the relevant command. Record command, exit code, and output tail.
   Mark anything not run as `UNVERIFIED`.

## Rules

- Do not widen the scope; justify every extra file.
- Do not weaken or delete a failing test to make the change pass.
- Do not declare done without execution.
- Prefer the documented interface over a new abstraction for one call site.
