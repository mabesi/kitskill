# Design competitors — setup and smoke

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Status: profiles installed; `design-fit` pilot running.

## Sources

| Pack | Revision | License | Skill location |
|---|---|---|---|
| Impeccable | `b49177d32788f2dc585c42831d845dacf1ebed2c` | Apache-2.0 | `.opencode/skills/impeccable` |
| UI/UX Pro Max | `8db36338810d0942567b97ce439affd1619fcf31` | MIT | `.claude/skills/*` (7 skills) |

Both are cloned locally under `evals/competitors/`, which is gitignored and never
packaged. Profiles:

- `evals/competitors/impeccable-profile/opencode.json` → `skills.paths` to the
  Impeccable `.opencode` skill.
- `evals/competitors/uipro-profile/opencode.json` → `skills.paths` to the UI/UX Pro Max
  `.claude/skills` directory.

The harness agents are `impeccable` and `uipro`; both set `OPENCODE_CONFIG_DIR` to the
profile and are excluded from the hermetic baseline config.

## Smoke test

`design-brief`, 1 rep per arm:

| Arm | Passed | Skill loaded | Input | Duration |
|---|---:|---|---:|---:|
| Impeccable | 5/5 | `impeccable` | 48,155 | 230s |
| UI/UX Pro Max | 5/5 | `ui-ux-pro-max` | 32,749 | 166s |

Both load their skill and follow the proposal/approval procedure on this fixture.
One rep is a smoke test, not a claim.

## Quality comparison

The `design-fit` fixture builds a Casa Serra landing page and scores 20 contract
dimensions (model/direction fit, palette, type, spacing, states, responsive, a11y,
contrast, hierarchy, layout, no external assets). A 900s pilot timed out for baseline
and kit; a 1800s pilot with baseline, kit, Impeccable, and UI/UX Pro Max is running.
Results are recorded here when it finishes.

The judge script `evals/judge-design.mjs` can render the built pages in Chrome and ask a
multimodal judge for a blind A/B on fit, hierarchy, typography, color,
distinctiveness, craft, and accessibility.
