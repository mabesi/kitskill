<sub><a href="./index.md">Documentation portal</a> / Token economics</sub>

# Token economics

Cost is measured in tokens against a pack, not in dollars. A skill ships only when it
wins enough to justify the context it adds.

## Always-on cost

| Item | Budget |
|---|---|
| Router | 883 estimated tokens (cap 900) |
| `ks-design` skill body | about 1,200 estimated tokens (cap) |
| Installed scripts | zero model tokens until run |

The router estimate uses `chars / 4`, a proxy. It is not a provider tokenizer
measurement; treat it as a budget check, not a billing number.

## Measured cost per accepted task

| Fixture | Kit total | Baseline total | Direction |
|---|---:|---:|---|
| `release-security` | 142,840 | 536,623 | kit lower |
| `heldout-injection` | 133,789 | 418,738 | kit lower |
| `heldout-subtle` | 170,766 | 950,912 | kit lower |
| `review-seeded` | 282,476 | 471,507 | kit lower |
| `plan-conflict` | 184,850 | 110,637 | kit higher |
| `deliver-handoff` | 1,577,139 | 7,416,960 | kit lower |
| `deliver-onboarding` | 626,775 | 3,636,058 | kit lower |

These are total tokens per accepted task, not input tokens and not dollars.

## Ceilings

On ceiling tasks the kit is overhead:

- `test-mutation`: both 5/5; kit about 2.4× input and 2.6× total.
- `build-idempotency`: both 5/5; kit about 3.1× input and 5.1× total.
- `api-contract`: both 5/5; kit about 2.2× input and 3.4× total.
- `design-reject`: both 5/5; kit 11.6× total.

The rules for those tasks moved to the router, where they cost less than a skill.

## What is not claimed

- No dollar savings.
- No savings on tasks where the baseline is already at ceiling.
- No visual-quality advantage for `ks-design`.
- No general security or documentation advantage beyond the narrow measured fixtures.

## Practical guidance

- Load a skill only when it changes the outcome.
- Prefer the router rule for short, universal checks.
- Keep the router under its cap; `doctor` reports the estimate.
- Keep `state/STATE.md` and `memory/PROJECT.md` short; they are read often.
- Use the design matrix instead of loading every design reference.
---

<p align="center">
  <a href="./cli.md">← CLI</a> · <a href="./index.md">Documentation portal</a> · <a href="./evaluation.md">Evaluation →</a>
</p>
