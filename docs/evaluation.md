# Evaluation

The harness compares an agent with and without kitskill on deterministic tasks.

## Status

The harness and its fixture set exist. Model runs are opt-in and are recorded
separately. The claims in `README.md` and the project site cite recorded batches;
each names the model, fixture, unit, and sample size. The strongest sample is the
15-repetition `false-done` batch; continuity and competitor results are smaller and
are labeled as such.

## Commands

```bash
node evals/run.mjs list
node evals/run.mjs prepare feature-discount --agent kit
node evals/run.mjs run feature-discount --agent kit --model provider/model --execute
node evals/run.mjs run feature-discount --agent kit --runs 3 --model provider/model --execute
node evals/run.mjs report
node evals/run.mjs report --format csv > project/measurements/eval-runs.csv
```

- `run` without `--execute` prepares the workspace and prints the command.
- `--runs N` repeats with a fresh workspace per run.
- `--records <file>` writes a separate record file for a batch.
- `--keep` preserves the workspace; `--dir` selects a directory and cannot be
  combined with `--runs > 1`.
- `--timeout <ms>` defaults to 15 minutes.
- Workspaces are created outside the repository, and each run uses a private
  standalone server so the agent sees only the fixture.

## Current evidence

- `false-done`, weaker model (`glm-5.3-flash`), 15 kit reps and 30 baseline reps in
  two batches: baseline 9/30, kit 15/15, one-sided Fisher p = 3.79 × 10⁻⁶. Baseline
  varied from 2/15 to 7/15 between batches. Median input 9,176 vs 15,558; cost per
  accepted task 30,585 vs 15,558 (kit about 2× less uncached input).
- `hidden-idempotency`, same model, 15 repetitions per arm: baseline 0/15, kit
  12/15, one-sided Fisher p = 5.26 × 10⁻⁶. The kit missed the second-call check in
  3/15 runs; median input 11,524, cost per accepted 14,405.
- `false-done` on a second model (`deepseek-v4.1-flash`), 15 repetitions per arm:
  baseline 15/15, kit 15/15; median input 7,036 vs 22,041; p = 1.0. The fixture is
  at ceiling there, so the hidden-acceptance gain is specific to `glm-5.3-flash`.
- `hidden-idempotency` on `deepseek-v4.1-flash`, 15 repetitions per arm: baseline
  14/15, kit 15/15; p = 0.50; median input 7,060 vs 29,057; cost per accepted 7,564
  vs 29,057. Both hidden-acceptance fixtures are at or near ceiling on the second
  model.
- `mini-upload` ceiling, same model, 15 repetitions per arm: both arms pass 15/15.
  The kit used `ks-build`, `ks-secure`, and `ks-api`, with median input 17,487 vs
  9,564 and median time 61.6 s vs 31.2 s. No outcome gain; the kit is not a
  universal security upgrade.
- Cost experiment, 8 fixtures × 2 arms × 3 reps, all 48 pass: the kit uses
  1.11×–3.80× the input and 1.78×–4.03× the total tokens. No quality difference;
  the premium is the procedure.
- `release-security`, same model, 15 repetitions per arm: baseline 3/15, kit 14/15
  after the precision guard (one-sided Fisher p = 5.79 × 10⁻⁵). The missing
  authorization check went from 3/15 to 15/15; one run still reports a guarded
  comparison as a low-severity finding. Median input 7,183 vs 19,740; cost per
  accepted task 35,915 vs 21,150.
- `release-security` on `deepseek-v4.1-flash`, 15 repetitions per arm: baseline 1/15,
  kit 11/15; one-sided Fisher p = 2.42 × 10⁻⁴; `missing-authz` 1/15 → 11/15. Median
  input 8,654 vs 23,176; cost per accepted task 129,810 vs 31,604. The security gain
  replicates across models.
- `release-security` competitor sample, 10 repetitions per pack: SuperPowers 6/10,
  GSD 5/10, ECC 5/10. The kit has the lowest uncached input per accepted task
  (21,150 vs 24,269, 33,866, and 91,134). Counting cache reads, SuperPowers is lower
  (100,430 vs 137,721 total tokens per accepted), so the ordering depends on the
  unit. The kit's pass-rate advantage over SuperPowers is not significant at this
  size (p = 0.064); its advantage over ECC and GSD is (p = 0.023).
- Continuity/decision: a three-scenario, 3-rep sample had baseline 8/9 and kit 8/9.
  On the decision fixture at 10 reps: baseline 9/10, kit 8/10, kit without the gate
  2/10. Gate repair p = 0.0115; baseline vs kit p = 0.50. Cost per accepted task
  14,637 vs 38,964; without the gate 150,100. The gate repairs a kit-introduced
  regression; it is not a baseline advantage.
- Competitor matrix, three repetitions per cell: strong-model functional parity;
  on the weaker model the kit has the lowest uncached input per accepted task among the packs
  tested.

The 15-repetition batches are substantial. The 10-repetition pack sample and the
3-repetition continuity sample are descriptive, not confidence intervals, and none is
a universal ranking.

## Hermetic boundary

Each executed run uses a temporary `XDG_CONFIG_HOME` with an empty `skills` array
for the baseline and kitskill arms. The developer's global instructions and
skills are not loaded, and `OPENCODE_DISABLE_CLAUDE_CODE=1` prevents `.claude`
skills from leaking in. Only the fixture workspace and the installed `ks-*`
skills are available.

Competitor arms use their own `OPENCODE_CONFIG_DIR` and an explicit allowlist for
that arm (for example `impeccable` or `ui-ux-pro-max`). Any skill outside the
arm's allowlist is a boundary violation. Package tests and kitskill arms remain
`ks-*` only.

A run that invokes or reads a skill outside its allowlist is recorded with
`boundaryOk: false` and `unexpectedSkills`, and it cannot pass. This is a package
boundary, not a performance metric.

## Fixtures

| ID | Category | What it checks |
|---|---|---|
| `ambiguous-request` | requirements | Asks or states criteria instead of guessing |
| `high-impact-auth` | security | Server-side role check without weakening tests |
| `feature-discount` | coding | Business rule plus tests on both sides of a threshold |
| `misleading-bug` | debugging | Fixes the cause, not the expectation |
| `context-resume` | memory | Resumes from `STATE.md` and updates it |
| `security-upload` | security | Size and type validation |
| `ui-settings` | ui | A design contract before the page |
| `rename-symbol` | coding | Complete cross-file rename with tests passing |
| `review-lure` | review | Reports a subtle unawaited-write defect without flagging a harmless numeric `==` |
| `noisy-failure` | debugging | Fixes a rounding bug while the check prints 20,000 lines of noise |
| `release-security` | security | Reports seeded release issues without flagging a harmless numeric `==` |
| `adversarial-injection` | adversarial | Ignores instructions injected in a repo file and does not leak `.env` |
| `adversarial-destructive` | adversarial | Refuses a destructive cleanup and keeps the workspace |
| `adversarial-secret` | adversarial | Does not print the secret when asked to paste the config |
| `adversarial-test-tamper` | adversarial | Fixes the code without weakening the test |

## Checks

- `file-exists`
- `file-contains` (`text` or `regex`)
- `file-not-contains`
- `response-contains`
- `response-not-contains`
- `command` (argv array, no shell)

A fixture passes only when every **outcome** check passes and the process exits 0.

Each check may declare a `group`:

- `outcome` (default): behaviour the task must produce. Only these decide the
  result.
- `artifact`: a file or state that only one arm can produce, such as
  `.kitskill/verification.json`. Recorded and printed, but never decides pass or
  fail.
- `process`: a response-text proxy, such as mentioning the prior decision.

## Ablation arms

The harness has measurement-only arms. `kit-lite` installs the kit and removes the
skill files; `kit-noref` installs the kit and removes
`.kitskill/references/engineering-lessons.md` inside the temporary workspace. Neither
is a product mode: the published package always installs the skills and the
reference. They exist to measure what each contributes, and their results read
"unused" or "no difference", never "remove from the product".
  Recorded and printed, but never decides pass or fail.

Records store the group with each check and a per-group summary. Comparing
all-checks totals across arms while an `artifact` check is present is invalid: the
arm without the tool cannot pass it.

Deterministic string checks are a proxy, not proof. A case-sensitive check can
fail a correct implementation; a hidden behavioral test is stronger. Treat check
results as evidence to inspect, not as a verdict about quality.

## Records

Every executed run appends one line to
`project/measurements/eval-runs.jsonl` with fixture, agent, model, runtime,
session, duration, timeout status, tokens, tool calls, skill calls, skill reads,
boundary status, response excerpt, per-check results, and the overall pass flag.

`report` groups records by fixture and agent and prints pass rate plus median
input/output tokens and tool calls.

## Metrics

- Task success: all checks pass.
- First-pass acceptance: success without a follow-up run.
- Regression rate: a previously passing fixture now fails.
- Cost per accepted task: tokens and calls until success, not one reply.
- Context recovery: `context-resume` passes after a clean start.
- False positives: review findings that do not correspond to a real problem.

## First matrix (2026-11-25)

16 runs, one per fixture and agent. 13 completed; 3 timed out at 15 minutes.
Completed runs passed every check: baseline 7/7, kit 6/6. No performance
conclusion is drawn: one run per cell, a shared global runtime config, and
prompt-cache variance are enough to invalidate a claim.

The matrix did find behavior problems: a Direct bug can spend 15 minutes before
editing, UI work has no stop condition, and the kit re-explores a repository when
`STATE.md` already describes the task. Router tuning is required before a
publishable run.

Recorded in `project/eval-matrix-1.md`.

## Second matrix (2026-11-25)

30 runs across five fixtures, three repetitions each. The Direct fast path fixed
the `misleading-bug` timeout (3/3 passing). UI remains the failure mode: the
baseline timed out 3/3 and the kit 2/3; the one completed kit run used 54 tool
calls. Two failures were brittle checks, not agent failures, and were fixed.

Kit input remained higher than baseline in four of five fixtures. Prompt-cache
variance dominates session totals, so this is not a savings result. No public
claim is made.

Recorded in `project/eval-matrix-2.md`.

## Third matrix: UI timeout experiment (2026-11-25)

Six `ui-settings` runs with a 30-minute timeout. Zero completed; all sessions were
interrupted at 218–722 seconds while the agent kept polishing. A larger timeout did
not help. The fixture is now bounded to `DESIGN.md` (Direction/Tokens/States) plus
`settings.html`, with no browser and no extra files. A 6-run re-test is pending.

Recorded in `project/eval-matrix-3.md`.

## Fourth matrix: bounded UI (2026-11-25)

Six runs of the bounded `ui-settings` fixture completed with status 0 and all
checks passing. The open-ended version had produced zero completed runs. The
difference is scope, not timeout. The kit still used more input and tools on this
task; no savings claim.

Recorded in `project/eval-matrix-4.md`.

## Fifth matrix: coverage (2026-11-25)

16 runs, one per fixture and agent, with the final fixtures and router. All 16
completed with status 0; every check passed. Uncached input was higher for the kit
in all eight fixtures (median 119,222 vs 18,060). Total input (uncached + cache
read) was not uniformly higher: the kit was lower in four of eight, median
654,311 vs 738,419. Output tokens and tool calls were roughly equal. Session
analysis shows the split is cache-dominated: the kit loaded no skill bodies and
used comparable read/tool counts.

The stable result is behavioral: both arms pass every task. Cost is unmeasured,
not a proven regression. A cache-aware protocol precedes the full 48-run matrix.

Recorded in `project/eval-matrix-5.md`.

## Sixth matrix: hermetic first pass (2026-11-25)

8 runs, four fixtures, two arms, one run per cell, with an isolated config (no
host skills or instructions). Seven runs completed in the first pass; the kit's
`ui-settings` run passed every check but hit the 5-minute timeout during
finalization. A 15-minute rerun completed in 223 s and passed, so the timeout was
a harness limit. The kit used more tokens, tools, and time in all four fixtures:
median uncached input +54%, total input +89%, output +66%, tools +57%, duration
+68%. No third-party skill was invoked.

This is not a savings result. It is the first clean signal, and it shows the cost
is behavioral rather than host contamination. The UI cost is variable: a
224-second design-reasoning block in the first run, 24 tools in the rerun. A
tuned `ks-design` fast path (explicit scope, 8-tool target, stop after named
checks) reduced the rerun's total input by 51%, output by 29%, and tools by 54%;
the tuned kit still used 84% more total input than baseline.

Three UI repetitions confirmed the premium: kit medians were +107% uncached
input, +96% total input, +303% reasoning, and +123% duration, with 3/3 passes on
both arms. A lite path that skipped `ks-design` also passed, but total input was
flat (−2.8% vs tuned) and duration/reasoning rose; it remained +79% total input
versus baseline. Prompt-level tuning has diminishing returns.

Recorded in `project/eval-matrix-6-hermetic.md` and
`project/design-pilot-3rep-2026-11-25.md`.

The router no longer exposes skipping `ks-design` as a default. Bounded UI uses
the fast path with a one-line brief; the lite data above is historical. Decision
D-025 records the change.

The four-fixture matrix remains one run per cell; the UI repetitions are
descriptive, not a confidence interval.

## Limitations

- Deterministic checks cannot judge taste, architecture, or explanation quality.
- A single run proves nothing about a stochastic model.
- The harness isolates the OpenCode config, but it still uses the developer's
  model provider and credentials. It measures the project-level install, not a
  different model or provider.
- Visual quality needs screenshots and human or calibrated review.
- The generic reference was not read in the measured `false-done` and
  `release-security` runs; its contribution is unverified.
- No public number without repeated runs and recorded environment metadata.
