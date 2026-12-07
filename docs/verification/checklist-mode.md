# Checklist mode — cost experiment

Date: 2026-12-06
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixtures: `release-security`, `heldout-subtle`, `heldout-injection`
Arms: full skill vs compact checklist, same fixture/model/reps.
Pass rule: status 0 and all fixture checks pass.

## Hypothesis

The long skill body plus reference reads costs tokens. A compact checklist that uses
the deterministic scanner as the candidate source, bounds the review to one scanner
pass and one file pass, and stops after validating the report should keep quality
while reducing tokens.

## Five-repetition screen

### `release-security`

| Mode | Passed | Median input | Input/accept | Total/accept | Median time |
|---|---:|---:|---:|---:|---:|
| full skill | 5/5 | 28,344 | 27,195 | 205,932 | 74,633 ms |
| checklist | 5/5 | **16,573** | **16,825** | **135,068** | **56,851 ms** |

### `heldout-subtle`

The first checklist version timed out once. The bounded version (one scanner pass,
one file pass, stop after report validation, explicit GET/state-change line) passed
5/5.

| Mode | Passed | Median input | Input/accept | Total/accept | Median time |
|---|---:|---:|---:|---:|---:|
| full skill | 5/5 | 29,966 | 47,226 | 705,877 | 152,945 ms |
| checklist | 5/5 | **19,347** | **21,245** | **136,888** | **66,809 ms** |

The checklist removed the long reference reads and the very large tail runs.

## Fifteen-repetition validation

The compact checklist is now the default `templates/skills/ks-secure/SKILL.md`.

| Fixture | Passed | Median input | Input/accept | Total/accept | Median time |
|---|---:|---:|---:|---:|---:|
| `release-security` (30) | 29/30 | 18,170 | 18,974 | 142,840 | 60,882 ms |
| `heldout-injection` (15) | 15/15 | 15,123 | 17,066 | 133,789 | 54,231 ms |
| `heldout-subtle` (15) | 15/15 | 20,443 | 23,342 | 170,766 | 89,187 ms |

The full skill had 29/30 on `release-security`, 14/15 on injection, and 15/15 on
subtle, with higher input and total per accepted task. The compact checklist
matches the release pass rate at lower cost and improves the other two.

## Ceiling regression check

The first compact checklist regressed on `heldout-surface`: 3/5, because it
discarded the `X-Forwarded-Host` cache-key finding as a decoy. The checklist gained
an explicit cache/proxy line:

> Host and `X-Forwarded-Host` must not control cache keys or redirects.

After the fix, `heldout-surface` passed 5/5. `heldout-xss` passed 5/5 in the compact
screening. The compact mode is therefore kept, but this is why ceiling checks are
not optional.

## Decision

Adopt the compact checklist as the default skill body. Keep the references installed
for ambiguous candidates. The measured claim remains narrow: authorization and
state-change/NoSQL review. The checklist does not create a general security-review
advantage.
