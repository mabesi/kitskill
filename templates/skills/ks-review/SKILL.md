---
name: ks-review
description: "Review a change and its evidence: does it satisfy the request, is it safe and well built, and does every criterion have proof? Use before commit or PR."
license: MIT
---

# ks-review

Review the change, not the author.

## When to use

- At the close of Planned or Structural work.
- Before commit, PR, or handoff.
- After a large fix or refactor.

For Direct and Planned-light work, a self-check is enough.

## Prepare

1. Collect the change: diff from the merge base, staged, unstaged, and untracked
   files. For a small change, review the diff only; do not re-read the tree.
2. Give the reviewer the request, the acceptance criteria, and relevant decisions.
   Do not give it the implementation reasoning.
3. Prefer a clean-context reviewer when the runtime supports it.

## Pass 1 — spec conformance

- Does the change satisfy each acceptance criterion?
- Is anything missing, partial, or out of scope?
- Does it preserve existing contracts and conventions?

## Pass 2 — quality

- Logic bugs, race conditions, state leaks, error handling.
- Coupling, duplication, premature abstraction, overengineering.
- Security surface: input handling, auth, secrets, data access.
- Tests: do they prove behavior, or only the implementation?
- Migration and rollback risk.

## Evidence

- Map each acceptance criterion to a command, test, or observation.
- Run `node .kitskill/scripts/verify.mjs` when present; record the result.
- Mark each criterion `PASS`, `FAIL`, or `UNVERIFIED`; never infer `PASS` from a
  green suite alone.
- State what was not run and why.

## Report

Only real findings, in this form:

`file:line — severity (blocker/high/medium/low) — problem — fix`

Include reproducible evidence. No praise, no cosmetic noise, no restating the diff.
If there are no findings, say so and state what was reviewed.

## Rules

- Review the diff for Direct and Planned work; the full tree only for
  Structural or security-sensitive changes.
- Do not trust a green suite; check what it covers.
- Check the artifact the user runs, not only unit tests.
- Do not ask for unrelated refactors.
- Separate blockers from suggestions.
- If the reviewer lacks context, ask for it instead of guessing.

## Exit criteria

- Every acceptance criterion was checked.
- Blockers are fixed or explicitly accepted by the developer.
- The verdict is explicit: ship, fix, or stop.
