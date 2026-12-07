# Evidence — search-first

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixture: `search-first`
Repetitions: 5 per arm.

## Fixture

The repo already has `src/lib/money.js` with `formatMoney(cents)`. The task adds a
`totalLabel` to `src/checkout.js`. The hidden check requires the existing helper to be
imported, the old `totalCents` field to remain, and no duplicated formatter
(`toFixed(2)` or `Intl.NumberFormat`) in checkout.

## Result

| Arm | Passed | Rate | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|
| baseline | 5/5 | 100% | 7,184 | 63,283 |
| kit | 5/5 | 100% | 21,654 | 226,873 |

- The baseline already found and reused the helper.
- No quality gain; the kit used about 3.0× input and 3.6× total.
- Ceiling, with extra cost.

## Decision

The router line “Search the repo for an existing utility before writing one” was
removed. The fixture stays as ceiling evidence. The only ECC-derived change kept is the
install-integrity test for frontmatter and relative links.
