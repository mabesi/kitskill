# Handoff checklist

## Before

- Version, scope, owner, date.
- Changed files, config, schema, and dependencies.
- Consumers and compatibility.

## Commands

- Install, test, build, migrate, deploy, verify — in order.
- Each command has an expected result or exit code.
- Copy from the repo; do not invent flags.

## Risk and rollback

- Risk, trigger, impact, mitigation.
- Rollback command or previous tag/commit, safe after partial rollout.
- Data restore or backup if the change is destructive.

## After

- Verification result and where to look.
- Owner, escalation, next steps with dates.
- Anything not run is `UNVERIFIED`.
