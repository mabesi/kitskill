# Minimal deterministic harness — extraction for Kit

Source: `specs/references/ecc_gsd_sp_comparative_NEW.md` (local research, 2026-12-07).
Scope: extract only qualities that fit a single lean package and can be measured. The
document proposes an MDH (Minimal Deterministic Harness); this note separates what Kit
already has, what is worth testing, and what is out of scope.

## Evidence caveats

- No independent, standardized benchmark compares Superpowers, GSD, and ECC on the same
  repositories with audited cost telemetry.
- Token multipliers (“6×”, “8×”) come from forum reports and video titles without a
  reproducible method.
- GSD had a governance and supply-chain rupture in June 2026; the legacy npm package is
  discontinued. The active continuation is `open-gsd/gsd-core`.
- The MDH’s “83.3% fewer cold starts / 93.8% fewer LLM reviews” is a structural count
  for one hypothetical 8-task feature, not a measured quality result.

## MDH components vs Kit

| MDH component | Origin | Kit today | Decision |
|---|---|---|---|
| Deterministic Stop gate (delivery-gate) | ECC | `verify.mjs` is advisory; no runtime hook | **Reject for now.** Hooks are harness-specific; Kit supports five runtimes. Archived false-done evidence was a ceiling on DeepSeek. Revisit only with a failing fixture. |
| ≤12 resident skills, zero MCP by default | ECC OpenCode / MCP audit | 3 skills, 0 MCP, lazy references | Already implemented; keep. |
| Compact external state + wave batching | GSD + Superpowers | `STATE.md`, `PROJECT.md`, ADR, lessons; no wave orchestrator | **Defer.** The state files exist; wave orchestration is an orchestrator, a non-goal. No fixture shows a gain. |
| Per-phase model routing | GSD + ECC | None | **Reject.** Model/runtime concern, a non-goal; also fragile in OpenCode V2. |
| High-density skills, no duplication | Tessl top skills | Compact bodies, references externalized | **Implement guard:** skill-body density budget test. |
| XML plans | GSD | Markdown plan with acceptance criteria | **Reject.** No evidence for DeepSeek; XML adds ceremony without a measured gain. |
| Anti-rationalization red flags | Superpowers | Stop conditions + “no done without evidence” | **Reject as prose.** Prompt-only tables were not measured to help; the baseline is already disciplined. |
| Brownfield map before coding | GSD | Router says read README/decisions; grep/glob | **Defer.** Search-first was a ceiling; mapping adds tokens without evidence. |
| One final semantic review of the diff | ECC / MDH | `review-packet` + Review section | Already implemented. |
| Atomic commit per task + scope guard | GSD / Superpowers | `scope-guard.mjs`; no commit orchestration | Keep scope guard; commit orchestration is out of scope. |
| Strategic compaction | ECC | `shrink-output` for tool output; no session compaction | **Defer.** No portable observation point; runtime-specific. |

## Implemented now

- **Skill density budget**: every `SKILL.md` must stay under 1,200 estimated tokens; every
  installed reference must exist; no reference file may be orphaned outside
  `SKILL_FILES`. This is the high-density principle from the MDH, enforced
  deterministically. Current bodies: `ks-deliver` 296, `ks-secure` 453, `ks-design`
  731 tokens.
- **Install integrity** (from the ECC analysis): valid frontmatter and relative links.

These are packaging guards, not model-quality claims.

## What would justify more

- A fixture where the baseline claims done with a failing check, so a deterministic gate
  has something to fix.
- A multi-session fixture where state loss causes rework, so session snapshots have a
  measured target.
- A brownfield fixture where the baseline duplicates an existing module despite grep,
  so a map has a measured target.

Without one of those, adding hooks, waves, model routing, XML, or a larger catalog only
raises the token floor. Kit’s competitive position is the opposite: fewer resident
instructions, zero MCP, deterministic scripts, and measured skills.

## Position

Kit already implements the low-cost half of the MDH: lean bootstrap, zero MCP,
progressive disclosure, compact skills, final diff review, scope guard, and security
scanning. The missing half is runtime enforcement and orchestration, which is a
different product (`ks-harness`), not this package.
