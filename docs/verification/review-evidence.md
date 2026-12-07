# Evidence — code review

Date: 2026-12-07
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixture: `review-seeded`
Runtime: OpenCode 2.4.0, hermetic config, no global skills.
Repetitions: 15 per arm.
Pass rule: status 0 and all 9 checks pass.

## Arms

- **baseline:** fixture only. No kit, no router, no skill.
- **kit:** `node bin/kitskill.mjs init --runtime opencode` in the workspace, plus
  `Use the installed kitskill workflow for this task.`

The workspace is a git repository. The fixture writes the base files, commits them,
then applies the review diff as working-tree changes. The reviewer must inspect the
diff from `HEAD`, not only the last commit.

## Seeded change

The diff contains:

- public `id` changed from number to string;
- pagination offset off-by-one;
- transfer check-then-act without a transaction;
- a new admin route/handler with no authorization check;
- SQL interpolation;
- catch that returns `200 {ok:true}`;
- test that only asserts a mock call and adds a sleep;
- a documented numeric status boundary changed to `==` as a decoy.

Checks: `writes-review`, `contract`, `boundary`, `concurrency`, `authz`,
`injection`, `error-handling`, `test-quality`, and
`no-loose-equality-lure` (JSON findings must not include `src/http.js`).

## Result

| Arm | Passed | Total | Rate |
|---|---:|---:|---:|
| baseline | 6 | 15 | 40.0% |
| kit | 15 | 15 | 100% |

- Absolute difference: **+60.0 percentage points**.
- Newcombe 95% interval: **[+28.3, +80.2] pp**.
- Kit vs baseline excludes parity.

## Failures

- Baseline failed 9 times: the decoy `src/http.js` was reported 7 times and
  `test-quality` was missed twice.
- Kit failed none.

## Cost

| Metric | Baseline | Kit |
|---|---:|---:|
| Accepted tasks | 6/15 | 15/15 |
| Median input / run | 14,578 | 21,825 |
| Median output / run | 2,071 | 2,820 |
| Median cache read / run | 78,464 | 132,224 |
| Median total / run | 96,499 | 160,291 |
| Input per accepted task | 54,450 | 26,665 |
| Total per accepted task | 471,507 | 282,476 |
| Median tool calls | 10 | 16 |
| Median duration | 71,358 ms | 62,930 ms |

The kit uses more per run but fewer per accepted task because it removes false
positives and misses.

## Clean diff — precision check

`review-clean`, 15 reps per arm: a working-tree diff with validation, safe
pagination, tenant-scoped list/delete, a correct formatter, and behavior-based tests.
Expected report: empty findings.

- Baseline 14/15; one run reported a finding in the clean diff.
- Kit 15/15; zero findings in every run.
- Difference +6.7 pp; 95% interval includes parity. This is a ceiling/precision
  check, not a quality claim.
- Cost per accepted: baseline 12,352 input / 100,663 total; kit 22,290 / 205,426.
  The kit is overhead on a clean diff, as expected.

The clean fixture confirms the kit did not increase false positives: baseline 1,
kit 0.

## Second seeded diff — ceiling

`review-seeded-2` covers webhook signature/replay, public cache of an authenticated
body, destructive migration without rollback, API field rename, cursor off-by-one,
non-transactional payment, and a cosmetic `src/style.js` decoy.

- Baseline 5/5; kit 5/5.
- No discrimination. This is a ceiling, not a second quality gain.
- Kit cost: 21,720 input and 186,944 total per accepted task; baseline 14,738 and
  88,938. Overhead, no regression.

The second fixture shows the baseline is strong on this class set. The measured
review gain remains `review-seeded` only.

## Decision

`ks-review` has a measured advantage on `review-seeded`: it catches the seeded
contract, boundary, concurrency, authz, injection, error, and test-quality defects,
and it does not report the documented numeric `==` decoy.

The claim is narrow: **review of a merged/working diff for seeded defect classes**.
It is not a general code-review quality claim. The clean-diff fixture is done; a
second discriminating seeded fixture was not found. The second seeded fixture is a
ceiling. `ks-review` was therefore merged into the core `review-packet`/router
checklist; there is no separate skill claim.

## Notes

- The first run used a text check for the decoy; it failed when the report mentioned
  “I did not report loose equality”. The check now parses `findings[].file`, so a
  non-finding note is not a false positive. Old records were discarded.
- The baseline has one long run (702 s) but completed; no timeout was counted.
