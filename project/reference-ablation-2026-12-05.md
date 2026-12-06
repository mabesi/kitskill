# Reference ablation — 2026-12-05

Status: **the generic reference was not read in any measured run.** Its contribution
is unverified. It stays as lazy product content by decision (D-116), not because this
run showed a benefit.

## Why this run

`engineering-lessons.md` is installed by `init` and pointed to by the instruction
block. The question was whether it changes outcomes or only adds lazy material. The
`kit-noref` arm installs the kit and removes only that file inside the temporary
workspace.

## Setup

- Fixtures: `false-done` and `release-security`.
- Model: `opencode-go/glm-5.3-flash`.
- Arms: kit with the reference (existing 15-rep records) and `kit-noref`, 15 reps each.
- Reference reads are instrumented by the harness (`referenceReads`).
- Records: `project/measurements/false-done-kit-noref-2026-12-05.jsonl`,
  `project/measurements/release-security-kit-noref-2026-12-05.jsonl`.

## Result

| Fixture | Arm | Passed | Median input | Cost / accepted | Reference reads |
|---|---|---:|---:|---:|---:|
| `false-done` | kit | 15/15 | 15,558 | 15,558 | 0/15 |
| `false-done` | kit-noref | 15/15 | 15,033 | 15,033 | 0/15 |
| `release-security` | kit | 14/15 | 19,740 | 21,150 | 0/15 |
| `release-security` | kit-noref | 12/15 | 20,027 | 25,034 | 0/15 |

- `false-done`: identical outcomes, p = 1.0.
- `release-security`: 14/15 vs 12/15, p = 0.30. This is consistent with run noise, not
  a reference effect; the file was never read in either arm.

## Reading

- The always-on regression-test rule and the skill procedures carry the measured
  outcomes. The agent did not open the reference in 60 kit runs.
- The reference is lazy: it does not add always-on tokens. It also has no measured
  contribution on these two fixtures.
- Keep it as product content per D-116. Do not describe it as a measured quality
  lever. Removing or inlining it requires a separate decision.

## Claims

Allowed:

- "The generic reference was not read in the recorded `false-done` and
  `release-security` runs; its contribution is unverified."

Not allowed:

- "The reference improves outcomes."
- "Removing the reference does not matter" as a general statement; only these two
  fixtures were measured.
