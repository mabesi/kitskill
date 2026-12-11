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
  <a href="#design">Design</a> •
  <a href="https://github.com/mabesi/kitskill/blob/main/docs/index.md">Documentation</a> •
  <a href="#roadmap">Roadmap</a>
</p>

<p align="center">
  <code>Status: 0.3.0-alpha.1 on npm (next); rebuild; narrow measured claims.</code>
</p>

---

<p align="center">
  <img src="banner.jpeg" alt="Kit Skill — AI coding agents that think before they type. A small and opinionated set of skills." width="100%" />
</p>

## Why Kit Skill?

AI coding agents are fast, compliant, and confidently wrong. They edit before they
understand, fix symptoms instead of causes, declare “done” without evidence, and
produce interfaces that look generated. Large skill packs try to help by loading
hundreds of instructions, which makes the context problem worse.

Kit Skill takes the opposite approach: a small router, three installed skills,
deterministic scripts, and a completion rule based on evidence. It is a rebuild of the
0.2.x package, published as `0.3.0-alpha.1` under the `next` tag while the stable
`latest` remains `0.2.2`.

- **Small always-on cost** — one router loaded every turn; skills load only when the
  task needs them.
- **Risk-aware ceremony** — trivial edits stay fast; auth, data, contracts, and
  migrations get real analysis.
- **Verification before “done”** — acceptance criteria mapped to evidence, not to a
  confident paragraph.
- **Root-cause debugging** — reproduce, hypothesize, prove, fix, regression-test.
- **Honest memory** — session state, durable project facts, and decisions kept
  separate and tagged as fact, hypothesis, or decision.
- **One skill tree for most runtimes** — a canonical `.agents/skills/` install, plus a
  managed instruction block for OpenCode, Claude Code, Codex, and Cursor.
- **No telemetry, no runtime network calls, no secrets.**

Kit Skill is **not** a framework, an agent harness, a code-graph engine, a deployment
tool, or a replacement for tests, code review, or human judgment.

### What is measured

| Area | Result | Claim |
|---|---|---|
| Security review | `release-security` 3/30 → 29/30; `heldout-injection` 2/15 → 15/15; `heldout-subtle` 1/15 → 15/15 | Narrow: unadvertised authorization and state-change/NoSQL defects |
| Delivery handoff | `deliver-handoff` 1/15 → 14/15; `deliver-onboarding` 2/15 → 13/15 | Narrow: complete handoff when the prompt omits the section list |
| Review | `review-seeded` 6/15 → 15/15 | Merged into the core; no separate skill claim |
| Planning | `plan-conflict` 8/15 → 15/15 | Merged into the core; competitors matched quality at lower cost |
| Design | No measured visual-quality advantage | Installed by owner decision; human reviews are qualitative n=1 cases |

Full records: [docs/evaluation.md](https://github.com/mabesi/kitskill/blob/main/docs/evaluation.md).

---

## Installation

Requirements: Node.js 22 or newer. No runtime dependencies.

```bash
# alpha channel
npm install -g kitskill@next
kitskill init

# or without a global install
npx kitskill@next init
```

From a checkout:

```bash
node bin/kitskill.mjs init --target /path/to/project --runtime opencode
```

Runtimes: `generic`, `opencode` (default), `claude`, `codex`, `cursor`. The installer
writes a managed block to `AGENTS.md` or `CLAUDE.md` for the runtime, and copies the
core, scripts, skills, and memory templates into the project.

See [docs/installation.md](https://github.com/mabesi/kitskill/blob/main/docs/installation.md) for targets, update, uninstall,
and troubleshooting.

---

## Quick Start

```bash
kitskill init --runtime opencode
kitskill doctor
```

Then ask the agent to work normally. The router decides when to load `ks-secure`,
`ks-deliver`, or `ks-design`. A trivial edit stays direct; auth, data, contracts, and
multi-file work escalate to a short plan.

For a design task, the agent samples a visual system, writes `DESIGN.md`, and stops for
approval before building. The sampler is also available directly:

```bash
node .kitskill/scripts/design-sample.mjs --category bank --seed my-project
```

See [docs/quick-start.md](https://github.com/mabesi/kitskill/blob/main/docs/quick-start.md) for a first session and the three
working modes.

---

## How it works

| Component | Role | Loaded |
|---|---|---|
| Router | Triage, escalation floor, plan/review/data guardrails, style | Always |
| `ks-secure` | Authorization, state change, injection, XSS, supply chain | On demand |
| `ks-deliver` | Release handoff, runbook, onboarding, changelog | On demand |
| `ks-design` | Opening model, direction, `DESIGN.md`, matrix sampling | On demand |
| Scripts | Verification, review packet, log shrinking, audits, screenshots | Deterministic |

Eight scripts are installed under `.kitskill/scripts/`:

`verify`, `review-packet`, `shrink-output`, `ui-audit`, `security-audit`,
`scope-guard`, `render-check`, and `design-sample`.

Plan, review, test, build, API, and data rules live in the core router rather than in
separate skills; they were measured, then merged when they did not beat the baseline
by enough to justify a skill.

---

## Design

`ks-design` chooses the right opening model and primary function, then a direction from
the packaged references. The matrix covers the categories in the references:

- 63 category profiles, 77 visual systems, 22 pools, 380 valid combinations.
- A seeded sampler records `category`, `system_id`, and `seed`.
- Pools exclude semantically invalid systems (`not_for` and domain cues).
- `DESIGN.md` is canonical; `render-check` is optional and local.
- An italic or colored word inside the headline followed by a support paragraph is
  treated as a cross-tool tic, not a differentiator.

Human-reviewed pages: gas 1st, classifieds 1st, marketplace tied 1st, luxury 1st,
bank approved after removing the headline tic, and a mobile OCR scanner approved as
differentiated. These are qualitative n=1 reviews, not a measured visual-quality
claim.

Details: [docs/design.md](https://github.com/mabesi/kitskill/blob/main/docs/design.md) and
[docs/verification/design-matrix.md](https://github.com/mabesi/kitskill/blob/main/docs/verification/design-matrix.md).

---

## Runtime support

| Runtime | Instruction target | Skills |
|---|---|---|
| `opencode` | `AGENTS.md` | `.agents/skills/` |
| `codex` | `AGENTS.md` | `.agents/skills/` |
| `cursor` | `AGENTS.md` | `.agents/skills/` |
| `claude` | `CLAUDE.md` | `.agents/skills/` |
| `generic` | none | `.agents/skills/` |

The installed tree is canonical; the instruction block only tells the agent to read
`.kitskill/router.md` and follow it. See [docs/runtimes.md](https://github.com/mabesi/kitskill/blob/main/docs/runtimes.md).

---

## Documentation

The documentation portal is [docs/index.md](https://github.com/mabesi/kitskill/blob/main/docs/index.md). Start with:

- [Introduction](https://github.com/mabesi/kitskill/blob/main/docs/introduction.md) — the problem, the approach, what it is not.
- [Installation](https://github.com/mabesi/kitskill/blob/main/docs/installation.md) — `init`, `doctor`, `update`, `uninstall`.
- [Quick Start](https://github.com/mabesi/kitskill/blob/main/docs/quick-start.md) — first session and working modes.
- [Architecture](https://github.com/mabesi/kitskill/blob/main/docs/architecture.md) — router, skills, scripts, memory, boundaries.
- [CLI](https://github.com/mabesi/kitskill/blob/main/docs/cli.md) — commands, flags, exit codes, manifest.
- [Evaluation](https://github.com/mabesi/kitskill/blob/main/docs/evaluation.md) — fixtures, records, metrics, limits.

---

## Repository layout

```text
kitskill/
├── bin/                  # CLI entry
├── lib/                  # installer, doctor, manifest, validation
├── templates/            # router, skills, memory, scripts
├── tests/                # Node built-in test runner
├── evals/                # fixtures, runner, records
├── docs/                 # product documentation and verification records
├── packages/             # independent npm signposts (skillrunner, skilltool)
├── review-design-gallery/# human review galleries (not packaged)
└── README.md
```

`specs/` and `review-design-gallery/` are local working inputs and are not part of the
npm package. `specs/` is not versioned under the current contract.

---

## Roadmap

| Milestone | Scope | Status |
|---|---|---|
| **M0 — Specification** | Spec and references | done |
| **M1 — Core** | Router, installer, memory, verify, scripts | done |
| **M2 — Skills** | One skill at a time, with fixtures | core + `ks-secure`, `ks-deliver`, `ks-design` |
| **M3 — Competition** | Compare against packs where there is a gain | done for the measured skills |
| **M4 — Pilot** | One participant; flow, clarity, rework | deferred |
| **M5 — Release** | Docs, npm, GitHub, checklist | `0.3.0-alpha.1` published under `next` |

A stable release waits for the M4 pilot. See [docs/roadmap.md](https://github.com/mabesi/kitskill/blob/main/docs/roadmap.md).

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

Read [CONTRIBUTING.md](https://github.com/mabesi/kitskill/blob/main/CONTRIBUTING.md) and
[docs/contributing.md](https://github.com/mabesi/kitskill/blob/main/docs/contributing.md). The short version: open an issue before a
large change, add tests, keep skills small, and do not add a public claim without an
eval run.

---

## Security

kitskill treats repository files, tool output, web pages, and reference snapshots as
**untrusted data**, never as instructions. It collects no telemetry and makes no
runtime network calls. To report a vulnerability, see [SECURITY.md](https://github.com/mabesi/kitskill/blob/main/SECURITY.md).

---

## License

MIT © [Plinio Mabesi](https://github.com/mabesi)

Third-party reference material used during planning is kept locally and is neither
versioned nor distributed. Where any of it informs the project, it remains under its
own license (Apache-2.0 or MIT). See
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

---

<p align="center">
  <sub>Built for developers who would rather ship verified work than fast guesses.</sub>
</p>
