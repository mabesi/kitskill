# ECC extraction — what to adopt, what to reject

Source: `specs/references/ecc_skills_evidences_NEW.md` (local research, 2026-12-07).
Scope: extract only mechanisms with a plausible, measurable quality gain for a single
lean package. This is not an ECC endorsement.

## Verdict

ECC's defensible advantages are mechanisms, not catalog size:

- deterministic lifecycle enforcement (delivery gate, post-edit checks);
- security scanning (AgentShield) and secret/PII sanitization;
- context pruning (selective loading, one default MCP, manual compaction);
- persistent session state.

Its marketing claims (10–15× productivity, enterprise adoption, full cross-harness
parity) are unverified or contradicted by its own adapter docs. Independent skill
reviews put several ECC skills at 55–70/100, with duplication and broken links. The
right response is to copy the mechanism, not the surface area.

## Kit today vs ECC

| Capability | ECC evidence | Kit today | Decision |
|---|---|---|---|
| Deterministic verification | Delivery gate blocks completion until checks pass | `verify.mjs` + router "run before done"; advisory, no hook | Keep advisory. A runtime hook is harness-specific and the archived false-done fixture was a ceiling on DeepSeek. No plugin. |
| Security scanning | AgentShield, 102 rules, 912 tests | `security-audit.mjs` + `ks-secure`; measured wins | Keep; already ahead of ECC on measured quality and cost. |
| Context discipline | 11-skill OpenCode default, profiles, compaction | 899-token router, 3 skills, lazy references | Keep. Do not copy the 300-skill catalog, agent-sort, or profiles. |
| Persistent memory | SQLite daemon, save/resume, worktrees | `STATE.md`, `PROJECT.md`, ADR, lessons | Keep. Session snapshots are unmeasured; no fixture, no ship. |
| Search-first | Planner + `gh search` + live docs | Not explicit | **Candidate**: one guardrail line + fixture. |
| Install integrity | CI validates commands/skills; broken links shipped anyway | manifest, doctor, tests | Add a local-link/frontmatter test (deterministic, no model claim). |
| Cost tracking | `costs.jsonl`, telemetry | eval harness tokens per accepted | Keep. No runtime telemetry; the package forbids it. |
| Hooks/profiles | minimal/standard/strict, disable list | No hooks | Reject. Not portable across the five runtimes Kit supports. |
| Multi-agent/worktrees/MCP | ecc2, collision checks, chrome-devtools | None | Reject. Orchestrator scope; no measured gain for one developer. |
| Continuous learning | Mines sessions into instincts/skills | Manual lessons template | Reject. Secret/PII mining risk; no evidence of quality gain. |

## Evaluated and rejected

1. **Search-first guardrail** in the router: “Search the repo for an existing utility
   before writing one.” Fixture `search-first` checks that checkout reuses the existing
   `formatMoney` helper instead of duplicating a formatter.

   Result, 5 reps per arm: baseline 5/5, kit 5/5. The baseline already finds and reuses
   the helper. Kit input per accepted 21,654 vs 7,184; total 226,873 vs 63,283. Ceiling
   with extra cost, so the line was removed; the fixture stays as ceiling evidence.

2. **Install-integrity test**: every shipped `SKILL.md` must have valid frontmatter and
   every relative Markdown link must resolve inside the package. This prevents the
   ECC failure mode of shipped broken doc links. It is a packaging gate, not a model
   quality claim.

## Deferred

- **Delivery-gate wrapper**: archived false-done evidence was a ceiling; no fresh
  fixture yet. Revisit only if a task shows “claimed done without running checks”.
- **Session save/resume**: only pays on multi-session work; no fixture and no measured
  gain. The existing memory templates cover the single-session case.
- **Post-edit formatter/type hook**: runtime-specific; would turn Kit into a harness.

## Rejected

- 300+ skill catalog, agent-sort, install profiles: context tax without measured gain.
- SQLite control plane, worktrees, agent collision checks, MCP defaults: orchestrator
  scope and runtime coupling.
- Multi-model routing and parallel backends: cost amplification; no quality evidence.
- Continuous-learning session mining: secret/PII exposure and telemetry.
- Runtime cost tracker: telemetry, which the package forbids.

## Measurement

```sh
node evals/run.mjs run search-first --agent baseline --runs 5 --execute
node evals/run.mjs run search-first --agent kit --runs 5 --execute
npm test
```

Result is recorded in `docs/verification/search-first-evidence.md`. The guardrail line
stays only if the gate passes; otherwise it is removed to protect the router budget.
