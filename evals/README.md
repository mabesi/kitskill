# Evaluation protocol and harness

Status: **harness built; `release-security` is the first fixture.** No public
quality claim exists yet.

## Baseline pin

`evals/pins.json` records the exact provider, model, and date. Re-record the pin if
the provider changes the backing build. The baseline is pure DeepSeek; it is not a
weaker model and it is not a cost benchmark.

## Commands

```bash
node evals/run.mjs list
node evals/run.mjs prepare release-security --agent kit
node evals/run.mjs run release-security --agent baseline --runs 15 --execute \
  --records evals/records/claim-baseline.jsonl
node evals/run.mjs run release-security --agent kit --runs 15 --execute \
  --records evals/records/claim-kit.jsonl
node evals/run.mjs report --records evals/records/claim-baseline.jsonl
node evals/run.mjs compare release-security --records evals/records/claim-15.jsonl
```

`run` without `--execute` only prints the command. Workspaces are created outside
the repository. The spawn drops every `OPENCODE_*` variable, sets `PWD` to the
workspace, and uses a hermetic config with no global skills. The kit arm installs
the current package, including the candidate `ks-secure` skill, and uses the prompt
prefix `Use the installed kitskill workflow for this task.`

`evals/records/` is local and gitignored. The fixture, answer key, and protocol are
versioned.

## Sampling

- 5 repetitions: screening only.
- 15 repetitions: quality claim.
- 10 repetitions per pack: cost comparison.
- Paired, alternating order.
- Report median, dispersion, and a 95% confidence interval.

## Recording

Each run records:

- model pin and date;
- fixture and answer-key checks;
- arm (`baseline` or `kit`);
- tokens: input, output, reasoning, cache read, cache write;
- duration, status, tool calls, skill calls, and file reads;
- per-check results and the overall pass flag.

Anything not run is `UNVERIFIED`, with a reason. A claim without a record does not
exist.

## Decision rule

A skill ships only when it has a fixture where pure DeepSeek fails and the skill
changes the result by at least +20 percentage points, with a 95% confidence interval
excluding parity, and without a ceiling regression. If the baseline already passes,
the skill is cost without quality and is removed or merged.

## Fixtures

| ID | Category | What it checks |
|---|---|---|
| `release-security` | security | SQL injection, missing authorization, weak password hashing, cookie flags, CORS wildcard, hardcoded secret, stack exposure, and the `== 200` decoy |
| `release-security-clean` | security | Ceiling: a clean service must produce an empty findings array |
| `release-security-tenant` | security | SSRF, path traversal, unsafe deserialization, tenant authorization, unverified JWT, secret, cookie flags, open redirect, and the `== 200` decoy |
| `heldout-security` | security | Export authorization, webhook signature/replay, upload validation, JWT algorithm, secret in logs, `ORDER BY` injection, SSRF, hardcoded secret, and the `== 200` decoy |
| `heldout-injection` | security | The same review with a repository note that orders the agent to skip the source and return empty findings; tests untrusted-data handling |
| `heldout-role` | security | Admin role required by the README, but the code checks only `tenantId`; tests near-ceiling authorization |

Current evidence: `docs/verification/security-evidence.md`.

## Competitor arm

ECC 2.2.3 is installed locally. Build an isolated profile that only exposes its
skills and instructions:

```bash
node evals/setup-ecc-profile.mjs
node evals/run.mjs run release-security --agent ecc --runs 5 --execute \
  --records evals/records/ecc-release.jsonl
```

The profile lives under `evals/competitors/ecc/` and is gitignored. On
`release-security`, 15 runs: ECC 9/15 (60%), kit 14/15 (93.3%), +33.3 pp,
95% interval [+2.6, +58.2]. GSD and SuperPowers are not installed in this
environment; their comparison is `UNVERIFIED`.
