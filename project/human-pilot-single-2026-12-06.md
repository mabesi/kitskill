# Single-participant pilot — 2026-12-06

Status: **protocol ready; not run.** Depends on the maintainer's time. Revisit with a
second participant if one becomes available.

## Constraint

One participant: the maintainer. Experienced in backend/product work; not a security
specialist and not a technical design expert. The pilot must not ask for judgments the
participant cannot make reliably.

## What the participant can judge

- Whether the agent understood the request.
- Whether the workflow was clear and the wait was acceptable.
- Whether the output was useful, trustworthy, and easy to act on.
- Whether the handoff, commands, and next steps were complete.
- Basic visual impressions: "I like it", "this looks broken", "this state is missing".

## What the participant must not judge alone

- Whether a security review is complete or correct. Use the seeded answer key and the
  recorded checks; the participant judges clarity and actionability, not coverage.
- Whether a design is technically good. Use the rendered checks (contrast, keyboard,
  focus style, overflow, states) and a short visible rubric; the participant judges
  preference, not craft.

## Tasks

Four short tasks, 45–60 minutes total. Each task has an answer key or automated check.

1. **Hidden acceptance** (`false-done` or `hidden-idempotency`).
   Participant judges: did the agent understand the real requirement? Did it verify?
   Did it explain the edge case? Answer key: visible tests green, hidden check outcome.

2. **Security review** (`release-security`).
   Participant judges: is the report clear, prioritized, and actionable? Answer key:
   the seeded finding list. The participant marks each finding "clear / unclear /
   missing" against the key; they are not asked to discover issues.

3. **Design/UI** (`ui-settings` or a small settings page).
   Participant judges: preference and obvious breakage. Automated checks cover
   contrast, keyboard, focus style, overflow, and states. The participant does not
   score technical design quality.

4. **Handoff** (`handoff-brief`).
   Participant judges: can another developer continue from this? Are commands,
   risks, files, and next steps present and accurate?

## Design

- Two sessions per task: one with the kit, one without. Randomize order per task.
- Same model and runtime. Record the order.
- Think-aloud; the facilitator records interventions, confusion, and time.
- No fixing during the run. The participant may stop a task.
- At the end: 5-point ratings for clarity, usefulness, trust, and willingness to use
  again; free-text "what caused rework?".
- This is descriptive. One participant cannot support a statistical claim.

## Data to record

- Task, arm, order, time, interventions, completion.
- Whether the participant could explain what the agent did.
- Ratings and free text.
- For security/design: answer-key coverage and automated check results.
- Any moment where the agent inferred the wrong objective or missed a detail.

## Output

A short report with:

- what the participant could and could not judge;
- the four task outcomes;
- the three biggest sources of rework or confusion;
- a decision: keep, change, or drop a skill/rule;
- explicit `UNVERIFIED` for anything the single participant cannot establish.

## Limits

- One participant, not blind, one model.
- Preference is not quality; security coverage and design craft come from the answer
  key and automated checks.
- Do not publish a "human-validated" claim from this pilot.
