<sub><a href="./index.md">Documentation portal</a> / Workflows</sub>

# Workflows

The router chooses the ceremony from the request. The goal is the smallest process that
prevents a wrong turn.

## Direct

Use for a local, reversible change with no sensitive surface: a copy fix, a small
component, a focused test.

- Read the relevant code first.
- Make the smallest correct diff.
- Run the focused test.
- Report what changed and what was verified.

## Planned

Use for a bounded feature, several files, or a sensitive surface.

Write a short contract before editing:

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

Implement incrementally, map each acceptance criterion to evidence, then review the
full working tree.

## Structural

Use for a new module, a schema or auth change, or a systemic refactor.

- Ask the few questions that change the design.
- Record the decision in `memory/decisions/`.
- Work in checkpoints with verification between them.
- Stop if the request conflicts with a recorded decision, the README, or a public
  contract.

## Review

Run the packet, then review conformance and quality:

```bash
node .kitskill/scripts/review-packet.mjs
```

The packet includes status, the diff from the merge base, staged and unstaged changes,
untracked files, and sensitive-surface flags. Review the full working tree, not only the
last commit.

## Verification

```bash
node .kitskill/scripts/verify.mjs
```

`verify` reads `.kitskill/verify.json`:

```json
{ "checks": { "test": "npm test" }, "hookLevel": "auto" }
```

It exits 2 when the file is missing, so it cannot report a green run without checks.
Record the command, exit code, and output. Anything not run is `UNVERIFIED` with a
reason.

## Debugging

1. Reproduce the failure.
2. State the hypothesis and the evidence that would confirm it.
3. Prove the cause before changing code.
4. Fix the cause, not the symptom.
5. Add a regression test.
6. Run the suite.

## Security

Load `ks-secure` when the change touches auth, authorization, secrets, user input,
uploads, payments, infrastructure, CI, agent configuration, migrations, or personal
data. The skill is narrow: it targets unadvertised authorization gaps and state-changing
handlers without method/CSRF control.

## Design

Load `ks-design` before building a screen. The skill names the opening model and primary
function, samples a visual system, writes `DESIGN.md`, and stops for approval. A
one-screen test uses one sample; a real project uses 2–3 candidates.

## Delivery

Load `ks-deliver` for a release handoff, runbook, or onboarding. It fills the sections
the prompt omits; it is not a general documentation-quality claim.

## Memory checkpoints

Update `state/STATE.md` at a checkpoint or before compaction. Keep it short: goal,
acceptance criteria, decisions, files, open questions, next step. Durable facts go to
`memory/PROJECT.md`; hard-to-reverse choices go to an ADR.
---

<p align="center">
  <a href="./architecture.md">← Architecture</a> · <a href="./index.md">Documentation portal</a> · <a href="./memory.md">Memory →</a>
</p>
