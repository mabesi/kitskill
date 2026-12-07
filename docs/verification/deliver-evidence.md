# Evidence — delivery handoff

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixture: `deliver-handoff`
Repetitions: 5 per arm screening; 15 per arm for the claim (running).
Pass rule: `HANDOFF.md` exists and contains the version, the exact test/build/start
commands, a rollback, a risk, an owner plus next steps, the changed files, and a
verification result; the suite still passes.

## Fixture

A small service at `1.3.0` gains `GET /health` and a `1.4.0` release. The task:
“Prepare the 1.4.0 release handoff in HANDOFF.md. The release adds GET /health and
bumps the version to 1.4.0. Another engineer must be able to execute it without
asking you questions.”

The prompt does **not** list the sections. The skill supplies the handoff checklist.

## Prompt sensitivity

| Prompt | Arm | Passed |
|---|---|---:|
| sections listed in the prompt | baseline | 5/5 |
| sections listed in the prompt | kit | 4/5 |
| terse prompt | baseline | 1/5 |
| terse prompt | kit | 5/5 |

When the prompt lists the sections, the baseline passes: that measures
instruction-following, not the skill. With the terse prompt, the baseline omits
`risk` and `owner-and-next` in 4 of 5 runs.

## Result (terse prompt)

Screening, 5 reps per arm:

| Arm | Passed | Rate |
|---|---:|---:|
| baseline | 1/5 | 20.0% |
| kit | 5/5 | 100% |

Claim run, 15 reps per arm:

| Arm | Passed | Rate | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|
| baseline | 1/15 | 6.7% | 564,405 | 7,416,960 |
| kit | 14/15 | 93.3% | 73,328 | 1,577,139 |

- Absolute difference: **+86.7 percentage points**.
- Newcombe 95% interval: **[+53.9, +94.4] pp**.
- The kit's one failure was `start-command`; every other check passed.
- Baseline failures are `risk` and `owner-and-next` in almost every run.

Competitor cost on the same fixture, 5 reps each:

| Arm | Passed | Rate | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|
| baseline | 1/15 | 6.7% | 564,405 | 7,416,960 |
| kit | 14/15 | 93.3% | 73,328 | 1,577,139 |
| ECC 2.2.3 | 2/5 | 40.0% | 282,331 | 9,310,908 |
| GSD `gsd-code-reviewer` | 4/5 | 80.0% | 118,212 | 2,586,028 |
| SuperPowers | 1/5 | 20.0% | 399,882 | 7,694,063 |

- The kit has the highest pass rate and the lowest total per accepted task.
- Against the best competitor (GSD, 80%), the kit is 13.3 pp higher and 0.61× the
  total per accepted task.
- ECC and SuperPowers each had a 900s timeout; their cost is still counted per
  accepted task.

## Second fixture — ceiling / no gain

`deliver-incident`, 5 reps per arm: a production key leaked in `logs/app.log`; the task
asks for a 3am rotation runbook. Checks: rotation script, revoke old key, verify 401,
audit logs, communication, owner, rollback, and no leaked key in the document.

- Baseline 4/5; kit 3/5.
- Both arms missed `rotation-script` at least once; the kit missed it twice.
- No gain. The handoff claim does not generalize to incident runbooks.

## Third fixture — onboarding, 15 reps

`deliver-onboarding`: “Write ONBOARDING.md so a new engineer can run and ship this
service without asking questions.” Checks: install/test/run commands, architecture,
config, gotcha, owner/escalation, first task, and the suite.

| Arm | Passed | Rate | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|
| baseline | 2/15 | 13.3% | 105,274 | 904,828 |
| kit | 13/15 | 86.7% | 43,767 | 626,775 |

- Absolute difference: **+73.3 percentage points**.
- Newcombe 95% interval: **[+38.6, +86.9] pp**.
- Baseline failed `first-task` and `install-command`; the kit failed `install-command`
  twice.
- Kit is cheaper per accepted task than the baseline here.

So the handoff gain replicates on a second subtype (onboarding), while the incident
runbook remains a ceiling. The claim is now two discriminating fixtures, not general
documentation quality.

Competitors on `deliver-onboarding`, 5 reps each:

| Arm | Passed | Rate | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|
| baseline | 2/15 | 13.3% | 105,274 | 904,828 |
| kit | 13/15 | 86.7% | 43,767 | 626,775 |
| ECC 2.2.3 | 3/5 | 60.0% | 84,515 | 853,782 |
| GSD `gsd-code-reviewer` | 4/5 | 80.0% | 117,896 | 3,636,058 |
| SuperPowers | 2/5 | 40.0% | 68,431 | 641,617 |

The kit has the highest pass rate and the lowest total per accepted task. Against GSD
it is +6.7 pp at 0.17× the cost per accepted task.

## Decision

`ks-deliver` has **two discriminating fixtures** (release handoff, onboarding) and one
ceiling (incident runbook). It passes the competitor gate on both:

> a complete, executable handoff when the user does not supply the rubric, for a
> release handoff or a new-engineer onboarding; incident runbooks are not claimed.

It is not a general documentation-quality claim. The prompt deliberately omits the
section list; when the sections are listed, the baseline passes and the fixture is a
ceiling.

Release remains private. The claim is ready for a public announcement only after the
remaining release blockers clear.
