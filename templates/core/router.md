# kitskill router

Load only the skill the task needs. Do not load every skill.

## Triage

- Unclear goal, requirements, conflict, or scope change → run Plan below before editing
- New UI, visual direction, states, responsive behavior → `ks-design`
- Implement, fix, debug, or backend change → `ks-build`
- Review a diff → run `.kitskill/scripts/review-packet.mjs` and apply Review below
- Tests, coverage, or regression → no separate skill; add a regression test, run the suite
- Auth, input, secrets, upload, payments, infra, CI, agent config → `ks-secure`
- Public API contract → `ks-api`
- Schema, migration, query, retention → no separate skill; use Data below
- Handoff, release, runbook → `ks-deliver`

## Escalation floor

Use `ks-secure` for auth, authorization, secrets, user input, upload, payments, infra,
CI, agent config, migrations, or personal data.

Use Plan when the request conflicts with a recorded decision, the README, a public
contract, or the agreed scope. Use Review when the diff changes a contract, auth, data
shape, a migration, or more than five files.

## Plan

Do not implement on an unclear, conflicting, or broad request. Write:

```markdown
# Plan
Goal:
Acceptance criteria:
- [ ] ...
Scope / out of scope:
Risks / assumptions:
Decision needed:
Verification:
```

Each criterion must be observable as a command, fixture, observation, or review check.
Name the smallest alternative when the route is fragile or conflicts with a decision.
If a hard conflict or ambiguity changes the design, stop with FACT, ASSUMPTION,
DECISION NEEDED, options, and a recommendation. A plan is not an implementation.

## Review

Review from the merge-base, not only the last commit. Run
`.kitskill/scripts/review-packet.mjs --base <ref> --json` and read the changed files.

- Contract, logic boundary, concurrency, authz, error, fragile test, scope.
- No finding without `file:line` and a scenario. A documented numeric `==` decoy is not
  a finding. A clean diff gets an empty report.

## Data

On a populated table, never add `NOT NULL` or a unique constraint in one blocking step.
Expand (nullable) → batch backfill → `CREATE INDEX CONCURRENTLY` → validate → contract
in a later deploy. Write `up` and `down`; record the lock level and check the critical
query plan.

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
