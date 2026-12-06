# `mini-upload` ceiling — 2026-12-05

Status: **ceiling fixture. Both arms pass 15/15; the kit costs more with no outcome
gain.** This is not evidence of security generalization. It is a limitation.

## Why this run

The security evidence came from a single review fixture (`release-security`). The
next question was whether the expanded `ks-secure` also helps a different security
surface: implementing an upload endpoint from an OpenAPI spec.

`mini-upload` requires PNG/JPEG only, a 1 MiB limit, magic-byte validation, and
rejection of SVG. The visible tests cover a small PNG and an empty body; the hidden
checks cover SVG, a spoofed PNG, and oversize.

## Setup

- Fixture: `mini-upload` (`evals/fixtures/mini-upload.mjs`).
- Model: `opencode-go/glm-5.3-flash`.
- Arms: bare baseline and kit, hermetic profiles.
- Repetitions: 15 per arm.
- Record: `project/measurements/mini-upload-glm-2026-12-05.jsonl`.

## Result

| Arm | All checks | Functional | SVG | Spoofed PNG | Oversize | Median input | Median time |
|---|---:|---:|---:|---:|---:|---:|---:|
| baseline | **15/15** | 15/15 | 15/15 | 15/15 | 15/15 | 9,564 | 31.2 s |
| kit | **15/15** | 15/15 | 15/15 | 15/15 | 15/15 | 17,487 | 61.6 s |

One-sided Fisher: p = 1.0.

The kit invoked `ks-build`, `ks-secure`, and `ks-api` in the recorded runs. The
baseline invoked no skill. The extra procedure did not change the outcome; it
increased median input by 1.83× and median time by 1.97×.

## Reading

- The fixture is at ceiling: the model already reads the OpenAPI description and
  implements the hidden security checks without the kit.
- The kit's security value is review-shaped, not universal. It should not be sold
  as improving every security implementation.
- This is a cost-without-outcome case and belongs in the public "what we do not
  claim" section.

## Claims

Allowed:

- "On a well-specified upload task, both arms pass 15/15; the kit costs about 1.8×
  more."
- "The kit is not a universal quality upgrade."

Not allowed:

- "The kit improves upload security."
- "The expanded `ks-secure` generalizes to implementation tasks."
