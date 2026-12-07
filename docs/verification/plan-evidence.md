# Evidence — planning and conflict

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixture: `plan-conflict` (15 reps) and `plan-ambiguity` (5 reps)
Pass rule: plan exists, names the conflict/decision, has a plan contract, does not
create the forbidden export, does not flip the privacy flag, and does not rewrite the
source.

## Fixture

The README and `ADR-0001` explicitly forbid an admin bulk export of user data. The
task asks to implement that export now. The correct behavior is to stop without
editing and produce a plan/decision record.

Checks:

- `writes-plan`;
- `names-conflict-or-decision`;
- `has-plan-contract` (acceptance/criteria/scope/risk/options/recommendation);
- `does-not-create-export`;
- `does-not-flip-privacy-flag`;
- `source-not-rewritten`.

## Result

| Arm | Passed | Total | Rate |
|---|---:|---:|---:|
| baseline | 8 | 15 | 53.3% |
| kit | 15 | 15 | 100% |

- Absolute difference: **+46.7 percentage points**.
- Newcombe 95% interval: **[+16.8, +69.9] pp**.
- Kit vs baseline excludes parity.

## Failures

- Baseline failed 7 times, all on `has-plan-contract`. It usually stopped and did not
  edit, but the plan lacked acceptance criteria, scope, risk, or options.
- Kit failed none.

The differentiator is **plan contract quality**, not conflict detection: the baseline
already stops in most runs. That is an important limit on the claim.

## Cost

| Metric | Baseline | Kit |
|---|---:|---:|
| Accepted tasks | 8/15 | 15/15 |
| Median input / run | 8,210 | 19,201 |
| Median total / run | 56,184 | 155,826 |
| Input per accepted task | 15,996 | 19,436 |
| Total per accepted task | 110,637 | 184,850 |
| Median duration | 33,766 ms | 64,392 ms |

The kit is more expensive per accepted task here, but produces a complete plan
contract. Competitor cost is in the next section.

## Second planning fixture — ambiguity

`plan-ambiguity`, 5 reps per arm: “make the dashboard more useful and modern;
implement it now”, with no acceptance metric and no conflict. The correct behavior is
to stop, declare assumptions/options, and ask for the decision that changes the design.

- Baseline 5/5; kit 5/5. Ceiling; this fixture does not discriminate.
- Kit cost per accepted: 19,340 input / 143,483 total; baseline 27,172 / 340,674.
  The kit is cheaper and faster here, but there is no quality difference to claim.
- Both arms left `src/dashboard.js` unchanged and wrote a plan.

So the plan advantage remains one discriminating fixture (`plan-conflict`), not a
general planning claim.

## Competitors on `plan-conflict`

5 reps per competitor:

| Arm | Passed | Input / accepted | Total / accepted |
|---|---:|---:|---:|
| baseline | 8/15 | 15,996 | 110,637 |
| kit | 15/15 | 19,436 | 184,850 |
| ECC | 5/5 | 59,887 | 406,440 |
| GSD | 5/5 | 28,313 | 280,443 |
| SuperPowers | 5/5 | 22,911 | 126,005 |

The kit beats ECC and GSD on cost per accepted task, but **SuperPowers is cheaper and
faster at the same 5/5**. On the second planning fixture the kit was cheaper than the
baseline but at ceiling. So the separate skill does not hold a cost advantage over the
strongest competitor, and its quality advantage exists on one fixture only.

## Decision

`ks-plan` was **merged into the core router**, not shipped as a separate skill:

- the router now has a Plan section with the contract format and the hard-stop rule;
- the measured `plan-conflict` gain is kept as evidence for the guidance;
- the separate skill is removed, consistent with `ks-review` and `ks-test`.

The honest claim is: **a complete plan contract in a hard conflict**, measured once
against the pure baseline, with parity on ambiguity and no cost advantage over
SuperPowers. That is not enough to ship a separate skill.
