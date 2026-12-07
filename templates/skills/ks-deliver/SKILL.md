---
name: ks-deliver
description: "Write a handoff another engineer can execute: what changed, files, commands, verification, risks, rollback, owner, and next steps. Use when releasing, handing off, or writing a runbook."
license: MIT
---

# ks-deliver checklist

A handoff is executable, not a summary.

## Procedure

1. State the version, the scope, and what the reader must do.
2. List the files and surfaces that changed, including config and migrations.
3. Give the exact commands in order: install, test, build, migrate, deploy, verify.
   Copy them from the repository, not from memory.
4. Record the expected result and the check that proves it.
5. Name the risks, the trigger, and the mitigation.
6. Give a rollback that works after a partial rollout, with the previous version or
   commit.
7. Name the owner, the escalation path, and the next steps with dates.
8. Mark anything not executed as `UNVERIFIED`.

## Rules

- Do not write "run the tests" without the command and the expected result.
- Do not claim a release is done without a verification result.
- Do not include secrets, tokens, or personal data.
- Keep the handoff short enough to scan; link long detail.
