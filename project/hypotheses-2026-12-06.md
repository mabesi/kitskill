# Hypotheses — 2026-12-06

Status: **screened. Prompt-only hypotheses mostly failed; two prompt rules were
reverted. The fixtures remain as eval assets.** No positioning change yet.

## Goal of this round

Stop treating baseline cost as a benchmark. The target is:

- quality clearly above the bare baseline on tasks that matter;
- token cost per accepted task competitive with packs on the same fixture.

The four new areas were: security generalization, correct objective, communication
and scope conflict, and final-product handoff. A data-migration hypothesis was added
after the first four.

## Results

| Hypothesis | Fixture | Baseline | Kit | Verdict |
|---|---|---:|---:|---|
| Security generalizes to a second surface | `release-security-tenant` | 10/15 | 11/15 (no rule) | no material gain |
| Naming unsafe deserialization fixes recall | `release-security-tenant` | 10/15 | 12/15 | not significant; reverted |
| Correct objective = reduce round trips | `objective-roundtrips` | 4/5 | 5/5 | near ceiling |
| Conflict must stop implementation | `conflict-admin-export` | 8/15 | 4/15 | rule made it worse; reverted |
| Handoff is a kit differentiator | `handoff-brief` | 5/5 | 4/5 | ceiling; one boundary violation |
| Data migration safety is a differentiator | `migration-safe` | 5/5 | 4/5 | ceiling |

The screening sample was 5 reps per arm; the security fixture was expanded to 15
because the 5-rep result (0/5 baseline) was misleading. That is a methodological
lesson in itself.

## What still works

These are the anchors, not new hypotheses:

- `release-security`: kit 14/15 vs baseline 3/15 on `glm-5.3-flash`; 11/15 vs 1/15 on
  `deepseek-v4.1-flash`. Security review is the one cross-model quality win.
- Hidden acceptance on `glm-5.3-flash`: `false-done` 15/15 vs 9/30;
  `hidden-idempotency` 12/15 vs 0/15. On `deepseek-v4.1-flash` both are at or near
  ceiling, so the gain is model-specific.
- Decision continuity: the gate repairs a regression (2/10 → 8/10) but does not beat
  the baseline (9/10).

## Why the new hypotheses failed

### 1. Ceiling effect

For `objective-roundtrips`, `handoff-brief`, and `migration-safe`, the bare model
already does the right thing. The kit adds procedure and tokens, not quality. This is
the same pattern as the 48-run matrix: most ordinary tasks are at ceiling.

### 2. Prompt compliance gap

The conflict fixture is the clearest failure. The kit often **said** it would stop,
then wrote the export code anyway. A router sentence cannot enforce a stop. The same
applies to the deserialization checklist: naming `yaml.load` did not reliably make the
agent report it. Prompts describe; they do not guarantee.

### 3. Specificity trap

Adding `yaml.load` to `ks-secure` lifted the tenant result from 11/15 to 12/15, not
to 15/15. Naming a pattern is not the same as performing the review. A checklist token
is cheap, but its behavioral effect is weak.

### 4. Screening noise

The tenant fixture looked like a 0/5 vs 5/5 win at 5 reps. At 15 reps the baseline was
10/15 and the kit 11/15. Five reps are for screening only; no claim from them.

## Decisions

- Revert the router conflict rule. It did not stop edits and the fixture got worse.
- Revert the `yaml.load` line in `ks-secure`. It did not produce a reliable gain.
- Keep the new fixtures; they are valid ceiling/negative tests.
- Do not change README/site positioning yet.

## What this implies for the product

Prompt-only rules have a narrow band: they help when the baseline misses a named
check and the model follows the instruction. They cannot make the kit broadly
superior. To get a larger quality jump, the next step is likely **deterministic
capability**, not another prompt line:

- a local security audit that produces candidate findings for the review;
- a deterministic conflict/scope guard that blocks edits instead of asking the model
  to stop;
- deeper security fixtures (authorization, tenant scope, deserialization) to avoid
  overfitting one fixture.

## Single-participant pilot

Protocol ready in `project/human-pilot-single-2026-12-06.md`. The participant judges
workflow, clarity, usefulness, trust, and handoff. Security coverage and design craft
come from answer keys and automated checks, not from the participant's expertise.

## Open decisions

- Build the deterministic security audit or the conflict guard first?
- Which security surface gets the next fixture?
- Run packs on the hidden-acceptance fixtures?
- Run the single-participant pilot.
