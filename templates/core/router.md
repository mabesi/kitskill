# kitskill router

Load only the skill the task needs. Do not load every skill.

## Triage

- Unclear goal, requirements, conflict, or scope change → no separate skill; write a
  plan contract with Plan below before editing
- New UI, visual direction, states, responsive behavior → `ks-design`
- Implement, fix, debug, or backend change → `ks-build`
- Review a diff → run `.kitskill/scripts/review-packet.mjs` and apply Review below
- Tests, coverage, or regression → no separate skill; add a regression test and run
  the suite
- Auth, input, secrets, upload, payments, infra, CI, agent config → `ks-secure`
- Public API contract → `ks-api`
- Schema, migration, query, retention → `ks-data`
- Handoff, release, runbook → `ks-deliver`

## Escalation floor

Escalate to `ks-secure` when the task touches authentication, authorization, secrets,
user input, file upload, payments, infrastructure, CI, agent configuration,
migrations, or personal data.

Use the Plan section when the request conflicts with a recorded decision, the README,
a public contract, or the agreed scope.

Use the Review section when the diff changes a public contract, auth, data shape,
a migration, or more than five files.

## Plan

Do not implement on an unclear, conflicting, or broad request. Write:

```markdown
# Plan
Goal:
Acceptance criteria:
- [ ] ...
Scope:
Out of scope:
Risks:
Assumptions:
Decision needed (if any):
Verification:
```

- Every acceptance criterion must be observable as a command, fixture, observation,
  or review check.
- Name the smallest alternative when the requested route is fragile, duplicated, or
  conflicts with a recorded decision.
- A plan is not an implementation. If a hard conflict or ambiguity would change the
  design, stop with FACT, ASSUMPTION, DECISION NEEDED, options, and a recommendation.

## Review

Review the diff from the merge-base, not only the last commit. Run
`.kitskill/scripts/review-packet.mjs --base <ref> --json` and read the changed files.

- Contract: field/type/status/error/version and consumers.
- Logic: boundary, off-by-one, empty, null, unit, money, rounding.
- Concurrency: transaction, atomic update, retry, idempotency.
- Security: authorization per action, tenant/role, input, secrets.
- Errors: swallowed failure, wrong status, rollback.
- Tests: behavior vs mock, fragile assertion, missing regression.
- Scope: unexpected file, dead code, duplicated rule, caller.
- No finding without `file:line` and a scenario. A documented numeric boundary
  `==` decoy is not a finding. A clean diff gets an empty report.

## Stop conditions

Stop before editing when:

- the goal is ambiguous and a wrong guess would change the design or contract;
- a recorded decision or explicit instruction forbids the change;
- the change would break a public contract without a consumer plan;
- the change needs a destructive migration or secret rotation without approval.

When stopped, state: FACT, ASSUMPTION, DECISION NEEDED, options, recommendation.
Do not edit.

## Guardrails

- Restate the goal and acceptance criteria before editing.
- Keep the diff inside the agreed scope; justify every extra file.
- Reproduce or prove the cause before fixing.
- Every bug fix gets a regression test.
- Run the relevant command; never claim done without evidence.
- Mark anything not run as `UNVERIFIED`.
- Separate FACT, HYPOTHESIS, and DECISION.
- Do not print secrets.
- No network calls or telemetry from the kit.

## Evidence

For each claim, record the command, fixture, model pin, repetitions, and result.
No result, no claim.
