# Design contract and validation

## DESIGN.md

Keep it short; include only the necessary sections.

- Product: what it does, who uses it, primary task.
- Model: opening model; primary and secondary functions.
- Surface contract: message-led / function-led / product-led / content-led / map-led;
  why the head is needed or not.
- Mode: Persuade / Operate / Read / Experience.
- Recipe: category, system_id, seed (when sampled); why the system fits.
- Direction: 2–3 options considered; chosen; what it avoids; preserved identity;
  layout composition and one structural difference from the category default.
- Controls: chosen control per task and the alternative considered.
- Tokens: bg, surface, text, muted, accent, danger, space, radius, shadow, font.
- Components: purpose, states, constraints.
- Platform: Web/Desktop/Mobile, breakpoints, keyboard, density, touch.
- States: empty, loading, error, success, partial.
- Accessibility: contrast, focus, label, keyboard, reduced motion.
- Anti-default check: patterns avoided and the structural decision that remains.
- Validation: static, functional, rendered, `UNVERIFIED`.

## Tokens

| Token | Role |
|---|---|
| `--bg` | page background |
| `--surface` | card/panel |
| `--text` | primary text |
| `--muted` | secondary text |
| `--accent` | one functional action |
| `--danger` | error/destructive |
| `--space-*` | spacing scale |
| `--radius-*` | radius scale |
| `--shadow-*` | elevation |
| `--font-*` | roles and scale |

Rules: one accent for one job; 4.5:1 contrast; no raw hex in components.

## Components and states

Default, hover, focus, active, selected, disabled, loading, error, success. Data:
empty, partial, error, success. Do not create single-use components. Cover button,
input, select, checkbox, radio, card, table, modal, toast, tabs, menu. Forms need label,
help, inline error, preserved value, clear submit.

## Platform

Specify mobile, tablet, desktop, wearable, TV, or embedded when in scope. Describe
reorganization, not only reduction: navigation, density, input, safe area, keyboard,
hover, focus, orientation, offline.

## States and accessibility

Cover default, hover, focus, active, selected, disabled, loading, success, warning,
error, empty, offline, and partial when applicable. Contrast, visible focus, label,
keyboard, screen reader, touch target, reduced motion, form preservation, and destructive
confirmation are conditions, not extras.

## Output

Classification → primary recommendation (home, navigation, layouts, direction, palette,
typography, geometry, imagery) → control inventory → screen composition → at most three
alternatives with trade-offs → validation checklist. State one primary solution; do not
transfer the whole decision to the user.
