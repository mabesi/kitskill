# skilltool

**This package is a signpost.** It ships no code, no dependencies, no install
scripts, and no commands. The tool you want is
**[kitskill](https://www.npmjs.com/package/kitskill)**.

## Install Kit Skill

```bash
npx kitskill init
```

Or install it globally:

```bash
npm install -g kitskill
```

## What Kit Skill is

Kit Skill is a small set of engineering skills that changes how an AI coding
agent works: understand before editing, verify before declaring "done", debug to
the root cause, and keep decisions separate from guesses.

- One router plus eight opt-in skills, loaded only when they change the outcome.
- A canonical `.agents/skills/` tree, with a thin Claude Code shim.
- Deterministic scripts for log filtering and review packets.
- No telemetry and no runtime network calls.

It is not a framework, not an agent harness, and not a replacement for tests,
code review, or human judgment.

## Links

- npm: https://www.npmjs.com/package/kitskill
- Source, docs, and issues: https://github.com/mabesi/kitskill

## Status

Signpost only: no runtime behavior, no install scripts, no telemetry. This
package is a planned deprecation target on npm, so that an install of `skilltool`
points at `kitskill`.

## License

MIT
