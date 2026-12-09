<sub><a href="./index.md">Documentation portal</a> / Roadmap</sub>

# Roadmap

| Milestone | Scope | Gate | Status |
|---|---|---|---|
| **M0 — Specification** | Spec and references | Review | done |
| **M1 — Core** | Router, installer, memory, verify, deterministic scripts | Tests, smoke install, doctor | done |
| **M2 — Skills** | One skill at a time, with a fixture and evidence | A measured gain or an owner decision | core + `ks-secure`, `ks-deliver`, `ks-design` |
| **M3 — Competition** | Compare against packs where there is a gain | Pass rate and cost per accepted task | done for the measured skills |
| **M4 — Pilot** | One participant; flow, clarity, rework | Protocol pass condition | deferred |
| **M5 — Release** | Docs, npm, GitHub, checklist | Release readiness | `0.3.0-alpha.1` published under `next`; stable pending |

## Current state

- Core: `init`, `doctor`, `update`, `uninstall`, eight scripts, memory templates.
- Skills: `ks-secure` and `ks-deliver` are narrow measured candidates; `ks-design` is
  installed by owner decision with no measured visual-quality claim.
- Plan, review, test, build, API, and data rules are in the router; no separate skills.
- Tests: 137 passing. CI green on Node 22 and 24.
- Published: `0.3.0-alpha.1` under `next`; `latest` remains `0.2.2`.

## M4 — pilot

The protocol is in [pilot/M4.md](./pilot/M4.md). The facilitator dry run passed
install, doctor, update, and uninstall. The pilot is deferred by the owner; a stable
release waits for it.

## M5 — release

Remaining before a stable release:

- M4 pilot with one participant.
- A second discriminating fixture for any skill that would carry a broader public
  claim.
- Explicit approval for the stable tag.

Done:

- Local and GitHub CI on Node 22/24.
- Packaged install, update, and uninstall smoke test.
- Design reference license review.
- npm publication under `next` with trusted publishing.

## Not planned

- A harness, runtime, model, or agent orchestrator.
- A graph engine or bundled SaaS.
- Telemetry or runtime network calls.
- Automatic deploy or publish.
- A skill that exists only to fill a catalog.
---

<p align="center">
  <a href="./evaluation.md">← Evaluation</a> · <a href="./index.md">Documentation portal</a> · <a href="./contributing.md">Contributing →</a>
</p>
