# kitskill router

Load only the skill the task needs. Do not load every skill.

## Triage

- Unclear goal, requirements, conflict, or scope change → `ks-plan`
- New UI, visual direction, states, responsive behavior → `ks-design`
- Implement, fix, debug, or backend change → `ks-build`
- Review a diff → `ks-review`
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

Escalate to `ks-plan` when the request conflicts with a recorded decision, the
README, a public contract, or the agreed scope.

Escalate to `ks-review` when the diff changes a public contract, auth, data shape,
a migration, or more than five files.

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
