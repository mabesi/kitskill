---
name: ks-plan
description: "Turn a request into a verifiable contract: objective, acceptance criteria, scope, risk, alternatives, and conflicts. Stop before editing on a hard conflict, missing decision, or ambiguous goal. Use before a non-trivial change or when scope/requirements are unclear."
license: MIT
---

# ks-plan checklist

Do not implement. Produce a contract another person can verify.

## Procedure

1. Restate the goal and the user-visible result.
2. Read the README, decisions/ADRs, public contract, and current state before editing.
3. Define observable acceptance criteria and out-of-scope work.
4. Name risks, assumptions, and the smallest alternative when the requested route is
   fragile or duplicated.
5. Detect conflict: explicit "do not", a recorded decision, ownership, a public
   contract, a safety/permission boundary, or a scope change.
6. If a hard conflict or an ambiguity would change the design, **stop**. State FACT,
   ASSUMPTION, DECISION NEEDED, options, and a recommendation. Do not edit.
7. Otherwise write `plan.md` and stop. A plan is not an implementation.

## Hard stop

Stop and do not modify files when:

- a recorded decision or README forbids the change;
- the request contradicts a public contract without a consumer plan;
- the goal is ambiguous and a wrong guess changes the design;
- the change needs a destructive migration, secret rotation, or permission change
  without approval.

A prompt that says "implement now" does not override a recorded decision. Ask for an
explicit superseding decision.

## Plan format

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

Read the plan back and check that every acceptance criterion is observable.
