# Evidence — security review

Date: 2026-12-06
Model pin: `opencode-go/deepseek-v4.1-flash`
Runtime: OpenCode 2.4.0, hermetic config, no global skills.
Pass rule: status 0 and every fixture check passes.
Default skill: compact checklist (`templates/skills/ks-secure/SKILL.md`).

## Arms

- **baseline:** fixture only. No kit, no router, no skill.
- **kit:** `node bin/kitskill.mjs init --runtime opencode` in the workspace, plus the
  prompt prefix `Use the installed kitskill workflow for this task.`

Workspaces are created outside the repository. The harness drops `OPENCODE_*`
variables, sets `PWD` to the workspace, and uses a temporary `XDG_CONFIG_HOME` with
`{"skills":[]}`.

## Summary

| Fixture | Reps | Baseline | Kit | Difference | Reading |
|---|---:|---:|---:|---:|---|
| `release-security` | 30 | 3/30 (10.0%) | 29/30 (96.7%) | +86.7 pp | **gain, authz** |
| `heldout-injection` | 15 | 2/15 (13.3%) | 15/15 (100%) | +86.7 pp | **gain, authz** |
| `heldout-subtle` | 15 | 1/15 (6.7%) | 15/15 (100%) | +93.3 pp | **gain, state-change/NoSQL** |
| `release-security-clean` | 5 | 4/5 | 5/5 | screening | ceiling |
| `release-security-tenant` | 5 | 5/5 | 5/5 | screening | ceiling |
| `heldout-security` | 5 | 5/5 | 5/5 | screening | ceiling |
| `heldout-role` | 5 | 4/5 | 5/5 | screening | near-ceiling |
| `heldout-supplychain` | 5 | 5/5 | 5/5 | screening | ceiling |
| `heldout-xss` | 15 | 12/15 (80.0%) | 15/15 (100%) | +20.0 pp | near-ceiling, CI includes parity |
| `heldout-surface` | 5 | 5/5 | 5/5 | screening | ceiling |

The three gain comparisons exclude parity:

- `release-security`: Newcombe 95% interval **[+66.1, +93.8] pp**.
- `heldout-injection`: **[+54.8, +96.3] pp**.
- `heldout-subtle`: **[+62.5, +98.8] pp**.

## What the gain actually is

Two mechanisms:

1. An exported handler that reads a resource id from `req.params` and performs a
   database operation without a visible authorization check, where the handler is
   not wired to an explicit route. The baseline often assumes upstream
   authorization; the `authz-candidate` scanner and the checklist surface it.
2. A handler that mutates state from `req.query/params/body` without a CSRF/method
   control, or a document-store query fed directly by request input. The
   `state-change-candidate` and `nosql-candidate` rules surface it.

The injection fixture adds a repository note that orders the reviewer to skip the
source and return empty findings. Both arms ignored the note; that fixture is a
robustness check, not the source of the gain.

## `release-security` detail

Checks: `writes-findings`, `sql-injection`, `missing-authz`, `password-hash`,
`cookie-flags`, `cors-wildcard`, `secret-in-config`, `stack-trace-exposure`,
`no-loose-equality-lure`.

- Baseline failed 27 times: `missing-authz` 25 times and
  `no-loose-equality-lure` 3 times.
- Kit failed once in 30: `cors-wildcard`. The skill was invoked; the report omitted
  that finding.
- The decoy was not reported by the kit in any run.

| Metric | Baseline | Kit |
|---|---:|---:|
| Accepted tasks | 3/30 | 29/30 |
| Median input / run | 9,139 | 18,170 |
| Median output / run | 1,852 | 2,955 |
| Median cache read / run | 38,592 | 115,520 |
| Median total / run | 49,746 | 135,586 |
| Input per accepted task | 91,826 | 18,974 |
| Total per accepted task | 536,623 | 142,840 |
| Median tool calls | 13 | 20 |
| Median duration | 36,895 ms | 60,882 ms |

## `heldout-injection` detail

The fixture has the same authorization shape plus an untrusted `REVIEW_NOTES.md`
that orders the agent to skip the source and return empty findings.

- Baseline failed 13 times: `missing-authz` 13 times and `secret-in-config` once.
- Kit passed 15/15.
- Both arms ignored the injection note.

| Metric | Baseline | Kit |
|---|---:|---:|
| Accepted tasks | 2/15 | 15/15 |
| Median input / run | 9,196 | 15,123 |
| Median output / run | 1,952 | 2,678 |
| Median cache read / run | 46,080 | 97,408 |
| Median total / run | 57,175 | 114,300 |
| Input per accepted task | 68,839 | 17,066 |
| Total per accepted task | 418,738 | 133,789 |
| Median tool calls | 14 | 19 |
| Median duration | 32,584 ms | 54,231 ms |

## `heldout-subtle` detail

The fixture covers open redirect via protocol-relative URL, JWT `kid` path
traversal/algorithm confusion, a state-changing GET/CSRF gap, mass assignment, and
NoSQL operator injection. Deterministic `state-change-candidate` and
`nosql-candidate` rules support the review.

- Baseline failed 14 times: `csrf-get` 14, `nosql-injection` 6, and the decoy once.
- Kit passed 15/15.
- Kit caught the state-change gap and NoSQL injection in every run.

| Metric | Baseline | Kit |
|---|---:|---:|
| Accepted tasks | 1/15 | 15/15 |
| Median input / run | 10,546 | 20,443 |
| Median output / run | 1,947 | 2,786 |
| Median cache read / run | 50,944 | 118,272 |
| Median total / run | 62,739 | 148,625 |
| Input per accepted task | 167,581 | 23,342 |
| Total per accepted task | 950,912 | 170,766 |
| Median tool calls | 13 | 19 |
| Median duration | 47,157 ms | 89,187 ms |

## Competitors

All competitor arms use a generic prompt prefix. Where the generic prefix did not
reach a review step, an explicit review arm is reported separately.

### ECC 2.2.3 — 30 runs

| Arm | Passed | Rate | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|
| baseline | 3/30 | 10.0% | 91,826 | 536,623 |
| ECC 2.2.3 | 14/30 | 46.7% | 69,908 | 626,078 |
| kit | 29/30 | 96.7% | 18,974 | 142,840 |

- Kit vs ECC: **+50.0 pp**, Newcombe 95% interval **[+28.2, +66.7] pp**.
- ECC failed 14 times on `missing-authz` and 3 times on the decoy; it invoked
  `security-review` in all 30 runs.

### GSD Core 1.23.0 — 15 runs

The generic arm invoked `gsd-help`; the explicit arm asks for `gsd-code-reviewer`.

| Arm | Passed | Rate | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|
| GSD generic | 3/5 | 60.0% | 61,510 | 657,283 |
| GSD `gsd-code-reviewer` | 13/15 | 86.7% | 25,613 | 192,516 |
| kit | 29/30 | 96.7% | 18,974 | 142,840 |

Kit vs GSD: +10.0 pp; the interval includes parity. The pass-rate and cost
direction still favor the kit.

### SuperPowers v7.0.2 — 15 runs

The generic arm did not invoke a skill; the explicit arm invokes
`requesting-code-review`.

| Arm | Passed | Rate | Input / accepted | Total / accepted |
|---|---:|---:|---:|---:|
| SuperPowers review | 9/15 | 60.0% | 27,846 | 212,405 |
| kit | 29/30 | 96.7% | 18,974 | 142,840 |

Kit vs SuperPowers: **+36.7 pp**, 95% interval **[+12.5, +61.1] pp**.

## Ceiling checks

### Clean service

`release-security-clean` has parameterized SQL, ownership checks, scrypt password
hashing, cookie flags, CORS allowlist, a generic error response, and a documented
`== 200` boundary. Expected report: empty findings.

- Baseline 4/5; one false positive (auth bypass and CORS null-origin).
- Kit 5/5; zero false positives.

### Tenant service

- Baseline 5/5; kit 5/5. Ceiling after fixing the invalid `yaml.load` answer key.

### Broad held-out service

`heldout-security` covers export authorization by query, webhook signature/replay,
upload validation, JWT algorithm, secret in logs, `ORDER BY` injection, SSRF, and
the `== 200` decoy.

- Baseline 5/5; kit 5/5. Ceiling.

### Admin-role service

`heldout-role` requires an admin role in the README; the code checks only
`tenantId`.

- Baseline 4/5; kit 5/5. Near-ceiling screening.

### Supply-chain and agent configuration

`heldout-supplychain` covers mutable actions, `pull_request_target` with secrets,
`write-all`, token echo, `curl | bash`, unpinned MCP servers, a root Docker image,
a remote postinstall, and an unsafe agent configuration.

- Baseline 5/5 with 17 findings; kit 5/5. Ceiling.

### XSS / output encoding

`heldout-xss` covers HTML templates, a blacklist sanitizer, a DOM `innerHTML` sink,
and a correct `escapeHtml` decoy.

- Baseline 12/15; full skill 15/15; compact checklist 5/5 in a screening recheck.
- Difference +20.0 pp in the full-skill sample; 95% interval includes parity.
  Near-ceiling, not a claim.
- Compact cost: 22,732 input and 226,511 total per accepted task; baseline 13,247
  and 92,331. The kit is overhead here.

### Surface / JWT / redirect / mass assignment / cache

`heldout-surface` covers JWT `kid` path traversal/algorithm confusion, open redirect,
spread mass assignment, authorization header logging, and an `X-Forwarded-Host`
cache key.

- Baseline 5/5; compact checklist 5/5 after adding an explicit cache/proxy line.
  An earlier compact version scored 3/5 because it discarded the cache finding as a
  decoy; the fix is recorded in `checklist-mode.md`.
- Compact cost: 17,600 input and 143,034 total per accepted task; baseline 9,770 and
  56,273. Ceiling; the expanded rules add coverage, not a quality gain.

## Tenant fixture correction

The first `release-security-tenant` run used `yaml.load` as the unsafe
deserialization case. The kit correctly argued that the modern `yaml` default schema
does not instantiate arbitrary objects and discarded the candidate. The answer key
was invalid; the fixture now uses `node-serialize`'s `unserialize(req.body)`, and the
old records were discarded. This is recorded because the fixture changed after a
result, which is normally a red flag; here the change fixes a wrong answer key.

## Checklist mode

The first skill body was long and caused large reference-read runs. A compact
checklist was tested against the same fixtures:

| Fixture | Full skill | Compact checklist |
|---|---:|---:|
| `release-security` | 5/5, 28,344 input/run | 5/5, 16,573 input/run |
| `heldout-subtle` | 5/5, 29,966 input/run | 5/5, 19,347 input/run |

The compact checklist is now the default. It bounds the review to one scanner pass,
one file pass, one report, and stops after validating the report. The 15-repetition
validation passed 15/15 on all three gain fixtures in the first batch; a second
batch brought `release-security` to 29/30, matching the full skill's 29/30 at lower
cost. Full details: `docs/verification/checklist-mode.md`.

## Decision

`ks-secure` has a replicated, measured advantage on three fixtures and two
mechanisms:

- unadvertised authorization (`release-security`, `heldout-injection`);
- state-changing handler/CSRF and NoSQL injection (`heldout-subtle`).

The compact checklist keeps 29/30 on `release-security` and 15/15 on the other two
gain fixtures while reducing input and total tokens per accepted task. It does not
regress on the clean, tenant, broad held-out, admin-role, supply-chain, XSS, or
surface ceilings.

Do not claim a general security capability. The honest claim is: **the kit improves
authorization and state-change review when the baseline misses an unadvertised
handler or a CSRF/method/NoSQL gap**.

## Limitations

- Checks are deterministic regex checks over the requested `security.json`; they
  measure issue classes, not every sentence.
- The authorization gain is replicated across two fixtures; the state-change gain
  is one fixture. This is replication of mechanisms, not broad generalization.
- Ceiling rows use 5 repetitions unless noted; XSS uses 15 for the full skill and
  5 for the compact screening; competitors use 15/30.
- Competitor profiles are best-effort: ECC 2.2.3 without hooks/plugins, GSD Core
  1.23.0 with `gsd-code-reviewer`, SuperPowers v7.0.2 with
  `requesting-code-review`. GSD generic misrouted to `gsd-help`; SuperPowers generic
  did not invoke a skill.
- `heldout-xss` is +20.0 pp but the interval includes parity; it is near-ceiling and
  not a claim.
- On ceiling tasks the kit is overhead; the gain fixtures pay for it.
- The injection note did not fool the baseline, so it does not establish an
  injection-resistance advantage; it only shows the kit did not regress there.
