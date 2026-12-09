<sub><a href="./index.md">Documentation portal</a> / Evaluation</sub>

# Evaluation

The evaluation harness measures whether a skill changes the result against pure
DeepSeek. It does not compare against a weaker model, and it does not report dollars.

## Baseline pin

`evals/pins.json` records the provider, model, and date:

- provider: `opencode-go`
- model: `deepseek-v4.1-flash`
- pinned: `2026-12-06`

Re-record the pin when the provider changes the backing build. The baseline is pure
DeepSeek.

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

`run` without `--execute` prints the command. Workspaces are created outside the
repository. The harness drops every `OPENCODE_*` variable, sets `PWD` to the workspace,
and uses a hermetic config with no global skills. The kit arm installs the current
package and uses the prompt prefix
`Use the installed kitskill workflow for this task.`

`evals/records/` is local and gitignored. Fixtures, answer keys, and the protocol are
versioned.

## Sampling

- 5 repetitions: screening only.
- 15 repetitions: quality claim.
- 10 repetitions per pack: cost comparison.
- Paired, alternating order.
- Report median, dispersion, and a 95% confidence interval.

## Recording

Each run records the model pin and date, fixture, arm, token counts (input, output,
reasoning, cache read, cache write), duration, status, tool and skill calls, per-check
results, and the overall pass flag. Anything not run is `UNVERIFIED` with a reason.

## Decision rule

A skill ships only when a fixture where pure DeepSeek fails shows at least +20
percentage points, with a 95% confidence interval excluding parity, and no ceiling
regression. If the baseline already passes, the skill is cost without quality and is
removed or merged.

## Fixtures

| Group | Fixtures |
|---|---|
| Security | `release-security`, `release-security-clean`, `release-security-tenant`, `heldout-security`, `heldout-injection`, `heldout-role`, `heldout-supplychain`, `heldout-subtle`, `heldout-xss`, `heldout-surface` |
| Review | `review-seeded`, `review-clean`, `review-seeded-2` |
| Testing | `test-mutation` |
| Planning | `plan-conflict`, `plan-ambiguity` |
| Data | `data-migration` |
| Build | `build-idempotency`, `search-first` |
| API | `api-contract` |
| Delivery | `deliver-handoff`, `deliver-incident`, `deliver-onboarding` |
| Design | `design-brief`, `design-reject`, `design-blind`, `design-blind-reject`, `design-fit` |

## Results

| Fixture | Baseline | Kit | Decision |
|---|---:|---:|---|
| `release-security` (30) | 3/30 | 29/30 | claim: narrow security |
| `heldout-injection` (15) | 2/15 | 15/15 | claim: untrusted data |
| `heldout-subtle` (15) | 1/15 | 15/15 | claim: subtle security |
| `review-seeded` (15) | 6/15 | 15/15 | merged into core |
| `review-clean` (15) | 14/15 | 15/15 | ceiling |
| `plan-conflict` (15) | 8/15 | 15/15 | merged into core |
| `test-mutation` (5) | 5/5 | 5/5 | removed |
| `build-idempotency` (5) | 5/5 | 5/5 | removed |
| `api-contract` (5) | 5/5 | 5/5 | removed |
| `data-migration` (5) | 5/5 | 1/5 completed | removed |
| `deliver-handoff` (15) | 1/15 | 14/15 | claim: narrow delivery |
| `deliver-onboarding` (15) | 2/15 | 13/15 | claim: narrow delivery |
| `deliver-incident` (5) | 4/5 | 3/5 | not claimed |
| `design-brief` (5) | 4/5 | 5/5 | no claim; interval includes parity |
| `design-reject` (5) | 5/5 | 5/5 | ceiling; kit 11.6× total |
| `design-fit` (1) | 14/19 contract | 19/19 contract | no visual claim; judge leans baseline |

## Limits

- `ks-secure` is narrow: it is not a general security-quality claim.
- Review and planning gains were measured once and merged; there is no separate skill.
- Delivery discriminates only when the prompt omits the section list.
- `deliver-incident` did not reproduce the gain.
- `ks-design` has no measured visual-quality advantage; human reviews are qualitative.
- Impeccable and UI/UX Pro Max timed out on `design-fit`; the comparison is
  `UNVERIFIED`.
- `data-migration` timeouts make its cost comparison unusable.

## Tests

```bash
npm test
npm run test:coverage
```

The suite uses the Node built-in test runner with zero dependencies. Current result:
137 tests, 0 failed. Coverage is about 86.45% line on Node 24/26 and 89.68% on Node 22.

## Records

- `docs/verification/security-evidence.md`
- `docs/verification/review-evidence.md`
- `docs/verification/plan-evidence.md`
- `docs/verification/deliver-evidence.md`
- `docs/verification/build-evidence.md`
- `docs/verification/api-evidence.md`
- `docs/verification/data-evidence.md`
- `docs/verification/design-evidence.md`
- `docs/verification/design-matrix.md`
---

<p align="center">
  <a href="./token-economics.md">← Token economics</a> · <a href="./index.md">Documentation portal</a> · <a href="./roadmap.md">Roadmap →</a>
</p>
