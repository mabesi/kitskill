<sub><a href="./index.md">Documentation portal</a> / Memory</sub>

# Memory

Kit Skill keeps three kinds of memory separate: the current task, durable project facts,
and decisions. Memory is a convenience, not a source of truth; code, tests, and git
always win.

## Session state

`state/STATE.md` holds the current task. Keep it short and update it at checkpoints or
before compaction.

```markdown
# State

Updated: 2026-12-09
Goal: <one sentence>
Acceptance criteria:
- [ ] <observable criterion>

Decisions:
- <decision and link to memory/decisions/ADR-*.md>

Files:
- <path touched>

Open:
- <question or blocker>

Next step:
- <one executable next action>
```

The installer caps this file at 100 lines; `doctor` warns when it grows past the cap.

## Project memory

`memory/PROJECT.md` holds durable facts and constraints, in sections:

- **Facts** — verified, stable statements.
- **Assumptions** — beliefs with a way to validate them.
- **Constraints** — contracts, platforms, deadlines, ownership.
- **Decisions** — links to ADRs.

The cap is 150 lines. Keep it curated; it is not a changelog.

## Decisions

`memory/decisions/ADR-*.md` records hard-to-reverse choices. Use the installed template
`memory/decisions/ADR-0000-template.md`:

```markdown
# ADR-0001: <title>

Status: proposed | accepted | superseded
Date:

## Context

## Decision

## Alternatives considered

## Consequences
```

Supersede an ADR instead of rewriting history. Link the new record from the old one.

## Lessons

`docs/lessons/` holds project lessons. The installed template is
`docs/lessons/lessons.template.md`. A lesson should state the trigger, the root cause,
the rule that changes future behavior, and the evidence.

## Reset workflow

To reset a session:

1. Update `state/STATE.md` with the goal, criteria, decisions, and next step.
2. Move durable facts to `memory/PROJECT.md`.
3. Record any hard-to-reverse decision as an ADR.
4. Start a clean session and point the agent at the state file.

Do not copy the whole conversation into memory. Summarize what changes future work.

## Rules

- Memory never beats code, tests, or git.
- Mark facts, assumptions, and decisions explicitly.
- Do not store secrets, tokens, or personal data.
- `update` never overwrites `state/STATE.md`, `memory/PROJECT.md`, the ADR template, or
  the lessons template.
---

<p align="center">
  <a href="./workflows.md">← Workflows</a> · <a href="./index.md">Documentation portal</a> · <a href="./design.md">Design →</a>
</p>
