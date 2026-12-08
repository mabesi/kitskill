# ks-design references

Lazy references for the design skill. Load only the file for the decision in front of
you. The full source document stays local at
`specs/references/design/app-design-options.md`; these files are the packaged,
English, operational subset.

| File | Use |
|---|---|
| `app-models.md` | 8 opening models, defaults, navigation, category-to-opening map |
| `surface-contract.md` | message-led / function-led / product-led / content-led / map-led, head rules |
| `domain-checklists.md` | required elements and common misses per category |
| `anti-defaults.md` | AI-default patterns, alternatives, relabel test |
| `category-profiles.json` | 62 categories: model, layout, tones, fit, controls, pool |
| `visual-systems.json` | 62 complete visual systems: palette, type, elements, motif, fit |
| `recipe-pools.json` | 21 pools of 6 compatible systems per category |
| `categories.md` | 59 product categories: default home, navigation, controls, risks |
| `models.md` | 18 complete category recipes |
| `project-types.md` | intents, opening archetypes, architecture scoring |
| `layouts.md` | layouts, navigation, composition |
| `controls.md` | control choice by data, precision, option count, platform |
| `platforms.md` | Android, iOS, web, desktop, tablet, wearable/TV/embedded |
| `themes-palettes.md` | themes, color families, roles, contrast |
| `typography.md` | type personality, scale, hierarchy |
| `visual-craft.md` | icons, photography, illustration, shape, surface, density |
| `visual-directions.md` | 34 visual directions with use and risk |
| `selection.md` | shortlist format, default mapping, rejection loop, replacements |
| `states-accessibility.md` | states, feedback, accessibility, trust |
| `process.md` | decision process, scoring, output format, checklist |
| `contract-validation.md` | DESIGN.md, tokens, components, validation |

## Order

1. Choose the opening model and surface contract with `app-models.md` and
   `surface-contract.md`, then classify with `categories.md` and `project-types.md`.
   Check required elements with `domain-checklists.md` and the anti-default floor.
2. Choose a home/navigation/control recipe with `models.md`, `layouts.md`,
   `controls.md`.
3. Adapt with `platforms.md`.
4. Choose the visual system with `themes-palettes.md`, `typography.md`,
   `visual-craft.md`, `visual-directions.md`; shortlist and replace with `selection.md`.
5. Sample a compatible system with `.kitskill/scripts/design-sample.mjs` when the
   brief gives no direction; record category, system, and seed in `DESIGN.md`.
6. Validate with `states-accessibility.md`, `contract-validation.md`, `process.md`.

Category does not determine style. Architecture, layout, identity, and design system
are separate decisions. Do not deliver ten identical screens with a different accent.
