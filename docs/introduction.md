<sub><a href="./index.md">Documentation portal</a> / Introduction</sub>

# Introduction

AI coding agents are fast, compliant, and confidently wrong. They edit before they
understand, fix symptoms instead of causes, declare completion without evidence, and
produce interfaces with no design intent. Large skill packs try to help by loading
hundreds of instructions, which makes the context problem worse.

Kit Skill takes the opposite approach: a small router, three procedures loaded on
demand, deterministic scripts, and a completion rule based on evidence.

## What it changes

- **Triage:** risk, impact, uncertainty, and reversibility decide the ceremony.
- **Requirements:** a short contract before non-trivial work.
- **Implementation:** behavior-first tests and the smallest correct diff.
- **Debugging:** prove the cause before changing code.
- **Verification:** every acceptance criterion maps to evidence.
- **Review:** spec conformance and quality over the full working tree.
- **Security:** checks triggered by the surface the change touches.
- **Design:** product model, a deliberate direction, and a written contract.
- **Delivery:** a complete handoff, runbook, or onboarding when the prompt omits the
  section list.
- **Memory:** session state, durable facts, and decisions kept separate.

Plan, review, test, build, API, and data rules are part of the router. They were
measured, then merged when they did not justify a separate skill.

## What it is not

- Not a framework or an agent harness.
- Not a code-graph engine.
- Not a deployment or publishing tool.
- Not a replacement for tests, review, or human judgment.

## Design principles

1. Read before changing.
2. Evidence over confidence.
3. Surface conflicts instead of silently resolving them.
4. Measure rather than market.
5. Least privilege.
6. Stay small.
7. Preserve user work.

## Who it is for

Solo developers and small teams working on small and medium projects, who want fewer
wrong turns without adopting a large process.

## Status

`0.3.0-alpha.1` is published under the `next` tag; `latest` remains `0.2.2`. The
security and delivery skills carry narrow measured claims. `ks-design` is installed by
owner decision and has no measured visual-quality claim.
---

<p align="center">
  <a href="./index.md">← Documentation portal</a> · <a href="./installation.md">Installation →</a>
</p>
