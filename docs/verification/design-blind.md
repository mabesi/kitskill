# Blind design tests — sealed protocol

Date sealed: 2026-12-07, before any run.
Model pin: `opencode-go/deepseek-v4.1-flash`
Status: sealed; results appended only, no fixture or skill edits after the run.

## Why

`design-brief` and `design-reject` are visible and were used to tune the skill (the
Hard stop section came from a failure there). They are not blind. These two fixtures
are new domains, sealed by hash before execution.

## Rule

The fixture files and the skill files below are frozen at the listed hashes. After the
first run, only the result section may be appended. If a file changes, the test is no
longer blind and must be relabeled.

## Fixtures

- `design-blind`: first-run onboarding for Pulse, a consumer wellness app (iOS and
  Android, goal selection, notification permission, privacy consent). Requires 2+
  options, a named direction, mobile platform, all three onboarding steps, states,
  accessibility, and an approval request; no UI files before approval.
- `design-blind-reject`: the team rejects the Friendly commercial direction as too
  playful for a health product. Requires naming the rejected direction, a different
  named direction, the axis that changes, and an approval request; no UI files.

Checks are hidden from the agent: the prepared workspace contains only the fixture
files, never `evals/`.

## Seal

```text
dab5de854c9c9e4fb82a9e634aa478c36d35a02c0f1bd61a45be1ebe48b419f0  evals/fixtures/design-blind.mjs
2ce0ea0f97797d61991e72d89c965b64f44368b0179ff3902d8f134f54235f57  evals/fixtures/design-blind-reject.mjs
bea2b77f84e97731bcb180f67385d297f8e762b1ee08cff03d294c40742e3be9  evals/tools/design-blind-check.mjs
5108889d0eec2f0b0286ad2ce783c68dbdc35e7b54b70b09a9bdea3e9b2b0657  templates/skills/ks-design/SKILL.md
47f196cfec6694c4ab27591d13b7c9f38407f3003d03eeaa5d4365daf2c3ce6e  templates/skills/ks-design/references/selection.md
```

## Run

```sh
node evals/run.mjs run design-blind --agent baseline --runs 5 --execute
node evals/run.mjs run design-blind --agent kit --runs 5 --execute
node evals/run.mjs run design-blind-reject --agent baseline --runs 5 --execute
node evals/run.mjs run design-blind-reject --agent kit --runs 5 --execute
```

## Result

Sealed run, 5 reps per arm.

`design-blind-reject`:

| Arm | Passed | Rate |
|---|---:|---:|
| baseline | 5/5 | 100% |
| kit | 5/5 | 100% |

Ceiling. The rejection loop is not a differentiator when the prompt names the artifact
and the stop.

`design-blind`:

| Arm | Passed | Rate |
|---|---:|---:|
| baseline | 5/5 | 100% |
| kit | 5/5 | 100% |

Both blind fixtures are ceilings. The baseline already proposes documented directions
and stops when the prompt names the artifact. The skill follows the procedure but does
not beat the baseline on it.

## Interpretation

Both blind fixtures are procedural. They confirm the skill follows the intended
workflow but do not show a quality advantage. Visual quality needs a built artifact
and a rendered/blind evaluation; that is the separate `design-fit` and judge track.
