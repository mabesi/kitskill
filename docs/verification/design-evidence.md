# Evidence — design procedure

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixtures: `design-brief`, `design-reject`
Status: `ks-design` is installed by owner decision. It has **no visual-quality
measurement**. The fixtures below check procedure only.

## Fairness correction

The first runs were discarded. The prompt did not ask for `design-brief.md`, so the
file check penalized the baseline for a convention only the kit knew. The fixtures now
say “write the proposal to design-brief.md” explicitly, and both arms get the same
instruction.

## What is checked

`design-brief` asks for the settings page of a B2B SaaS and says to write the proposal
before building. The checker requires:

- `design-brief.md` exists;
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
