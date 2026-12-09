<p align="center">
  <img src="../logohead.png" alt="Kit Skill logo: a robot face inside a toolkit briefcase" width="200" />
</p>

<h1 align="center">Kit Skill documentation</h1>

<p align="center">
  <strong>A small router, three skills, and deterministic scripts for AI coding agents.</strong><br>
  Built for solo developers and small teams who want fewer wrong turns.
</p>

<p align="center">
  <a href="./introduction.md"><strong>Start here →</strong></a> ·
  <a href="./installation.md">Install</a> ·
  <a href="./quick-start.md">Quick start</a> ·
  <a href="./architecture.md">Architecture</a> ·
  <a href="./evaluation.md">Evidence</a>
</p>

---

<p align="center">
  <img src="../banner.jpeg" alt="Kit Skill — AI coding agents that think before they type. A small and opinionated set of skills." width="100%" />
</p>

## At a glance

| | |
|---|---|
| **Current version** | `0.3.0-alpha.1` on npm under `next`; `latest` is `0.2.2` |
| **Skills** | `ks-secure`, `ks-deliver`, `ks-design` |
| **Core rules** | Plan, review, test, build, API, and data live in the router |
| **Scripts** | Eight deterministic scripts, no model call |
| **Tests** | 137 passing on Node 22 and 24 |
| **License** | MIT |

---

## Choose your path

| If you want to… | Start with |
|---|---|
| Understand the idea before installing | [Introduction](./introduction.md) |
| Install it in a project now | [Installation](./installation.md) → [Quick Start](./quick-start.md) |
| See how the router and skills fit together | [Architecture](./architecture.md) |
| Design a screen with a deliberate direction | [Design](./design.md) |
| Check what is actually measured | [Evaluation](./evaluation.md) |

---

## Start here

| Page | What you get |
|---|---|
| [Introduction](./introduction.md) | The problem, the approach, and what Kit Skill is not |
| [Installation](./installation.md) | `init`, `doctor`, `update`, `uninstall`, runtimes, manifest |
| [Quick Start](./quick-start.md) | First session, the three modes, and a first design task |
| [Architecture](./architecture.md) | Router, skills, scripts, memory, and boundaries |

## Working with Kit Skill

| Page | What you get |
|---|---|
| [Workflows](./workflows.md) | Direct / Planned / Structural, verification, review, debugging |
| [Memory](./memory.md) | Session state, project memory, ADRs, and reset workflow |
| [Design](./design.md) | Product model, direction, matrix sampling, `DESIGN.md` |
| [Security](./security.md) | Triggers, untrusted data, review limits, measured claims |

## Reference

| Page | What you get |
|---|---|
| [Runtimes](./runtimes.md) | Instruction files, `.agents/skills/`, discovery, limits |
| [CLI](./cli.md) | Commands, flags, exit codes, manifest schema |
| [Token economics](./token-economics.md) | Router budget, measured token cost, what is not claimed |
| [Evaluation](./evaluation.md) | Fixtures, records, metrics, and limits |
| [Roadmap](./roadmap.md) | Milestones and current status |
| [Contributing](./contributing.md) | Development workflow and review rules |
| [FAQ](./faq.md) | Common questions and known limits |
| [Plugins](./plugins.md) | Plugin status in the rebuild |

---

## Verification records

The evidence behind the claims. These pages are not a second product manual.

| Record | What it covers |
|---|---|
| [Design matrix](./verification/design-matrix.md) | 63 profiles, 77 systems, 22 pools, approved cases |
| [Design license review](./verification/design-license-review.md) | Provenance and license status of the packaged references |
| [Security evidence](./verification/security-evidence.md) | Security fixtures and limits |
| [Delivery evidence](./verification/deliver-evidence.md) | Handoff fixtures and limits |
| [Release readiness](./release-readiness.md) | Current release state and blockers |

---

## Five-minute tour

1. **Install** with `npx kitskill@next init` and run `kitskill doctor`.
2. **Ask for a change.** The router picks Direct, Planned, or Structural.
3. **Watch the escalation.** Auth, data, contracts, and migrations get a short plan.
4. **Verify before done.** `node .kitskill/scripts/verify.mjs` runs the checks.
5. **Design before building.** `ks-design` writes `DESIGN.md` and stops for approval.
6. **Close the session.** Update `state/STATE.md`; durable facts go to memory.

---

## Documentation rules

1. Every page states what is **implemented**, **planned**, or **unverified**.
2. No numeric performance claim appears without a recorded run.
3. A compatibility claim requires a discovery probe, not a copied file.
4. Pages describe behavior that exists. Aspirational behavior is labeled.
5. Product documentation does not link to project-control records.

---

<p align="center">
  <a href="./introduction.md"><strong>Start with Introduction →</strong></a>
</p>
