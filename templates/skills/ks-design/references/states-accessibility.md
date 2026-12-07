# States, feedback, accessibility, trust

A component is not only its default look. Specify every relevant state.

| State | Communicate | Example |
|---|---|---|
| Default | Available | Empty field, ready button |
| Hover | Pointer over element | Surface change, tooltip |
| Focus | Keyboard/AT focus | Visible outline |
| Active/pressed | Interaction in progress | Pressed button |
| Selected | Chosen option | Highlighted card/chip |
| Disabled | Unavailable; reason when useful | Button + instruction |
| Loading | Work in progress | Spinner, skeleton, progress |
| Success | Completed | Confirmation, saved |
| Warning | Attention needed | Deadline, limit |
| Error | Failure and correction | Contextual message |
| Empty | No content yet | Explanation + CTA |
| Offline | No network/pending sync | Banner, retry |
| Partial | Incomplete data | Sync state, pending fields |

## Accessibility

- Contrast for text and meaningful graphics; never color-only meaning.
- Visible labels; placeholder does not replace a label.
- Visible focus and coherent focus order.
- Comfortable touch targets and spacing against accidental taps.
- Do not require extreme precision from slider/dial/handle; offer +/− or exact field.
- Drag, swipe, and hold require an accessible alternative.
- Controls need name, role, and state; icon-only controls need a label.
- Selected, expanded, disabled, and error states must be announced.
- Announce dynamic content/feedback when needed.
- Respect `prefers-reduced-motion`; avoid flashing and continuous motion.
- Short sentences, concrete verbs, grouping, progress in long flows.
- Preserve form input after error; summarize errors in long forms.
- Do not reveal sensitive data by default; confirm destructive/irreversible actions.
- Show amount, fee, date, and recipient before a transaction.
- Avoid dark patterns: fake urgency, hidden cost, hard cancellation, biased consent.

## Microinteractions

Value increment/decrement, chip selection, selected card state, preview of color/theme/
filter, goal ring, reorder animation, wizard transition, non-blocking save confirmation,
scrubber preview, meaningful haptics, structure-matched skeleton.

## Animation

Short and purposeful in recurring tasks; never delay action for ornament; preserve
position/context; do not animate everything at once; provide a static equivalent;
avoid parallax, particles, and continuous glow in professional tools.

## Checklist

- [ ] Contrast and states do not rely on color alone.
- [ ] Works with keyboard and assistive technology.
- [ ] Touch targets and controls are comfortable.
- [ ] Reduced motion is respected.
- [ ] Loading, empty, error, success, and offline exist when needed.
- [ ] Form preserves data after error.
- [ ] Sensitive information is protected.
- [ ] Destructive action has confirmation or undo.
