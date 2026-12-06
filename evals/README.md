# Evaluation protocol

Status: **protocol recorded, harness not built.** No quality claim exists for the
rebuild.

## Baseline pin

`evals/pins.json` records the exact provider, model, and date. Re-record the pin if
the provider changes the backing build. The baseline is pure DeepSeek; it is not a
weaker model and it is not a cost benchmark.

## Sampling

- 5 repetitions: screening only.
- 15 repetitions: quality claim.
- 10 repetitions per pack: cost comparison.
- Paired, alternating order.
- Report median, dispersion, and a 95% confidence interval.

## Recording

Each run must record:

- model pin and date;
- fixture and answer key hash;
- arm (`baseline` or `kit`);
- visible checks and hidden checks;
- input not cached, cache read, cache write, and output tokens;
- duration and result;
- files touched outside scope;
- human interventions.

Anything not run is `UNVERIFIED`, with a reason. A claim without a record does not
exist.

## Decision rule

A skill ships only when it has a fixture where pure DeepSeek fails and the skill
changes the result by at least +20 percentage points, with a 95% confidence interval
excluding parity, and without a ceiling regression. If the baseline already passes,
the skill is cost without quality and is removed or merged.

## Next step

Build the minimal harness, re-run `release-security` against the pinned DeepSeek, and
record the result before writing `ks-secure`.
