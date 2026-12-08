---
name: ks-design
description: "Choose an opening model and a documented visual direction before building UI: minimal brief, navigation, five independent identity dimensions, DESIGN.md, states, accessibility, and rendered validation. Use when designing or redesigning a screen, flow, or visual system."
license: MIT
---

# ks-design

Design is a decision, not a skin. Understand the product, choose the opening model, then
choose a direction from the references. A recolor or a default cream/paper surface is
not a direction.

## Modes

- **Real project:** after the brief, state FACT/ASSUMPTION, the chosen opening model,
  navigation, and direction. Ask for approval or adjustment before building.
- **Explicit build** (“crie”, “faça”, “entregue”, benchmark): state the assumptions and
  proceed; do not stall. Still write `DESIGN.md` first.

## Diagnose

Name the model before the visual: single-purpose tool, multi-function, dashboard,
catalog/store, landing/marketing, portfolio, map-first, feed/inbox/player, or children.
Name the primary function and one or two secondary functions. If unclear, ask in a real
project; in a one-shot test, state the assumption.

Choose the surface contract:

- **message-led:** headline, explanation, CTA (event, campaign, institution);
- **function-led:** the tool, simulator, form, or pipeline is the first screen;
- **product-led:** search, catalog, product, price first (store, marketplace);
- **content-led:** feed, editorial, or media first;
- **map-led:** map + search + list first.

The primary action must be visible above the fold. A head with title and copy is
required only when the message is the product; otherwise use a short title and show the
function.

## Anti-default

Avoid the agent default: purple/blue gradients, glassmorphism, card soup, a centered
hero plus three cards, cream/serif as a reflex, rounded everything, emoji icons, and
generic copy. Require one structural decision that differs from the category default,
chosen from `layouts.md` or `controls.md`, and name it in `DESIGN.md`.

## Process

1. **Minimal brief:** product, primary user/role, outcome, first screen, secondary
   actions, navigation map, session length, and tone. Mark FACT vs ASSUMPTION.
2. **Opening model and navigation:** use `references/app-models.md`. Name one primary
   model and at most two secondary. Navigation is required for multi-screen work and
   omitted for a one-screen prototype.
3. **Read or create `DESIGN.md`:** product, mode, direction, tokens, components,
   platform, states.
4. **Direction:** shortlist 2-3 concrete options from `visual-directions.md`. Combine
   five independent dimensions: palette (`themes-palettes.md`), layout composition
   (`layouts.md`), components (`controls.md`), typography (`typography.md`), and
   imagery/motion (`visual-craft.md`). Name the chosen layout composition and one
   structural decision that differs from the default header/hero/cards/footer.
   Recommend one and state what it avoids.
5. **Implement in order:** tokens, layout, components and states, platform,
   accessibility.
6. **Validate:** static, functional, and rendered. Run
   `.kitskill/scripts/render-check.mjs` when Chrome is available; otherwise mark the
   visual check `UNVERIFIED`.
7. **Rejection loop:** diagnose the axis (direction, density, palette, type, layout) and
   choose another documented direction from `selection.md`; update `DESIGN.md`. Do not
   recolor the same layout and call it new.

## Sampling

If the brief names a brand, direction, or constraint, follow it; do not sample. If the
prompt is generic and the user delegates, run
`.kitskill/scripts/design-sample.mjs --category <id> --seed <project> --json`. One
sample for a test; 2-3 for a real project. Reject a system that
hides the primary function; resample. Record `category`,
`system_id`, and `seed` in `DESIGN.md`.

## Rules

- A direction is typography, color roles, spacing rhythm, surface, composition, and
  motion intent. A preset name or a recolor is not a direction.
- Banned floor: gratuitous purple/blue gradients, glassmorphism without purpose,
  identical card grids, emoji as icons, fonts with no hierarchy.
- One primary direction, at most one secondary.
- States for every core surface: empty, loading, error, success, partial. Use real copy,
  including long text.
- Accessibility: 4.5:1 contrast, visible focus, labels, keyboard path, reduced motion,
  accessible icon names.

## References

Load only the file for the decision in front of you; start with `references/README.md`.

`app-models` · `categories` · `project-types` · `models` · `layouts` · `controls` ·
`platforms` · `themes-palettes` · `typography` · `visual-craft` ·
`visual-directions` · `selection` · `states-accessibility` · `contract-validation` ·
`process`
