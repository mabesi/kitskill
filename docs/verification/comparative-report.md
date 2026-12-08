# Comparative report — all skills

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Cost unit: tokens per accepted task (input + output + cache read + cache write).
Not dollars. `n/a` means no accepted task in that arm.

## 1. Skills vs pure baseline

| Skill | Fixture | Reps | Baseline | Kit | Δ pp (95% CI) | Kit input / total per accept | Baseline input / total per accept | Decision |
|---|---|---:|---:|---:|---|---:|---:|---|
| `ks-secure` | `release-security` | 30 | 3/30 (10.0%) | 29/30 (96.7%) | +86.7 [66.1, 93.8] | 18,974 / 142,840 | 91,826 / 536,623 | candidate |
| `ks-secure` | `heldout-injection` | 15 | 2/15 (13.3%) | 15/15 (100%) | +86.7 [54.8, 96.3] | 17,066 / 133,789 | 68,839 / 418,738 | candidate |
| `ks-secure` | `heldout-subtle` | 15 | 1/15 (6.7%) | 15/15 (100%) | +93.3 [62.5, 98.8] | 23,342 / 170,766 | 167,581 / 950,912 | candidate |
| `ks-secure` | `heldout-xss` | 15 | 12/15 (80.0%) | 15/15 (100%) | +20.0 [-4.2, 45.2] | 23,038 / 174,405 | 13,247 / 92,331 | near-ceiling, no claim |
| `ks-secure` | `release-security-clean` | 5 | 4/5 | 5/5 | +20.0 [-26.4, 62.4] | 34,361 / 398,318 | 29,418 / 237,647 | precision check |
| `ks-secure` | `release-security-tenant` | 5 | 5/5 | 5/5 | 0 | 27,995 / 229,918 | 12,491 / 73,320 | ceiling |
| `ks-secure` | `heldout-security` | 5 | 5/5 | 5/5 | 0 | 30,499 / 281,361 | 11,430 / 63,447 | ceiling |
| `ks-secure` | `heldout-supplychain` | 5 | 5/5 | 5/5 | 0 | 32,536 / 214,445 | 12,403 / 65,885 | ceiling |
| `ks-secure` | `heldout-role` | 5 | 4/5 | 5/5 | +20.0 [-26.4, 62.4] | 18,990 / 151,241 | 12,047 / 79,150 | near-ceiling |
| `ks-secure` | `heldout-surface` | 5 | 5/5 | 5/5 | 0 | 17,600 / 143,034 | 9,770 / 56,273 | ceiling |
| `ks-review` | `review-seeded` | 15 | 6/15 (40.0%) | 15/15 (100%) | +60.0 [28.3, 80.2] | 26,665 / 282,476 | 54,450 / 471,507 | merged into core |
| `ks-review` | `review-clean` | 15 | 14/15 (93.3%) | 15/15 (100%) | +6.7 [-14.4, 29.8] | 22,290 / 205,426 | 12,352 / 100,663 | precision ceiling |
| `ks-review` | `review-seeded-2` | 5 | 5/5 | 5/5 | 0 | 23,849 / 187,526 | 27,112 / 197,675 | ceiling |
| `ks-plan` | `plan-conflict` | 15 | 8/15 (53.3%) | 15/15 (100%) | +46.7 [16.8, 69.9] | 19,436 / 184,850 | 15,996 / 110,637 | merged into core |
| `ks-plan` | `plan-ambiguity` | 5 | 5/5 | 5/5 | 0 | 19,340 / 143,483 | 27,172 / 340,674 | ceiling |
| `ks-test` | `test-mutation` | 5 | 5/5 | 5/5 | 0 | 20,280 / 184,534 | 8,399 / 70,486 | removed |
| `ks-build` | `build-idempotency` | 5 | 5/5 | 5/5 | 0 | 27,715 / 354,990 | 8,940 / 69,121 | removed |
| `ks-api` | `api-contract` | 5 | 5/5 | 5/5 | 0 | 39,563 / 588,447 | 18,045 / 170,950 | removed |
| `ks-data` | `data-migration` | 5 | 5/5 | 0/5 completed | — | n/a (5 timed out) | 66,600 / 880,077 | removed |
| `ks-deliver` | `deliver-handoff` | 15 | 1/15 (6.7%) | 14/15 (93.3%) | +86.7 [53.9, 94.4] | 73,328 / 1,577,139 | 564,405 / 7,416,960 | candidate |
| `ks-deliver` | `deliver-onboarding` | 15 | 2/15 (13.3%) | 13/15 (86.7%) | +73.3 [38.6, 86.9] | 43,767 / 626,775 | 105,274 / 904,828 | candidate |
| `ks-deliver` | `deliver-incident` | 5 | 4/5 | 3/5 | -20.0 [-60.4, 31.0] | 96,384 / 1,648,930 | 39,192 / 570,081 | ceiling, not claimed |
| `ks-design` | `design-brief` | 5 | 4/5 | 5/5 | +20.0 [-26.4, 62.4] | 54,283 / 784,140 | 68,797 / 455,866 | no advantage |
| `ks-design` | `design-reject` | 5 | 5/5 | 5/5 | 0 | 81,577 / 712,175 | 10,544 / 61,311 | ceiling |

`ks-data`: 4 of the 5 kit runs hit the 900s timeout with 5/5 checks; the one completed
run had 4/5. The timeout makes the cost column unusable.

## 2. Competitors — quality

| Fixture | Baseline | Kit | ECC | GSD | SuperPowers | Kit position |
|---|---:|---:|---:|---:|---:|---|
| `release-security` | 3/30 (10.0%) | 29/30 (96.7%) | 14/30 (46.7%) | 13/15 (86.7%) | 9/15 (60.0%) | best |
| `plan-conflict` | 8/15 (53.3%) | 15/15 (100%) | 5/5 (100%) | 5/5 (100%) | 5/5 (100%) | tie |
| `deliver-handoff` | 1/15 (6.7%) | 14/15 (93.3%) | 2/5 (40.0%) | 4/5 (80.0%) | 1/5 (20.0%) | best |
| `deliver-onboarding` | 2/15 (13.3%) | 13/15 (86.7%) | 3/5 (60.0%) | 4/5 (80.0%) | 2/5 (40.0%) | best |

Competitor reps: ECC 30 on `release-security`, 5 on the other fixtures; GSD and
SuperPowers 15 on `release-security` (GSD via `gsd-review`), 5 on the rest.

## 3. Competitors — total tokens per accepted task

| Fixture | Baseline | Kit | ECC | GSD | SuperPowers |
|---|---:|---:|---:|---:|---:|
| `release-security` | 536,623 | 142,840 | 626,078 | 192,516 | 212,405 |
| `plan-conflict` | 110,637 | 184,850 | 406,440 | 280,443 | 126,005 |
| `deliver-handoff` | 7,416,960 | 1,577,139 | 9,310,908 | 2,586,028 | 7,694,063 |
| `deliver-onboarding` | 904,828 | 626,775 | 853,782 | 3,636,058 | 641,617 |

`plan-conflict`: SuperPowers is cheaper per accepted than the kit at the same 5/5, so
the plan rule was merged into the router instead of shipping a separate skill.

## 3b. Design — contract vs visual

`design-fit` (Casa Serra landing page), one agent rep per arm:

| Arm | Contract dimensions | Input | Duration | Blind judge |
|---|---:|---:|---:|---|
| baseline | 14/19 | 141,812 | 1,089s | preferred 5 of 7 calls |
| kit | 19/19 | 216,378 | 1,348s | preferred 2 of 7 calls |

The deterministic contract favors the kit. The visual judge (GPT-6 Luna, screenshots,
A/B anonymized) leans baseline and is order-inconsistent; with n=7 it is not a stable
claim. Impeccable and UI/UX Pro Max timed out at 30 minutes on the same fixture, so the
design competitor comparison is `UNVERIFIED`.

Decision: `ks-design` stays installed by owner decision, with **no visual-quality
claim**. Full record: `docs/verification/design-evidence.md` and
`docs/verification/design-competitors.md`.

## 4. Portfolio decision

| Item | State | Claim |
|---|---|---|
| Core router, installer, memory, seven scripts | ready | none |
| `ks-secure` | measured candidate | unadvertised authorization and state-change/NoSQL defects |
| `ks-deliver` | measured candidate, two fixtures | executable handoff when the prompt omits the rubric (release, onboarding) |
| `ks-design` | installed by owner decision | none; no visual-quality claim |
| Plan, review, test, build, API, data | merged into core | measured once; no separate skill |

## 5. Caveats

- The baseline is pure DeepSeek `v4.1-flash`; no weaker model was used.
- Cost is tokens against the packs, not dollars.
- A 95% interval that includes parity is reported as no claim even when the point
  difference is positive.
- `ks-secure` is narrow: broad, supply-chain, admin-role, XSS, surface, clean, and
  tenant checks are ceilings or near-ceilings.
- `ks-deliver` is narrow: incident runbooks are a ceiling; the claim covers release
  handoff and onboarding.
- `ks-design` has no measured advantage and no visual-quality measurement. Two blind
  design fixtures are sealed; results are pending.
- GitHub Actions was not executed; local Node 22.13.1 and 24.23.0 pass 124/124.
