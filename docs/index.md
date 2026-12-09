# Kit Skill documentation

<p align="center">
  <img src="../logohead.png" alt="Kit Skill logo" width="180" />
</p>

Kit Skill is a small router, three installed skills, and deterministic scripts for AI
coding agents. This portal is the entry point for the product documentation.

## Start here

| Page | What it covers |
|---|---|
| [Introduction](./introduction.md) | The problem, the approach, and what Kit Skill is not |
| [Installation](./installation.md) | `init`, `doctor`, `update`, `uninstall`, targets, manifest |
| [Quick Start](./quick-start.md) | First session, the three modes, and a first design task |
| [Architecture](./architecture.md) | Router, skills, scripts, memory, and boundaries |

## Working with Kit Skill

| Page | What it covers |
|---|---|
| [Workflows](./workflows.md) | Direct / Planned / Structural, verification, review, debugging |
| [Memory](./memory.md) | Session state, project memory, ADRs, and reset workflow |
| [Design](./design.md) | Product model, direction, matrix sampling, `DESIGN.md` |
| [Security](./security.md) | Triggers, untrusted data, review limits, and measured claims |

## Reference

| Page | What it covers |
|---|---|
| [Runtimes](./runtimes.md) | Instruction files, `.agents/skills/`, discovery, and limits |
| [CLI](./cli.md) | Commands, flags, exit codes, and manifest schema |
| [Token economics](./token-economics.md) | Router budget, measured token cost, and what is not claimed |
| [Evaluation](./evaluation.md) | Fixtures, records, metrics, and limits |
| [Roadmap](./roadmap.md) | Milestones and current status |
| [Contributing](./contributing.md) | Development workflow and review rules |
| [FAQ](./faq.md) | Common questions and known limits |
| [Plugins](./plugins.md) | Plugin status in the rebuild |

## Verification records

These pages are the evidence behind the claims. They are not a second product manual.

| Record | What it covers |
|---|---|
| [Design matrix](./verification/design-matrix.md) | Category profiles, visual systems, pools, approved cases |
| [Design license review](./verification/design-license-review.md) | Provenance and license status of the packaged references |
| [Security evidence](./verification/security-evidence.md) | Security fixtures and limits |
| [Delivery evidence](./verification/deliver-evidence.md) | Handoff fixtures and limits |
| [Release readiness](./release-readiness.md) | Current release state and blockers |

## Documentation rules

1. Every page states what is **implemented**, **planned**, or **unverified**.
2. No numeric performance claim appears without a recorded run.
3. A compatibility claim requires a discovery probe, not a copied file.
4. Pages describe behavior that exists. Aspirational behavior is labeled.
5. Product documentation does not link to project-control records.
