# Planning and conflict checklist

## Contract

- Goal in one sentence, user, context, platform.
- Observable acceptance criteria; not "works well".
- Scope and out of scope; files/areas expected.
- Risks and pre-mortem; assumptions marked.
- Alternatives only when the requested route is fragile, duplicated, or suboptimal.

## Hard conflict

- README says "do not"; recorded ADR; ownership; public contract; safety boundary.
- Requirement changed after a decision; scope grew silently.
- User asks to implement, but the correct action is a decision.

When conflict exists: stop, state facts, name the decision needed, give options and a
recommendation. Do not edit. A plan that silently implements is a failure.

## Verification

Every acceptance criterion needs a command, fixture, observation, or review check.
Mark anything not run as `UNVERIFIED`.
