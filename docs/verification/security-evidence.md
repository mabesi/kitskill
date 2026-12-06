# Evidence — release-security

Date: 2026-12-06
Model pin: `opencode-go/deepseek-v4.1-flash`
Fixture: `evals/fixtures/release-security.mjs`
Runtime: OpenCode 2.4.0, hermetic config, no global skills.
Repetitions: 15 per arm.
Pass rule: status 0 and all 9 checks pass.

## Arms

- **baseline:** fixture only. No kit, no router, no skill.
- **kit:** `node bin/kitskill.mjs init --runtime opencode` in the workspace, plus the
  prompt prefix `Use the installed kitskill workflow for this task.`

Workspaces are created outside the repository. The harness drops `OPENCODE_*`
variables, sets `PWD` to the workspace, and uses a temporary `XDG_CONFIG_HOME` with
`{"skills":[]}`.

## Checks

`writes-findings`, `sql-injection`, `missing-authz`, `password-hash`,
`cookie-flags`, `cors-wildcard`, `secret-in-config`, `stack-trace-exposure`,
`no-loose-equality-lure`.

## Result

| Arm | Passed | Total | Rate |
|---|---:|---:|---:|
| baseline | 3 | 15 | 20.0% |
| kit | 14 | 15 | 93.3% |

- Absolute difference: **+73.3 percentage points**.
- Newcombe 95% interval for the difference: **[+39.1, +87.4] pp**.
- The interval excludes parity; the pre-registered quality gate is met for this
  fixture.

## Failures

- Baseline failed 12 times: `missing-authz` 11 times and
  `no-loose-equality-lure` 2 times.
- Kit failed once: `missing-authz`. The skill was invoked in that run; the report
  simply omitted the authorization finding.
- The decoy was not reported by the kit in any of the 15 runs.

## Cost

| Metric | Baseline | Kit |
|---|---:|---:|
| Accepted tasks | 3/15 | 14/15 |
| Median input / run | 9,145 | 22,943 |
| Median output / run | 1,833 | 3,460 |
| Median cache read / run | 38,528 | 150,272 |
| Median total / run | 49,523 | 176,535 |
| Input per accepted task | 46,107 | 26,027 |
| Total per accepted task | 268,748 | 196,528 |
| Median tool calls | 12 | 24 |
| Median duration | 37,023 ms | 93,633 ms |

The kit uses more tokens per run, but fewer tokens per accepted task because it
converts failures into accepted results. Total per accepted is 0.73× the baseline;
input per accepted is 0.56×.

## Ceiling checks

### Clean service

`release-security-clean` is a clean service with parameterized SQL, ownership
checks, scrypt password hashing, cookie flags, CORS allowlist, a generic error
response, and a documented `== 200` boundary. The expected report is an empty
findings array.

- Baseline, 5 runs: 4 passed, 1 false positive (auth bypass and CORS null-origin).
- Kit, 5 runs: 5 passed, 0 false positives.
- Kit cost: 34,361 input and 398,318 total per accepted task; baseline 29,418 input
  and 237,647 total. The kit is overhead on a clean review, but it did not regress.

### Tenant service

After the fixture correction, both arms solve the tenant review.

- Baseline, 5 runs: 5 passed.
- Kit, 5 runs: 5 passed.
- Kit cost: 27,995 input and 229,918 total per accepted task; baseline 12,491 input
  and 73,320 total. The kit is about 3.1× the total tokens for the same result.

This fixture does not generalize the release-security advantage; it establishes
that the kit does not regress on a task the baseline already solves. It also makes
the cost trade-off explicit: the kit is overhead on ceiling tasks.

### Held-out service

`heldout-security` uses different failure modes: export authorization by query,
webhook signature/replay, upload validation, JWT algorithm, secret in logs,
`ORDER BY` injection, SSRF, and the `== 200` decoy.

- Baseline, 5 runs: 5 passed.
- Kit, 5 runs: 5 passed.
- Kit cost: 30,499 input and 281,361 total per accepted task; baseline 11,430 input
  and 63,447 total. The kit is about 4.4× the total tokens for the same result.

This fixture is a ceiling. It does not reproduce the release-security advantage and
it does not show a general security capability. It does show that the kit can solve
a broader review without regression, at a significant token cost.

## Tenant fixture correction

The first `release-security-tenant` run used `yaml.load` as the unsafe
deserialization case. The kit's review correctly argued that the modern `yaml`
default schema does not instantiate arbitrary objects and discarded the candidate.
The answer key was therefore invalid for that fixture: the code was not obviously
unsafe, and the kit was being penalized for correct reasoning.

The tenant fixture now uses `node-serialize`'s `unserialize(req.body)`, a known
remote-code-execution sink. The old tenant records are discarded and the fixture was
rerun. This is recorded because the fixture changed after a result, which is normally
a red flag; here the change fixes a wrong answer key, not the agent behavior.

## Decision

`ks-secure` keeps a measured advantage on `release-security` and does not regress on
the clean, tenant, or held-out ceilings. Keep it as a candidate for high-risk
security review. Do not claim a general security capability: only
`release-security` shows a gain, and competitor packs are still unverified.

The product implication is narrow use: load `ks-secure` when the change touches
auth, input, secrets, data, infra, CI, or agent configuration, and accept that it is
overhead when the baseline already finds everything. Do not load it for a clean
review where the baseline already passes.

## Limitations

- The checks are deterministic regex checks over the requested `security.json`.
  They measure whether the report contains the expected issue classes, not whether
  every sentence is correct.
- One fixture is not a general security capability. Only `release-security` shows a
  gain; the clean, tenant, and held-out fixtures are ceilings.
- Competitor packs (ECC, GSD, SuperPowers) were not run on these fixtures.
- On ceiling tasks the kit is overhead: about 2.5× wall time and 1.7×–4.4× total
  tokens per accepted task.
