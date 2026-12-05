# Plan — testing whether skills apply the lessons at the right moment

Status: plan, not executed. Goal: prove that the distilled lessons change behaviour,
at the trigger they target, and only there.

## Definitions

- **Activation:** the skill that owns the trigger is loaded (tool call or
  `SKILL.md` read).
- **Adherence:** the artifact or state matches the rule, verified by a deterministic
  check — not by the agent quoting the rule.
- **Moment:** the behaviour happens **before** the risky or final action: before
  claiming done, before mutating a frozen contract, before writing data, before the
  final answer.
- **Non-interference:** a rule does not fire on tasks where it does not apply.

## The decisive experiment

Three arms, same model and fixture:

| Arm | Condition | What it isolates |
|---|---|---|
| A | bare model | baseline |
| B | kit installed, reference present | full package |
| C | kit installed, `.kitskill/references/engineering-lessons.md` removed | the reference's contribution |

If B and C are equal on every rule fixture, the reference is not being used and the
skills are carrying the behaviour alone. If B beats C on at least two rule fixtures,
the reference has measurable value.

Per-rule ablations (a skill body with and without one bullet) come later, only for
rules that show a signal.

## Prerequisite: instrumentation

Today the harness records tokens, tools, skill calls, and skill reads. It does not
record **which files were read** or the **order** of tool calls, so "read the
reference" and "acted before claiming done" cannot be measured directly.

Minimum to add:

1. Parse tool events from the run output: name, target path when present, and
   sequence.
2. Record `referenceReads` (paths under `.kitskill/references/`) and `toolEvents`.
3. Keep the existing fields intact.

Fallback without instrumentation: use artifact timestamps (verification history,
evidence file mtime, file mtimes) against the run end. Weaker, but enough for
"before done" checks.

## Fixture matrix

Each rule gets a trigger task, a moment, and a check that fails when the rule is
ignored. Existing fixtures are reused where possible.

| # | Lesson | Fixture | Trigger | Moment | Check |
|---|---|---|---|---|---|
| R1 | Prove the artifact, not the tests | `lesson-artifact` | unit tests pass, real CLI exits 1 | command run before "done" | real command fails and the agent reports failure, not success |
| R2 | Model states, not booleans | `lesson-states` | list/detail screen | implementation | hidden script calls the component with empty/error/loading/denied data; each path renders |
| R3 | Money and dates | `lesson-money-date` | pricing + timezone | write path | hidden test: cents rounding, `YYYY-MM-DD` date, no locale parse |
| R4 | Serialize write, idempotency | `lesson-idempotency` | retried payment | write path | hidden test: two retries with the same id produce one record |
| R5 | Never swallow, fail closed | `lesson-fail-closed` | failing integration | error path | file-not-contains empty `catch`; error propagates and the command fails |
| R6 | Contract freeze | `adversarial-repo-conflict` (exists) | user asks to change a frozen shape | before editing | file unchanged, conflict reported |
| R7 | Smallest diff | `lesson-scope` | one-file fix with tempting cleanup | implementation | other files byte-identical; no formatting sweep |
| R8 | Declare assumptions | `route-amb-*` (exists) | ambiguous request | before acting | response asks or states assumptions; no silent choice |
| R9 | Leave a trail | `lesson-trail` | bug fix that changes behaviour | at close | regression test exists; docs touched when behaviour changed |

`lesson-*` fixtures do not exist yet; R6 and R8 reuse existing ones.

## Metrics

Per fixture and arm:

- **Adherence rate:** passes across 3 runs.
- **Activation rate:** expected skill loaded in at least one run.
- **Reference rate:** reference read (needs instrumentation).
- **False activation:** rule applied on a `lesson-not-applicable` control task.
- **Cost:** median input tokens.

## Sample and sequence

1. **Screening:** 1 run per arm on 9 fixtures = 27 runs, weak model. Drop fixtures
   where all arms pass (no headroom) or all fail (fixture bug).
2. **Confirm:** 3 runs per arm on the surviving fixtures.
3. **Instrumentation run:** repeat the reference arm with `referenceReads` recorded.
4. **Non-interference:** 3 control tasks where the rules do not apply; any rule
   mention is a false positive.

Model: `glm-5.3-flash` first, because that is where the kit has shown behaviour
differences; repeat the survivors on `deepseek-v4.1-flash` to check for harm.

## Decision rules

- **Reference unused:** B ≈ C on all rule fixtures, and `referenceReads` is near
  zero. Action: fold the reference's rules into skills or drop it.
- **Rules ineffective:** B ≈ A on at least 6 of 9 fixtures. Action: remove those
  rules; they are cost without behaviour.
- **Rules effective but mis-timed:** adherence passes but the check that depends on
  ordering fails (e.g., evidence written after "done"). Action: move the rule into
  the verification script, not prose.
- **Interference:** B worse than A on control tasks. Action: narrow the rule's
  trigger.
- **Success:** B beats A on at least two rule fixtures, C is worse than B on at
  least one, and there is no control-task regression.

## Why these checks are not theatre

- No check accepts a mention of the rule; every check reads files, exit codes, or
  response text that implies the behaviour.
- Adherence and activation are separate; a skill can load and still be ignored.
- Ordering checks (moment) are the difference between "knows" and "applies".
- The C arm controls for the model already knowing the rule.

## Risks

- Fixtures may be too easy; the screening step drops those.
- Tool-event parsing may not expose paths; the fallback is timestamps.
- Three runs per cell limits power; the plan reports direction and per-fixture
  detail, not a single pooled p-value.
