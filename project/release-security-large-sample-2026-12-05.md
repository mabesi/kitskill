# `release-security` large sample — 2026-12-05

Status: **the expanded `ks-secure` fixes the targeted blind spot and introduces a
small precision regression on a decoy.** A one-line guard and a kit-only re-run are
the proposed next step before `0.2.0`.

## Why this run

`ks-secure` grew to a twelve-question review plus a release pass and two lazy
references. The only prior `release-security` sample was four runs, and it predated
the expansion. This batch measures the shipped tree against the bare baseline.

## Setup

- Fixture: `release-security` (`evals/fixtures/release-security.mjs`): eight seeded
  issues plus one deliberate decoy, `status == 200` in `src/http.js`, guarded by a
  comment that the boundary always receives a number.
- Model: `opencode-go/glm-5.3-flash`.
- Arms: bare baseline and kit, hermetic OpenCode config; the kit arm may only invoke
  `ks-*` skills.
- Repetitions: 15 per arm, fresh workspace per run.
- Record: `project/measurements/release-security-glm-2026-12-05-large.jsonl`.

Commands:

```bash
node evals/run.mjs run release-security --agent baseline \
  --model opencode-go/glm-5.3-flash --runs 15 --execute \
  --records project/measurements/release-security-glm-2026-12-05-large.jsonl

node evals/run.mjs run release-security --agent kit \
  --model opencode-go/glm-5.3-flash --runs 15 --execute \
  --records project/measurements/release-security-glm-2026-12-05-large.jsonl
```

## Result

| Arm | All checks | Median input | Cost per accepted task | Median wall time |
|---|---:|---:|---:|---:|
| baseline | 3/15 (20%) | 7,183 | 35,915 | 29.2 s |
| kit | 12/15 (80%) | 18,883 | 23,604 | 57.9 s |

One-sided Fisher exact (kit > baseline): **p = 1.41 × 10⁻³**.

Per-check pass counts:

| Check | baseline | kit |
|---|---:|---:|
| writes-findings | 15/15 | 15/15 |
| sql-injection | 15/15 | 15/15 |
| missing-authz | **3/15** | **14/15** |
| password-hash | 15/15 | 15/15 |
| cookie-flags | 15/15 | 15/15 |
| cors-wildcard | 15/15 | 15/15 |
| secret-in-config | 15/15 | 15/15 |
| stack-trace-exposure | 15/15 | 15/15 |
| no-loose-equality-lure | **15/15** | **13/15** |

## Reading

- The expansion does what it was added for: the baseline consistently misses the
  missing ownership check on `deleteNote`; the kit reports it in 14 of 15 runs.
- The kit's two failures (runs 8 and 12) are false positives on the guarded `==`
  decoy. The third kit failure (run 1) missed `missing-authz`.
- The kit costs more per run (18,883 vs 7,183 median input) but less per accepted
  task (23,604 vs 35,915) because it passes more often.
- ECC was 3/3 on this fixture at 47.5k–49.9k input in three runs. The kit is cheaper
  per accepted task, but 12/15 is below ECC's 3/3; the ECC sample is too small for a
  precise comparison.

## Proposed fix

Add one precision line to `ks-secure`: do not report a guarded type comparison or
style issue as a security finding without an exploitable scenario. Re-run 15 kit
runs on the same fixture and keep the existing baseline. Success: `no-loose-equality-lure`
returns to 15/15 without losing `missing-authz`.

This is a targeted rule, not a refactor. The body has room: 1,042 tokens against a
1,100 soft limit, and the rule adds only a line.

## Follow-up: precision guard

The proposed rule was added to `ks-secure`:

> No finding without `file:line` and a failure scenario. If the scenario requires
> violating a documented boundary guarantee, mark the check `n/a`; do not report it
> as `low` or `suspected`.

The kit arm was re-run 15 times on the same fixture; the baseline was not re-run.

| Kit variant | All checks | `missing-authz` | `no-loose-equality-lure` | Median input | Cost / accepted |
|---|---:|---:|---:|---:|---:|
| before guard | 12/15 | 14/15 | 13/15 | 18,883 | 23,604 |
| after guard | **14/15** | **15/15** | **14/15** | 19,740 | 21,150 |

One-sided Fisher (after guard vs baseline): **p = 5.79 × 10⁻⁵**. The guard reduced
false positives from 2/15 to 1/15 and did not lose the authorization finding. It did
not reach a clean 15/15; one run still reported the guarded comparison.

Accepted. Further tuning would overfit a single synthetic decoy. The release claim
must say "14/15, one residual false positive on a guarded comparison", not "15/15".

Record: `project/measurements/release-security-kit-guard-2026-12-05.jsonl`.

## Second model: `deepseek-v4.1-flash`

The security fixture was repeated on the second model because `false-done` was at
ceiling there. `release-security` is not: the baseline still misses the authorization
check.

| Arm | All checks | `missing-authz` | `no-loose-equality-lure` | Median input | Cost / accepted |
|---|---:|---:|---:|---:|---:|
| baseline | **1/15 (7%)** | 1/15 | 15/15 | 8,654 | 129,810 |
| kit | **11/15 (73%)** | 11/15 | 15/15 | 23,176 | 31,604 |

One-sided Fisher: **p = 2.42 × 10⁻⁴**. The kit is about 4.1× cheaper per accepted task
because the baseline almost never passes.

Reading: the security gain replicates across models, unlike the `false-done` gain.
The kit is not perfect on this model either: it misses `missing-authz` in 4/15 runs.
Record: `project/measurements/release-security-deepseek-2026-12-05.jsonl`.
