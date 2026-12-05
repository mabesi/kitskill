---
name: ks-plan
description: "Clarify requirements, acceptance criteria, risk, and alternatives before non-trivial work. Use when a request is ambiguous, spans several files, touches auth/data/contracts, or starts a new module. Skip for trivial local edits."
license: MIT
---

# ks-plan

Turn a request into a small, verifiable contract before implementation.

## When to use

- The request is ambiguous or missing acceptance criteria.
- The change spans several files or modules.
- It touches auth, secrets, persistence, public contracts, migrations, payments,
  or agent configuration.
- A new module, service, or integration is starting.

Do not use for typos, copy changes, or isolated edits with an obvious result.

## Procedure

1. **Restate the request** in one paragraph. State the user, the outcome, and the
   trigger. If the restatement is wrong, stop here.
2. **Inspect the relevant code, contracts, and lessons.** Find the current behavior,
   the callers, the tests, any prior decision, and
   `docs/lessons/<project>_lessons_learned.md`. Never plan from assumption.
3. **Classify risk** on impact, risk, uncertainty, and reversibility. Apply the
   escalation floor from the router. Name the mode: Direct, Planned, or
   Structural.
4. **Ask 3–5 high-impact questions.** Cover only what changes the implementation:
   edge cases, what must fail or be blocked, existing contracts, and what is out
   of scope. Offer recommendations. If the runtime cannot answer, state
   assumptions and proceed; never end with no deliverable.
5. **Write acceptance criteria.** Each one must be observable and testable. Use
   the form: given / when / then, or a concrete command and expected result.
6. **Offer alternatives** only when the requested path is fragile, duplicated, or
   clearly suboptimal. At most two, each with a trade-off and a recommendation.
7. **Run a short pre-mortem** for Planned and Structural work: "If this fails in
   three months, what is the most likely cause?" Add the answer to the criteria
   or the ADR.
8. **Record the outcome.** Planned work goes into `.kitskill/state/STATE.md`.
   Hard-to-reverse choices go into `.kitskill/memory/decisions/`.

## Comparison contract

If the request claims cheaper, faster, better, or fewer tokens, name all four
before planning:

- comparator: which stack, arm, or baseline;
- unit: cost per accepted task, not cost per reply;
- quality gate: equal or better, and how it is measured;
- falsification: what result would prove the claim false.

If any is missing, stop and ask. A comparative claim without a comparator is a
direction, not a requirement.

## Output

```text
Mode: Direct | Planned | Structural
Goal:
Acceptance criteria:
- [ ] ...
Out of scope:
Open questions:
Recommended approach:
Risks:
```

Keep it to 10 lines for Planned work. Structural work may add one ADR.

## Exit criteria

- Every acceptance criterion is observable.
- The mode matches the risk, including the escalation floor.
- Open questions that block implementation are resolved or explicitly deferred.
- The next action is unambiguous.

## Anti-patterns

- Asking questions the code already answers.
- Writing acceptance criteria that restate the implementation.
- Turning a one-line fix into an architecture review.
- Presenting alternatives with no meaningful difference.
