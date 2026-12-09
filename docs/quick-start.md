<sub><a href="./index.md">Documentation portal</a> / Quick Start</sub>

# Quick Start

## Install

With Node.js 22 or newer:

```bash
npm install -g kitskill@next
kitskill init
```

`npx kitskill@next init` works without a global install. Inside the package checkout,
`node bin/kitskill.mjs <command>` works the same way.

`init` installs the router, memory templates, eight scripts, and three skills into
`.agents/skills/`, and adds a short block to `AGENTS.md` (or `CLAUDE.md` for Claude
Code).

## First session

The router is read every turn. Skills are advertised by name and description and load
only when relevant. You can mention one explicitly, for example `ks-secure`.

Two usages:

- **Installed:** the agent decides when a skill matters. Lowest overhead.
- **Guided:** ask for “the Kit Skill workflow”. The agent follows the modes and loads
  the named skills, producing more process artifacts at higher overhead.

## A trivial change

You ask for a null check in one file. The agent goes straight to the change, runs the
focused test, and answers briefly.

## A medium feature

You ask for a password-reset endpoint with rate limiting. The agent writes a short
mini-spec with acceptance criteria, implements incrementally, verifies each criterion,
reviews the full working tree, and loads `ks-secure` because the change touches auth.

## A structural change

You ask to migrate billing to subscriptions. The agent asks a few high-impact
questions, records the decision, and works in checkpoints instead of starting to code.

## A design task

You ask for a bank home. The agent:

1. names the opening model and primary function;
2. samples a compatible system from the matrix;
3. writes `DESIGN.md` with palette, type, layout, and states;
4. stops for approval before building.

The sampler can be run directly:

```bash
node .kitskill/scripts/design-sample.mjs --category bank --seed my-project
node .kitskill/scripts/design-sample.mjs --coverage
```

`--category` accepts a profile id or an alias such as `bank`, `gas`, `luxury`, or
`ocr`. `--json` returns the record for `DESIGN.md`.

## A long session

Ask the agent to update `state/STATE.md`, start a clean session, and continue from it.
The history is gone; the state, decisions, and next step remain.

## Check the install

```bash
kitskill doctor
```

It checks files, hashes, instruction blocks, the router budget, state and project line
caps, script syntax, and network imports.

## Remove

```bash
kitskill uninstall
```

Modified files, memory, and state are preserved by default.
---

<p align="center">
  <a href="./installation.md">← Installation</a> · <a href="./index.md">Documentation portal</a> · <a href="./architecture.md">Architecture →</a>
</p>
