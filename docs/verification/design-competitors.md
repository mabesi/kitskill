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

The `design-fit` fixture builds a Casa Serra landing page and scores 19 contract
dimensions (model/direction fit, palette, type, spacing, states, responsive, a11y,
contrast, hierarchy, layout, no external assets). A 900s pilot timed out for baseline
and kit; a 1800s pilot completed baseline (14/19) and kit (19/19 after checker
fairness fixes).

Competitors on the same fixture, one rep at 1800s:

| Arm | Status | Duration | Checks (old set) |
|---|---|---:|---:|
| Impeccable | timeout | 1800s | 16/23 |
| UI/UX Pro Max | timeout | 1800s | 18/23 |

Both competitors hit the 30-minute ceiling and their workspaces were not retained, so
they cannot be re-scored fairly. Their quality comparison is `UNVERIFIED`; the smoke
test above only shows they load and follow the brief procedure.

## Visual judge

`evals/judge-design.mjs` renders both pages in Chrome and asks a multimodal judge for a
blind A/B. With `opencode-go/gpt-6-luna`:

- baseline vs kit (pre-motif): baseline 2/2.
- baseline vs kit (motif): baseline 3/5.

The judge is noisy and order-inconsistent; the aggregate (baseline 5–2) is not a
stable claim. The deterministic contract favors the kit; the visual judge does not.
No design-quality claim is made.

The judge default is `console-google-ai/gemini-3.1-pro-preview`, but that provider is
rate-limited to zero on the current tier; pass `--model opencode-go/gpt-6-luna`.

Later human reviews (v2.2–v2.4) are recorded in `design-matrix.md`. They are
qualitative and do not turn this comparison into a measured claim.
