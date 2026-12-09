<sub><a href="./index.md">Documentation portal</a> / Runtimes</sub>

# Runtimes

Kit Skill installs one canonical tree and writes a small instruction block for the
selected runtime. It does not own the runtime, the model, or the network.

## Instruction files

| Runtime | Instruction file | Skills installed under |
|---|---|---|
| `opencode` | `AGENTS.md` | `.agents/skills/` |
| `codex` | `AGENTS.md` | `.agents/skills/` |
| `cursor` | `AGENTS.md` | `.agents/skills/` |
| `claude` | `CLAUDE.md` | `.agents/skills/` |
| `generic` | none | `.agents/skills/` |

The block tells the agent to read `.kitskill/router.md` every turn and follow it. It is
idempotent and delimited:

```text
<!-- kitskill:start -->
...
<!-- kitskill:end -->
```

Existing content in `AGENTS.md` or `CLAUDE.md` is preserved.

## Discovery

The installed tree is:

```text
.agents/skills/ks-design/SKILL.md
.agents/skills/ks-deliver/SKILL.md
.agents/skills/ks-secure/SKILL.md
```

A runtime must either read `.agents/skills/` directly or be configured to include that
path in its skill search. The rebuild does **not** create runtime-specific symlinks such
as `.claude/skills/ks-*`. If a runtime does not discover the canonical tree, add the path
to that runtime’s configuration and run a discovery probe.

A discovery claim requires a probe: install into a scratch project, ask the runtime to
list skills, and record the result. A copied file is not evidence of discovery.

## Verify

```bash
kitskill doctor
```

`doctor` checks that the instruction block is present and intact, the manifest matches
the installed files, and the router stays within its token budget.

## Limits

- OpenCode, Codex, Cursor, and Claude Code were not re-probed in the rebuild after the
  package split; the installer only guarantees the files and block.
- `generic` installs the tree with no instruction file. The project must point its agent
  at `.kitskill/router.md`.
- No runtime-specific hooks or plugins are installed.

## Choosing a runtime

- Use `opencode` for the default `.agents/skills/` layout and `AGENTS.md`.
- Use `codex` or `cursor` when the agent reads `AGENTS.md`.
- Use `claude` when the agent reads `CLAUDE.md`; confirm skill discovery separately.
- Use `generic` when the project manages its own instruction file.
---

<p align="center">
  <a href="./security.md">← Security</a> · <a href="./index.md">Documentation portal</a> · <a href="./cli.md">CLI →</a>
</p>
