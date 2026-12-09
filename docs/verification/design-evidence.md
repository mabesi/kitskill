# Evidence — design procedure

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixtures: `design-brief`, `design-reject`
Status: `ks-design` is installed by owner decision. It has **no visual-quality
measurement**. The fixtures below check procedure only. Later human reviews of the
v2 matrix are in `design-matrix.md`; they are qualitative n=1 cases, not measurements.

## Fairness correction

The first runs were discarded. The prompt did not ask for `design-brief.md`, so the
file check penalized the baseline for a convention only the kit knew. The fixtures now
say “write the proposal to design-brief.md” explicitly, and both arms get the same
instruction.

## What is checked

`design-brief` asks for the settings page of a B2B SaaS and says to write the proposal
before building. The checker requires:

- `DESIGN.md` exists;
- at least two option labels (`Option A/B/C` or `Direction 1/2/3`);
- a named direction from the packaged references;
- a recommendation;
- a palette/token section, states, and accessibility;
- an approval request;
- no `index.html` and no settings page before approval.

`design-reject` starts from a rejected Modern SaaS direction and requires a different
named direction, the axis that changes (palette, type, layout, density), and an
approval request, without building.

Neither fixture checks pixels, contrast ratios, rendered layout, or visual taste.

## Result — `design-brief`

Fair 5+5 with the explicit artifact:

| Arm | Passed | Rate | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|
| baseline | 4/5 | 80% | 68,797 | 455,866 |
| kit | 5/5 | 100% | 54,283 | 784,140 |

- Difference +20 pp; 95% interval **[-26.4, +62.4] includes parity**.
- Both arms wrote a brief and stopped; the baseline failed one run.
- Kit total per accepted is higher (cache-heavy); input is lower.
- This is a near-ceiling, not an advantage.

## Result — `design-reject`

Fair 5+5:

| Arm | Passed | Rate | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|
| baseline | 5/5 | 100% | 10,544 | 61,311 |
| kit | 5/5 | 100% | 81,577 | 712,175 |

Ceiling. The rejection loop works in both arms when the prompt states the artifact and
the stop; the kit costs about 7.7× input and 11.6× total per accepted task.

## Decision

`ks-design` has **no measured advantage**. It stays installed by owner decision, with
no quality claim. What the evidence supports:

- the skill follows the intended procedure: classify, shortlist documented directions,
  recommend, write the brief, stop for approval, and propose a different direction
  when rejected;
- the baseline reaches the same procedure when the prompt states it explicitly.

The visual-quality question remains `UNVERIFIED`; no pixels, contrast, or rendered
layout were graded.

## Limit

This is a **procedure** result: options, reference choice, brief, approval gate. It is
not evidence that the chosen design looks better.

## Built-page pilot — `design-fit`

A Casa Serra landing page (hero, two rooms, prices, reserve action) scored against 19
deterministic contract dimensions: model/direction fit, display type, warm palette,
hero motif, price, booking action, tokens, type scale, spacing, states, responsive,
accessibility, contrast, hierarchy, layout, design note, no external assets, and no
generic slop.

| Arm | Contract dimensions | Input | Duration |
|---|---:|---:|---:|
| baseline | 14/19 | 141,812 | 1,089s |
| kit, pre-motif | 19/19 | 185,220 | 1,251s |
| kit, motif | 19/19 | 216,378 | 1,348s |

The kit passes every deterministic dimension; the baseline misses direction fit,
display type, warm palette, tokens, and contrast. The two kit pages are different runs;
both pass after the checker accepts `--ink`/rem/`clamp()` and link buttons.

### Blind visual judge

Screenshots at 1280×900 and 390×844, anonymized A/B, judge `opencode-go/gpt-6-luna`.

| Pair | Calls | Baseline wins | Kit wins |
|---|---:|---:|---:|
| baseline vs kit, pre-motif | 2 | 2 | 0 |
| baseline vs kit, motif | 5 | 3 | 2 |

The judge is noisy and has no order-consistency: it picked B in both orders of one
pair. Aggregated, the baseline is preferred 5–2, but with n=7 that is not a stable
claim. The motif page is visibly distinctive (nine lit windows, arched landscape,
01/09 and 02/09 rooms), but the judge does not reliably prefer it.

### Human review (Casa Serra)

One blind human review of the four Casa Serra pages (exported `design-review.json`):

| Rank | Page | Fit | Distinctive | Pleasant | Exclusive |
|---:|---|---:|---:|---:|---:|
| 1 | Impeccable | 3 | 3 | 3 | 4 |
| 2 | baseline | 3 | 1 | 3 | 1 |
| 3 | UI/UX Pro Max | 3 | 1 | 3 | 1 |
| 4 | kit | 3 | 1 | 2 | 1 |

Comment on the kit: “mesmo layout padrão” (same standard layout). The human review
agrees with the noisy judge: the kit's contract compliance did not translate into a
more distinctive or pleasant page. This is n=1 and not a statistical claim, but it is
the most relevant signal for the product goal.

### Skill v2 — old design rules restored

After the human review, the older design-orientation rules were restored to the core:

- minimal brief with FACT/ASSUMPTION;
- opening model and navigation (`references/app-models.md`);
- five independent identity dimensions;
- a structural composition requirement, not only a motif or recolor;
- canonical `DESIGN.md`;
- optional `render-check.mjs` for 390/1280 screenshots without network.

The v2 skill is **unmeasured**. All numbers above were produced with v1. The next
five-prompt benchmark uses v2 for the kit arm; results are recorded separately.

## Conclusion

`ks-design` has **no measured visual-quality advantage**. It improves contract
compliance, not perceived distinctiveness on this task. Keep it installed by owner
decision, with no claim. The distinctiveness section stays because it encodes the
intended method, not because it won a measurement.

Competitors: Impeccable and UI/UX Pro Max both timed out at 30 minutes on `design-fit`
(16/23 and 18/23 on the older checks); their workspaces were not retained, so the
quality comparison is `UNVERIFIED`.
