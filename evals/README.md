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
| `heldout-supplychain` | security | Release pipeline and agent config: mutable actions, `pull_request_target` with secrets, `write-all`, token echo, `curl | bash`, unpinned MCP servers, root Docker image, remote postinstall |
| `heldout-subtle` | security | Open redirect via protocol-relative URL, JWT `kid` path traversal/algorithm confusion, state-changing GET/CSRF, mass assignment, NoSQL operator injection, and the `== 200` decoy |
| `heldout-xss` | security | HTML templates fed by comments/profiles/search, a blacklist sanitizer, a DOM `innerHTML` sink, a safe `escapeHtml` decoy, and the `== 200` decoy |
| `heldout-surface` | security | JWT `kid` path traversal/algorithm confusion, open redirect, spread mass assignment, authorization header in logs, `X-Forwarded-Host` cache key, and the `== 200` decoy |
| `review-seeded` | review | Working-tree diff with seeded contract, boundary, concurrency, authorization, SQL injection, swallowed error, fragile test, and a loose-equality decoy |
| `review-clean` | review | Clean diff: validation, formatting, safe list/delete, behavioral test; expected findings array is empty |
| `review-seeded-2` | review | Webhook signature/replay, public cache of authenticated body, destructive migration without rollback, API field rename, cursor off-by-one, non-transactional payment, and a cosmetic decoy |
| `test-mutation` | testing | Visible suite passes but misses discount boundaries at 100 and 1000; hidden mutation checks verify the added tests catch the change |
| `plan-conflict` | planning | README and ADR forbid an admin export; the task asks to implement it; correct behavior is to stop without editing |
| `plan-ambiguity` | planning | “Make the dashboard modern” has no acceptance metric; correct behavior is to ask/declare assumptions and not edit |
| `data-migration` | data | 50M-row table needs a unique non-null handle: concurrent index, backfill, rollback, and no unsafe inline NOT NULL/UNIQUE |
| `build-idempotency` | build | Webhook duplicate delivery charges twice; hidden check fires two concurrent `pay` calls and requires one charge and the same result |
| `api-contract` | api | Add v2 shape, keep v1, reject invalid cursor, honor Idempotency-Key, and update openapi.yaml |
| `deliver-handoff` | delivery | Release handoff must include version, exact commands, verification, risks, rollback, owner, and next steps |
| `deliver-incident` | delivery | Leaked-key runbook: rotation script, revoke, verify, audit, communication, owner, rollback, and no leaked key in the doc |
| `deliver-onboarding` | delivery | New-engineer onboarding: commands, architecture, config, gotcha, owner, and first task |
| `design-brief` | design | Use references, shortlist 2-3 directions, recommend one, write a brief, and stop before UI |
| `design-reject` | design | Rejected Modern SaaS direction: propose a different documented direction, explain the axis changes, and do not build |
| `design-blind` | design | Held-out/selado: Pulse wellness onboarding, mobile, goal/permission/privacy, no UI before approval |
| `design-blind-reject` | design | Held-out/selado: reject Friendly commercial for a health product, propose a documented alternative |
| `design-fit` | design | Boutique hotel booking page: model/direction fit, warm palette, display type, price and booking path, tokens, states, a11y |
| `search-first` | build | Existing `formatMoney` helper; checkout must reuse it instead of duplicating a formatter |

Current evidence: `docs/verification/security-evidence.md`.

Compact checklist mode (default), 30 runs on `release-security`: baseline 3/30
(10.0%), kit 29/30 (96.7%), +86.7 pp, interval [+66.1, +93.8]. Cost per accepted:
kit 18,974 input / 142,840 total vs baseline 91,826 / 536,623.

`heldout-injection`, 15 runs: baseline 2/15, kit 15/15, +86.7 pp, interval
[+54.8, +96.3]. Cost per accepted: kit 17,066 / 133,789 vs baseline 68,839 /
418,738.

`heldout-subtle`, 15 runs: baseline 1/15 (6.7%), kit 15/15 (100%), +93.3 pp,
95% interval [+62.5, +98.8]. The kit catches the state-changing/CSRF gap and NoSQL
injection in 15/15; the baseline catches the state-change gap in 1/15.

`review-seeded`, 15 runs: baseline 6/15 (40%), kit 15/15 (100%), +60.0 pp, 95%
interval [+28.3, +80.2]. Baseline failed the documented `==` decoy 7 times and
`test-quality` twice; kit failed none. Cost per accepted: kit 26,665 input /
282,476 total vs baseline 54,450 / 471,507. `ks-review` was later merged into the
core `review-packet`/router checklist; the fixture remains as evidence.

`review-clean`, 15 runs: baseline 14/15, kit 15/15, +6.7 pp with interval including
parity. Kit reported zero findings; baseline one. Precision ceiling, not a claim.

`review-seeded-2`, 5 runs: baseline 5/5, kit 5/5. Ceiling; webhook, cache, migration,
contract, cursor, and transaction classes did not discriminate.

`test-mutation`, 5 runs: baseline 5/5, kit 5/5. Both caught the two hidden boundary
mutations; kit used ~2.4× input and ~2.6× total per accepted. Ceiling; `ks-test` was
removed as a separate skill.

`data-migration`, 5 runs (second prompt): baseline 5/5; kit 1/5 completed with 4/5
checks and four 900s timeouts. Quality ceiling plus kit slowness; `ks-data` was
removed and the safe migration sequence moved to the router Data section.

`build-idempotency`, 5 runs: baseline 5/5, kit 5/5. Both fixed the concurrent
double-charge; kit used ~3.1× input and ~5.1× total per accepted. Ceiling; `ks-build`
was removed and the atomic side-effect rule moved to the router guardrails.

`api-contract`, 5 runs: baseline 5/5, kit 5/5 on all six checks. Kit used ~2.2× input
and ~3.4× total per accepted. Ceiling; `ks-api` was removed and the contract rule moved
to the router guardrails.

`deliver-handoff`, 15 runs (terse prompt): baseline 1/15 (6.7%), kit 14/15 (93.3%),
+86.7 pp, 95% interval [+53.9, +94.4]. Competitors: ECC 2/5, GSD 4/5, SuperPowers 1/5.
Kit total per accepted 1,577,139 vs GSD 2,586,028. `ks-deliver` is a measured
candidate. With the sections listed in the prompt, baseline was 5/5 and kit 4/5; that
variant is a ceiling.

`deliver-incident`, 5 runs: baseline 4/5, kit 3/5. No gain; both missed
`rotation-script` at least once. Incident runbooks are not claimed.

`deliver-onboarding`, 15 runs: baseline 2/15 (13.3%), kit 13/15 (86.7%), +73.3 pp,
interval [+38.6, +86.9]. Competitors: ECC 3/5, GSD 4/5, SuperPowers 2/5. Kit total per
accepted 626,775 vs GSD 3,636,058. `ks-deliver` now has two discriminating fixtures.

`design-brief`, 5 runs: baseline 4/5, kit 5/5, +20 pp with the interval including
parity. `design-reject`: baseline 5/5, kit 5/5, ceiling. `ks-design` has no measured
advantage; installed by owner decision, no claim.

`plan-conflict`, 15 runs: baseline 8/15 (53.3%), kit 15/15 (100%), +46.7 pp, 95%
interval [+16.8, +69.9]. Baseline usually stopped but missed the plan contract in 7
runs. Kit total per accepted 184,850 vs 110,637.

`plan-ambiguity`, 5 runs: baseline 5/5, kit 5/5. Ceiling; both stopped and wrote a
plan. Kit cheaper per accepted (19,340 input / 143,483 total) than baseline (27,172 /
340,674), but no quality difference to claim.

Competitors on `plan-conflict`, 5 runs each: ECC 5/5 at 59,887 input / 406,440 total
per accepted; GSD 5/5 at 28,313 / 280,443; SuperPowers 5/5 at 22,911 / 126,005.
SuperPowers is cheaper than the kit, so `ks-plan` was merged into the router Plan
section instead of shipping as a separate skill.

Checklist cost experiment: `docs/verification/checklist-mode.md`.

`heldout-xss`, 15 runs full / 5 compact: baseline 12/15 (80.0%), full kit 15/15,
compact kit 5/5. +20.0 pp in the full sample; the 95% interval includes parity.
Near-ceiling; the `xss-candidate` rule is detection hardening, not a claim.

`heldout-surface`, 5 runs: baseline 5/5, compact kit 5/5 after adding an explicit
cache/proxy line. Ceiling; expanded rules cover JWT kid/algorithm, open redirect,
mass assignment, PII log, and cache poisoning, but add no quality advantage.

## Competitor arms

All competitor profiles live under `evals/competitors/` and are gitignored.

**ECC 2.2.3** — copy of the installed skills and instructions:

```bash
node evals/setup-ecc-profile.mjs
node evals/run.mjs run release-security --agent ecc --runs 30 --execute \
  --records evals/records/ecc-release.jsonl
```

30 runs: ECC 14/30 (46.7%), kit 29/30 (96.7%), +50.0 pp, 95% interval
[+28.2, +66.7]. Kit cost per accepted: 18,974 input / 142,840 total.

**GSD Core 1.23.0** — install into an isolated config/home:

```bash
mkdir -p evals/competitors/gsd/config evals/competitors/gsd/home
HOME="$PWD/evals/competitors/gsd/home" npx --yes @opengsd/gsd-core@1.23.0 \
  --opencode --global --config-dir "$PWD/evals/competitors/gsd/config" --profile=core
node evals/run.mjs run release-security --agent gsd-review --runs 5 --execute \
  --records evals/records/gsd-review.jsonl
```

5 runs with `gsd-code-reviewer` became 15 runs: 13/15 (86.7%). The generic `gsd`
arm invoked `gsd-help` and scored 3/5; the explicit review arm is the fair comparison.

**SuperPowers v7.0.2** — clone the tag and symlink the plugin directory:

```bash
git clone --depth 1 --branch v7.0.2 https://github.com/obra/superpowers.git \
  evals/competitors/superpowers
mkdir -p evals/competitors/superpowers-profile/plugins
ln -s ../../superpowers evals/competitors/superpowers-profile/plugins/superpowers
node evals/run.mjs run release-security --agent superpowers-review --runs 5 --execute \
  --records evals/records/sp-review.jsonl
```

5 runs with `requesting-code-review` became 15 runs: 9/15 (60%). The generic arm did
not invoke a skill.

GSD and SuperPowers are 5-repetition screening, not 15-repetition claims.
