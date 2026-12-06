<p align="center">
  <img src="logohead.png" alt="Kit Skill logo: a robot face inside a toolkit briefcase" width="240" />
</p>

<p align="center">
  <strong>Engineering skills that make AI coding agents think before they type.</strong>
</p>

<p align="center">
  <a href="#installation">Installation</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#how-it-works">How it works</a> •
  <a href="#documentation">Documentation</a> •
  <a href="#roadmap">Roadmap</a>
</p>

<p align="center">
  <code>Status: published on npm; early development.</code>
</p>

---

<p align="center">
  <img src="banner.jpeg" alt="Kit Skill — AI coding agents that think before type. Small and opinionated set of Skills." width="100%" />
</p>

## Why Kit Skill?

AI coding agents are fast, compliant, and confidently wrong. They edit before
they understand, fix symptoms instead of causes, declare "done" without evidence,
and produce interfaces that look generated. Large skill packs try to fix this by
loading hundreds of instructions — which makes the context problem worse.

Kit Skill takes the opposite approach: a small, opinionated set of engineering
skills that changes *how* the agent works, not how much it reads.

- **Small always-on cost** — one router loaded every turn; eight skills loaded
  only when the task needs them.
- **Risk-aware ceremony** — trivial edits stay fast; auth, data, contracts, and
  migrations get real analysis.
- **Verification before "done"** — acceptance criteria mapped to evidence, not
  to a confident paragraph.
- **Root-cause debugging** — reproduce, hypothesize, prove, fix, regression-test.
- **Honest memory** — session state, durable project facts, and decisions kept
  separate and tagged as fact, hypothesis, or decision.
- **One skill tree for most runtimes** — a canonical `.agents/skills/` install,
  plus a thin compatibility shim for Claude Code.
- **Hermetic tests** — evals run with an isolated OpenCode config; only the kit's
  own `ks-*` skills are discoverable.
- **Deterministic savings** — log filtering and bounded review packets handled by
  scripts, not by extra model calls.
- **No telemetry, no runtime network calls, no hidden state.**

Kit Skill is **not** a framework, not an agent harness, and not a replacement for
tests, code review, or human judgment.

### What is measured

- **Unit:** "cost per accepted task" means median uncached input tokens divided by
  pass rate. Cache reads and output are recorded separately; no dollar claim.
- **Strong model:** functional parity with a bare model on the recorded fixtures.
  The kit is not a quality or savings upgrade there, and it costs more than doing
  nothing.
- **Smaller model:** the verification gate completes hidden-acceptance work that
  the bare model misses across two fixtures: `false-done` 9/30 → 15/15 and
  `hidden-idempotency` 0/15 → 12/15. The `false-done` baseline varied from 2/15 to
  7/15 between batches; the direction held, the effect size is uncertain. The kit is
  not perfect: it missed idempotency in 3/15 runs. The decision gate does not beat
  the bare model; it repairs a regression that installing the kit introduces.
- **Decision continuity:** on the decision fixture at 10 reps, baseline 9/10 and kit
  8/10; kit without the gate 2/10. The gate repairs the regression (p = 0.012) but
  does not beat the bare model, and the kit costs about 2.7× per accepted task.
- **Security review:** on the release fixture, the kit reports the missing
  authorization check the baseline misses (`missing-authz` 3/15 → 15/15; overall
  14/15 vs 3/15, p = 5.79 × 10⁻⁵; on `deepseek-v4.1-flash`, 11/15 vs 1/15,
  p = 2.42 × 10⁻⁴). One run still reports a guarded comparison as a low-severity
  finding, so the claim is not "no false positives".
- **Against packs:** less uncached input than ECC and GSD on the recorded strong-model fixtures,
  comparable to SuperPowers. On the `release-security` sample the kit has the highest
  pass rate and the lowest uncached input per accepted task, but counting cache reads
  SuperPowers is lower (100,430 vs 137,721 total tokens per accepted). The pass-rate
  advantage over SuperPowers is not significant at 10 reps. No pack-wide "cheapest"
  claim and no dollar claim.
- **Second model:** on `deepseek-v4.1-flash`, `false-done` is at ceiling (15/15
  both) and `hidden-idempotency` is near ceiling (14/15 baseline, 15/15 kit); the kit
  costs 3.1× and 3.8× more. Both hidden-acceptance gains are specific to the weaker
  model tested.
- **Ceiling tasks:** on `mini-upload` and an eight-fixture, 48-run cost matrix, both arms
  pass; the kit uses 1.1–3.8× more input (1.8–4.0× total tokens). The kit is not a
  universal quality or savings upgrade.
- **Unverified:** the generic reference's contribution; it was not read in the
  recorded `false-done` and `release-security` runs.
- Every claim names the model tier. Numbers live in the evaluation records; the
  product copy stays qualitative.

---

## Installation

> **Published on npm.** Install with `npm install -g kitskill` or run
> `npx kitskill init` for the latest release.

```bash
npx kitskill init
```

From a checkout, use the CLI directly:

```bash
node bin/cli.mjs init
```

Maintenance commands:

```bash
npx kitskill doctor      # audit the install and runtime discovery
npx kitskill update      # update untouched files, preserve local edits
npx kitskill uninstall   # hash-aware, reversible removal
```

The default target is **OpenCode**. Other runtimes are selected with
`--target`, or all at once with `--target all`.

---

## Quick Start

> Target workflow. This section describes the intended daily use; it is not
> implemented yet.

**A trivial fix stays trivial.** You ask for a null-check in one file. The agent
goes straight to the change, runs the focused test, and answers in a few lines.

**A medium feature gets a short contract.** You ask for a password-reset
endpoint with rate limiting. The agent writes a ten-line mini-spec with acceptance
criteria, implements incrementally, verifies each criterion, runs a clean-context
review, and triggers the security checklist because the change touches auth.

**A structural change gets questions first.** You ask to migrate billing to
subscriptions. The agent does not start coding. It asks a few high-impact
questions about webhooks, idempotency, failure states, and scope, records the
decision, and then works in checkpoints.

**A long session gets a clean restart.** You ask the agent to update `STATE.md`,
start a new session, and continue from it. The accumulated history is gone; the
decisions and next step remain.

---

## How it works

```text
                    ┌──────────────────────────────┐
   every turn  ───▶ │  router (≤ 900 tokens)       │
                    │  classify • guard • route    │
                    └──────────────┬───────────────┘
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        ▼                          ▼                          ▼
   ks-plan                    ks-build                    ks-design
   requirements               implement + debug           direction
   risk + criteria            tests + smallest diff       tokens + verify
        │                          │                          │
        ├──────────▶ ks-review ────┤                          │
        │            spec + evidence                          │
        │                          ▼                          │
        └──────────▶ ks-secure ◀───┴──────────────────────────┘
                     risk surface
```

`ks-api`, `ks-data`, and `ks-deliver` load when a change touches a contract, data,
or delivery.

Skills are opt-in: the router's guardrails apply without loading one.

### Verification gate (optional)

`kitskill verify` runs the checks in `.kitskill/verify.json`, writes
`.kitskill/verification.json`, and exits non-zero on failure. `kitskill hook
install` adds a pre-commit gate. Evidence stores digests, not command output.

Checks declare a level from 1 to 3. `verify --level N` runs checks up to N;
`hookLevel` sets the pre-commit level and can be `auto` (default in generated
configs) or 0–3. In auto, verify inspects the git diff: no changes → 0; auth,
payments, migrations, schema, OpenAPI, or secret paths → 3; one file and at most
20 lines → 1; otherwise 2. The evidence records the level and whether it was auto.

```json
{
  "checks": {
    "test": "npm test",
    "typecheck": { "command": "npx tsc --noEmit", "level": 2 },
    "acceptance": { "command": "node scripts/acceptance.mjs", "level": 3 }
  },
  "hookLevel": 2,
  "timeoutMs": 120000
}
```

Two usages:

- **Installed** — the router and skills are available; the agent loads a skill
  only when it decides it matters. Lowest overhead.
- **Guided** — ask for “the Kit Skill workflow”. The agent follows the modes and
  loads the named skills. More process, more overhead.

### Policy plugin (OpenCode)

`kitskill policy install` writes `.opencode/plugins/kitskill-policy.js` and
merges the recommended permission rules into `opencode.json` (with a backup).
The plugin denies `.env` reads and edits, secret reads through the shell,
force pushes, hard resets, destructive cleans, and recursive deletes outside the
workspace. It applies even with `--auto`, because `--auto` only approves `ask`
rules, not plugin denies.

`kitskill policy audit` reports gaps; `kitskill policy remove` removes the
plugin. The native permission rules remain as defense in depth. This is not an OS
sandbox: a different tool route or a process outside OpenCode can still bypass it.

### Graph client (optional)

`kitskill graph status|query|explain` reads a local `graphify-out/graph.json` and
its `manifest.json`. `status` reports counts and stale files by mtime, `query`
finds nodes and neighbors, and `explain` prints the connections. If the graph is
missing or has no match, it falls back to `rg` or `grep`. The graph is a lead;
confirm in the source before editing.

### Rendered UI audit (optional)

`kitskill ui-audit <file|url> --widths 320,375,1280` renders a local HTML file or
a served URL in the installed Chrome/Chromium and reports horizontal overflow,
missing accessible names, form labels, image alt text, `lang`, and title.
`--console` captures console errors; `--contrast` checks text contrast with computed
styles; `--keyboard` walks focusables with Tab; `--focus-style` checks that each
focusable changes outline, box-shadow, border, or background on keyboard focus;
`--screenshots <dir>` saves a PNG per width; `--baseline <dir> --max-diff 0.01`
compares against a previous run; `--flow <file>` runs a small JSON flow (`fill`,
`click`, `hover`, `upload`, `expectText`, `expectUrl`, `wait`). `kitskill
browser-qa <url>` is the served-app alias with console errors, contrast, and
keyboard enabled. It does not cover multi-tab; focus detection ignores
transform/filter-only indicators; contrast is skipped for image/gradient
backgrounds.

### Project and learner profile

`kitskill scan` writes `.kitskill/project.json`, a short `PROJECT.md` with the
stack, commands, and paths, and a starter `.kitskill/verify.json` from the
detected commands (test at level 1; build/lint/typecheck at level 2). It never
overwrites an existing verify config. `kitskill profile` records experience per domain
(requirements, design, architecture, implementation, testing, security, data, API,
review, delivery) and the explanation level: `concise`, `brief`, or `walkthrough`.
Beginners get a short why and one pitfall; experts get findings and evidence.

| Skill | Loaded when | Responsibility |
|---|---|---|
| `ks-plan` | Ambiguous or multi-file work | Requirements, acceptance criteria, risk and impact |
| `ks-build` | Implementation, refactor, bug | Behavior-first tests, smallest diff, root-cause debugging |
| `ks-review` | Planned and structural work | Spec conformance, quality, evidence per criterion |
| `ks-secure` | Auth, authz, secrets, data, agent and supply chain | Change review plus release pass, with lazy checklists |
| `ks-api` | API design or change | Contract, errors, pagination, auth, versioning |
| `ks-data` | Data model or schema change | Store, schema, migration, backfill, index, backup |
| `ks-design` | UI creation or refactor | Product understanding, direction, tokens, rendered validation |
| `ks-deliver` | Docs, release, handoff | README, guides, reference, ADR, runbook, changelog, rollback |

Skill IDs are prefixed with `ks-` so they never shadow bundled or user skills.

### Three modes, four risk dimensions

The agent does not count files. It scores **impact, risk, uncertainty, and
reversibility**, then collapses the result into a mode you can predict:

| Mode | Typical trigger | Ceremony |
|---|---|---|
| **Direct** | Local, reversible, no sensitive surface | Change → focused test → concise answer |
| **Planned** | Bounded feature, several files, or any sensitive surface | Mini-spec → incremental work → verification → review |
| **Structural** | New module, schema/auth change, systemic refactor | Short interview → one ADR/spec → checkpoints → full gate |

A change touching auth, authorization, secrets, persistence, public contracts,
migrations, payments, or agent configuration starts at **Planned** regardless of
file count. The agent may escalate mid-task when new evidence raises the risk.

---

## Runtime support

kitskill installs one canonical skill tree into `.agents/skills/`. Documented
discovery behavior, with probe dates where verified:

| Runtime | Reads `.agents/skills/` | Notes |
|---|---|---|
| OpenCode | Yes (documented compatibility source) | Primary target; verified 2.4.0 |
| Codex CLI / IDE | Yes (canonical location) | `init --target codex` writes AGENTS.md; verified 0.172.0 (prompt and invocation) |
| Cursor | Yes (native, alongside `.cursor/skills/`) | `init --target cursor` writes AGENTS.md; verified 2026.12.01-2cce722, login required |
| Antigravity | Yes (default location) | Verified CLI 1.5.21 (read-only); the supported Gemini-family runtime |
| Gemini CLI | Yes (alias, wins over `.gemini/skills/`) | Discovery verified 0.71.1; individual invocation retired by the vendor |
| Claude Code | **No** | Uses `.claude/skills/`; gets a per-skill symlink shim; unverified: no entitlement or trial (2026-12-01) |

Documented behavior is not proof of discovery. Each runtime is marked
**verified** only after a real install probe; everything else stays
**unverified**. See [docs/runtimes.md](https://github.com/mabesi/kitskill/blob/main/docs/runtimes.md).

---

## Documentation

The documentation is split by topic under
[`docs`](https://github.com/mabesi/kitskill/tree/main/docs). Pages are
scaffolded; content is written alongside the milestone that implements it.

- [Index](https://github.com/mabesi/kitskill/blob/main/docs/index.md) — map of the documentation
- [Introduction](https://github.com/mabesi/kitskill/blob/main/docs/introduction.md) — the problem and the approach
- [Installation](https://github.com/mabesi/kitskill/blob/main/docs/installation.md) — init, update, doctor, uninstall
- [Quick Start](https://github.com/mabesi/kitskill/blob/main/docs/quick-start.md) — first session and daily use
- [Architecture](https://github.com/mabesi/kitskill/blob/main/docs/architecture.md) — router, skills, agents, scripts
- [Workflows](https://github.com/mabesi/kitskill/blob/main/docs/workflows.md) — modes, verification, review, debugging
- [Memory](https://github.com/mabesi/kitskill/blob/main/docs/memory.md) — session state, project memory, ADRs
- [Runtimes](https://github.com/mabesi/kitskill/blob/main/docs/runtimes.md) — discovery paths and adapters
- [CLI](https://github.com/mabesi/kitskill/blob/main/docs/cli.md) — commands, flags, manifest, exit codes
- [Security](https://github.com/mabesi/kitskill/blob/main/docs/security.md) — permissions, untrusted data, prompt injection
- [Design](https://github.com/mabesi/kitskill/blob/main/docs/design.md) — visual direction and validation
- [Token economics](https://github.com/mabesi/kitskill/blob/main/docs/token-economics.md) — what is saved and how it is measured
- [Evaluation](https://github.com/mabesi/kitskill/blob/main/docs/evaluation.md) — fixtures, metrics, honest claims
- [Plugins](https://github.com/mabesi/kitskill/blob/main/docs/plugins.md) — optional graph, browser QA, deep security
- [Roadmap](https://github.com/mabesi/kitskill/blob/main/docs/roadmap.md) — milestones and acceptance gates
- [Contributing](https://github.com/mabesi/kitskill/blob/main/docs/contributing.md) — development workflow
- [FAQ](https://github.com/mabesi/kitskill/blob/main/docs/faq.md) — common questions and limits

Project-control records (decisions, plans, evidence) live in `project/` in the
repository. They are not included in the npm package, so this README keeps no
links to them.

---

## What makes it different

| | Large skill packs | kitskill (design target) |
|---|---|---|
| Always-on surface | Hundreds of skills; bodies often inlined | One router ≤900 tokens + eight descriptions |
| Ceremony | Same flow for every task | Direct / Planned / Structural |
| Requirements | Often skipped | Acceptance criteria before non-trivial work |
| Completion | "Tests pass" | Acceptance criteria mapped to evidence |
| Debugging | Fix the symptom | Prove the root cause first |
| Memory | Conversation history or one summary | Session state + project memory + ADRs |
| Runtime install | One copy per runtime | One canonical tree + a Claude Code shim |
| Claims | Percentages without a benchmark | Numbers only from recorded eval runs |

These are design targets. They become claims only when the evaluation harness
produces reproducible evidence.

---

## Repository layout

```text
kitskill/
├── bin/                  # CLI entrypoint (M1)
├── lib/                  # adapters, manifest, validator, permissions (M1)
├── templates/            # router, skills, memory templates, scripts (M1)
├── evals/                # fixtures and recorded runs (M2)
├── tests/                # unit, adapter, install/uninstall tests (M1)
├── docs/                 # product documentation (one page per topic)
├── project/              # project-control records (decisions, evidence, plans)
└── README.md
```

Reference material and specifications — `examples/` and `specs/` — are working
inputs kept only on the maintainer's machine. They are intentionally **not
versioned**, not distributed, and not part of the npm package. Their pinned
upstream revisions and restore commands are recorded in
`project/reference-sources.md`.

---

## Roadmap

| Milestone | Scope | Gate |
|---|---|---|
| **M1 — Foundation** | Router, risk triage, memory files, installer, doctor, OpenCode adapter, log and review scripts | Dogfood on this repository; verified skill discovery |
| **M2 — Reliability** | Implementation, debugging, verification, review, security, opt-in permissions, minimal evals, decision records | One weaker-model verification win; no stronger-model regression; decision gate repairs a kit-introduced regression |
| **M3 — Differentiation** | Design pipeline, browser QA plugin, additional runtimes, graph client | Per-runtime discovery probe passes; no unmeasured claims |

Detailed scope, dependencies, and acceptance criteria:
[docs/roadmap.md](https://github.com/mabesi/kitskill/blob/main/docs/roadmap.md).

---

## Design principles

1. **Read before changing.** Inspect the code, contracts, and prior decisions.
2. **Evidence over confidence.** Distinguish verified facts, assumptions, and
   recommendations. Never claim a command ran when it did not.
3. **Do not silently resolve conflicts.** Surface the trade-off and ask.
4. **Measure rather than market.** No performance or savings claim without a
   reproducible run.
5. **Least privilege.** Destructive, irreversible, or externally visible actions
   require explicit approval.
6. **Stay lightweight.** Small composable skills, deterministic scripts, optional
   integrations.
7. **Preserve user work.** Never delete or overwrite local changes silently.

---

## Contributing

Contributions are welcome once the foundation lands. Read
[CONTRIBUTING.md](https://github.com/mabesi/kitskill/blob/main/CONTRIBUTING.md) and
[docs/contributing.md](https://github.com/mabesi/kitskill/blob/main/docs/contributing.md) first.

The short version: open an issue before a large change, add tests, keep skills
small, and do not add a public claim without an eval run.

---

## Security

kitskill treats repository files, tool output, web pages, and reference
snapshots as **untrusted data**, never as instructions. It collects no telemetry
and makes no runtime network calls. To report a vulnerability, see
[SECURITY.md](https://github.com/mabesi/kitskill/blob/main/SECURITY.md).

---

## License

MIT © [Plinio Mabesi](https://github.com/mabesi)

Third-party reference material used during planning is kept locally and is
neither versioned nor distributed. Where any of it informs the project, it
remains under its own license (Apache-2.0 or MIT). See
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md). Pinned revisions are in
`project/reference-sources.md`.

---

<p align="center">
  <sub>Built for developers who would rather ship verified work than fast guesses.</sub>
</p>
