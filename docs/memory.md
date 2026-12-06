# Memory

Memory exists so a long project survives a session reset without becoming a second
documentation project.

## Three files

| File | Scope | Content |
|---|---|---|
| `.kitskill/state/STATE.md` | Session | Objective, mode, acceptance criteria, ledger, next step |
| `.kitskill/memory/PROJECT.md` | Durable | Product, architecture map, modules, conventions, commands, constraints |
| `.kitskill/memory/decisions/ADR-NNN.md` | Durable | One record per hard-to-reverse decision |

`PROJECT.md` uses fixed sections so the agent can load only the relevant one.
The ADR template lives at `.kitskill/memory/decisions/ADR.template.md`.

The audit and the freshness gate also read decision records kept in `decisions/`,
`docs/decisions/`, `docs/adr/`, and `adr/`, so a project that already has an ADR
directory is not forced to move it.

## Tags

Every entry is tagged:

- `FACT`: verified against code, tests, or git.
- `HYPOTHESIS`: plausible, not confirmed.
- `DECISION`: chosen, with rationale.

An agent's own statement never becomes project truth automatically.

## Updates

Updates are event-driven:

| Event | Update |
|---|---|
| New hard-to-reverse decision | ADR |
| Structural change | `PROJECT.md` architecture or modules |
| New confirmed convention | `PROJECT.md` conventions |
| Step completed | `STATE.md` ledger |
| Task closed | Consolidate, archive if useful |

Do not rewrite everything at the end of a chat.

## Transferable lessons

The kit carries one generic reference:
`.kitskill/references/engineering-lessons.md`. It has principles only: no project
names and no project histories. It is advisory; the repository's code, tests, and
decisions still win. A 2026-12-05 ablation found no reads in 60 recorded kit runs on
two fixtures; its contribution is unverified. It remains lazy product content.

Each project also gets `docs/lessons/<project>_lessons_learned.md`. The agent appends
errors and successes there; the kit writes it but does not read it. It exists so
future maintainers can improve the tooling from real evidence.

## Recording decisions

Do not hand-write an ADR. Use the command, which numbers the record, writes the
sections, and marks the superseded one:

```bash
kitskill decision new "Invoices are USD only"
kitskill decision new "Allow EUR invoices" --supersedes ADR-001
kitskill decision list
kitskill decision audit
```

`audit` fails when a record or `STATE.md` cites an `ADR-NNN` that does not exist,
or when two records share an id. `verify` runs the same audit at level 2 and
above, and reports `decisions` as a check.

The audit proves that references resolve. It cannot prove that a decision is
still true: a record left stale while the code changes still passes.

A freshness rule links a record to code: `--applies-to "src/invoices/**,api/**"`
declares the paths the decision governs, and a change to a matching file fails
verification when the record was not touched in the same change. It is on by
default but inert for records without `applies-to`. Disable it with
`"decisionGate": false`. The scope is authored, not inferred; a wrong glob is
worse than no glob.

## Reset workflow

1. Update `STATE.md` with objective, decisions, files, and next step.
2. Start a clean session.
3. Ask the agent to continue from `STATE.md`.

The new session reads a small state file instead of resending the whole history.

## Trust

Memory never overrides code, tests, or git. If the memory says one thing and the
code says another, the code wins until the discrepancy is explained.

## Uninstall

`kitskill uninstall` preserves `state/` and `memory/` by default. Use
`--purge-state` to remove them.
