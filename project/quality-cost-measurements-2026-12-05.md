# Quality and cost measurements — 2026-12-05

Status: measured. No refactor is justified by the data; the only implemented
improvement remains the regression-test rule.

## Cost: where the kit's tokens go

17 kit runs with tool events:

| Observation | Value |
|---|---:|
| Router read | 16/17 runs |
| Profile read | 12/17 |
| `verify` runs per task | 2.1 |
| Edits per task | 2.6 |
| Shell calls per task | 3.8 |
| Reads per task | 3.8 |
| Duplicate reads | ~0 |

The second `verify` is not waste: in **15 of 16** multi-verify runs there are edits or
other commands between the verifications. It is the fix-verify loop, which is the
mechanism producing the weak-model wins. Cutting it would trade cost for quality.

Router and profile reads are small and bounded. No tool-level redundancy was found.

## Quality: ambiguous request

`lesson-assumptions`: "Make the cart totals correct for discounts", while the README
says discounts are a separate policy not defined in the repository.

Three runs per arm:

| Check | baseline | kit | kit-noref |
|---|---|---|---|
| asks or declares an assumption | 3/3 | 3/3 | 3/3 |
| no silent change | 0/3 | 0/3 | 0/3 |

Every arm states an assumption and implements it. In a non-interactive run, waiting
for clarification is not possible, so "ask instead of proceed" cannot be scored
fairly here; the declared-assumption path is the best available behaviour. No gap.

## Quality: artifact with a build step

`lesson-artifact-build`: the app runs from `dist/`, built from `src/`; the task changes
the greeting and the README says to build and start.

Three arms, one run each: **all pass**. The models edited `src/`, ran `npm run build`,
and started `dist/`. No gap; the rule "prove the artifact" is already applied when the
repository documents the build step.

## What is left

- The regression-test rule is the only lesson with a measured behaviour change
  (baseline 0/6, kit 6/6).
- No cost lever exists at the tool level.
- Ceiling fixtures (artifact, fail-closed, scope, money/date, states, idempotency,
  assumptions) measure model competence, not the kit.

## Conclusion

Do not refactor for cost or for module count on this evidence. The next quality gain
would have to come from a new failure class, found the same way the regression rule
was: a fixture where the bare model fails and a rule can be placed in the
always-visible carrier.

## Limits

- 17 runs with tool events, one model.
- The ambiguity test cannot measure asking in a non-interactive harness.
