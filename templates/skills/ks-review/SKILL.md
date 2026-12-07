---
name: ks-review
description: "Review a change from the merge-base for contract, logic, concurrency, security, tests, coupling, and regression. Use before merging, after a large change, or when the diff must be checked rather than trusted."
license: MIT
---

# ks-review checklist

Build the review packet first:

```bash
node .kitskill/scripts/review-packet.mjs --base <merge-base-or-main> --json
```

Review the diff from the merge-base, not only the last commit. Read the changed
files and their callers. Do not trust the PR description or a green test alone.

## Checklist

- Contract: request/response shape, field names, status, error, version, consumer.
- Logic: boundary, off-by-one, empty, null, partial, unit, date, money, rounding.
- Concurrency: transaction, atomic update, lock, retry, idempotency, ordering.
- Security: authorization per action, tenant/role, input, output, secrets, upload,
  SQL/NoSQL/shell/path/SSRF.
- Errors: swallowed failure, wrong status, stack/secret leak, rollback.
- Tests: behavior vs implementation, fragile mock, missing regression, hidden case.
- Coupling: duplicated rule, dead code, unexpected scope, file outside the change.
- Regression: callers, migrations, public contract, platform behavior.

## Finding rules

- Every finding needs `file:line`, severity, confidence, a concrete failure scenario,
  and the smallest fix.
- Separate `confirmed` from `suspected`; mark `unverified` when needed.
- Do not invent a finding for a clean file, a comment, or a documented boundary.
  A loose equality on a value documented or validated as a number is not a finding
  unless a coercion path from outside reaches it. A comment or boundary guarantee is
  evidence against an exploit.
- A green visible test does not cancel a contract or hidden-case defect.
- A new route/handler with no visible authorization check is a finding; the route is
  the scenario.
- A test that only asserts a mock call while the diff changes behavior or security is
  a test-quality finding.
- For a numeric status/code boundary documented in the file, treat `==` as a decoy,
  not a finding, unless external coercion reaches it.
- No finding without a scenario. An empty list is valid.

## Report

Write `review.json`:

```json
{"findings":[{"file":"src/file.js","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"...","scenario":"..."}]}
```

Read the file back and parse it. Stop after validating the report.
