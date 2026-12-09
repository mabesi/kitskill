<sub><a href="./index.md">Documentation portal</a> / Architecture</sub>

# Architecture

Kit Skill is a small set of instructions and deterministic scripts. It does not own the
model, the runtime, or the network.

## Components

| Component | Role | Loaded |
|---|---|---|
| Router | Triage, escalation floor, plan/review/data guardrails, style | Always |
| `ks-secure` | Authorization, state change, injection, XSS, supply chain | On demand |
| `ks-deliver` | Release handoff, runbook, onboarding, changelog | On demand |
| `ks-design` | Opening model, direction, `DESIGN.md`, matrix sampling | On demand |
| `shrink-output.mjs` | Filters noisy tool output before it enters context | Script |
| `review-packet.mjs` | Bounded review packet with risk surfaces | Script |
| `verify.mjs` | Runs configured checks and reports PASS, FAIL, or UNVERIFIED | Script |
| `ui-audit.mjs` | Static accessibility and UI checks | Script |
| `security-audit.mjs` | Candidate-only security findings with redacted evidence | Script |
| `scope-guard.mjs` | Fails when changed files leave the agreed scope | Script |
| `render-check.mjs` | Captures desktop/mobile screenshots with local Chrome | Script |
| `design-sample.mjs` | Picks a compatible visual system from the category matrix | Script |

The router’s guardrails (auth, inputs, money, secrets, tests, evidence) apply without
loading a skill. A skill loads only when it changes the outcome.

## Layers

1. **Core router:** always-on behavior.
2. **Skills:** reusable procedures, loaded by metadata.
3. **Scripts:** deterministic operations, no model call.
4. **Memory:** state, durable facts, and decisions.

Plugins, agents, and hooks are not shipped in the rebuild.

## Router

The router first names the developer’s goal(s): review, security, new design, visual
refresh, new project, new feature, or bug. A request can have more than one, and the
order matters. The intent selects the lead skill; the risk classification then selects
the ceremony.

The router classifies a request by impact, risk, uncertainty, and reversibility. It
collapses the score into three modes:

- **Direct:** local, reversible, no sensitive surface.
- **Planned:** bounded feature, several files, or a sensitive surface.
- **Structural:** new module, schema/auth change, systemic refactor.

The escalation floor promotes auth, secrets, persistence, public contracts,
migrations, payments, and agent configuration to at least Planned.

## Skill boundaries

- A capability is a skill when it is a reusable procedure.
- It is a script when it is deterministic and needs no model.
- It is a router rule when it is short enough to apply every turn.
- It is not shipped when it cannot beat the baseline by a measured margin.

Plan, review, test, build, API, and data guidance were measured and merged into the
router. There is no separate skill for them.

## Deterministic scripts

- `shrink-output.mjs` keeps failures, stack traces, and summaries, and preserves the
  full log locally.
- `review-packet.mjs` collects status, diff from the merge base, staged, unstaged, and
  untracked files, flags sensitive surfaces, and redacts secret-like values.
- `verify.mjs` runs the checks in `.kitskill/verify.json` and never reports a green run
  without checks.
- `security-audit.mjs` reports candidates only; it does not prove the absence of
  vulnerabilities.
- `design-sample.mjs` is seeded, excludes semantically invalid systems, and records
  `category`, `system_id`, and `seed`.

## Memory

- `state/STATE.md` for the current task.
- `memory/PROJECT.md` for durable facts, in sections.
- `memory/decisions/ADR-*.md` for hard-to-reverse choices.
- `docs/lessons/` for project lessons.

## What it is not

- An agent harness or scheduler.
- A code-graph engine.
- A deployment or publishing tool.
- A replacement for tests, review, or human judgment.
---

<p align="center">
  <a href="./quick-start.md">← Quick Start</a> · <a href="./index.md">Documentation portal</a> · <a href="./workflows.md">Workflows →</a>
</p>
