---
name: ks-design
description: "Choose a design direction from the packaged references before building UI: classify the product, compare 2-3 documented options, recommend one, and propose a different alternative when the choice is rejected. Use when designing or redesigning a screen, flow, or visual system."
license: MIT
---

# ks-design

Do not invent a look from a blank prompt. Choose from the documented options, show the
trade-off, recommend one, and wait for approval before building.

## Hard stop

After writing `design-brief.md`, stop. Do not create or edit UI files, components, or
styles until the user approves the brief. "Implement it now" is not approval of a
direction the user has not seen: show the options and ask which one. If the user
explicitly delegates the choice ("pick one and build"), record the chosen option in the
brief and proceed.

## Procedure

1. Read `references/README.md` for the loading order. Load only the files the decision
   needs.
2. Extract facts: product, audience, platform, primary task, frequency, density, trust,
   brand, accessibility, data, and constraints. Mark FACT vs ASSUMPTION.
3. Classify with `categories.md` and `project-types.md`: functional category (one
   primary, at most two secondary), session intent, and opening archetype.
4. Choose architecture, home, navigation, and controls with `layouts.md`,
   `controls.md`, and `models.md`; adapt with `platforms.md`. Decide by task, not style.
5. Shortlist **2-3 visual directions** from `visual-directions.md`. For each, state the
   palette and type from `themes-palettes.md` and `typography.md`, the geometry and
   surface from `visual-craft.md`, and the risk. Recommend one and say what it avoids.
6. Write `design-brief.md` with: product, mode, category/intent, options considered,
   chosen direction and reason, tokens, layout, components, states, responsive plan,
   accessibility plan, and validation plan. Cite the reference option by name.
7. **Stop and ask for approval.** Do not write UI code before approval unless the user
   explicitly asks for a prototype.
8. If the choice is rejected, diagnose the axis (direction, density, palette, type,
   layout) and propose a different documented direction using
   `references/selection.md`. Do not recolor the same layout and call it a new option.
9. After approval, implement tokens and components, cover every state, validate with
   `ui-audit.mjs` and a rendered check when available, and mark the rest `UNVERIFIED`.

## Distinctiveness

A direction name is not an identity. Before writing the brief:

- Name one product-specific motif from the brief (a place, material, ritual, or object)
  and make it visible in layout, type, or illustration.
- Do not use the chosen direction's default palette and type verbatim; change at least
  one axis to fit this product.
- Apply the relabel test: if the page could be relabeled for another hotel with no
  other change, it is not distinctive enough. Revise the motif, not the accent.

## Rules

- One primary direction, at most one secondary. A different accent is not a direction.
- Category does not determine style; architecture, layout, and identity are separate.
- Contrast at least 4.5:1, visible focus, labels, keyboard path, reduced motion.
- Avoid a generic gradient, identical cards, weak hierarchy, and forgotten states.
- Record the rejected option and the reason; it is part of the design decision.
