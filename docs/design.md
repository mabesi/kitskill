<sub><a href="./index.md">Documentation portal</a> / Design</sub>

# Design

Design is a decision, not a skin. `ks-design` understands the product, chooses the
opening model, then chooses a direction from the packaged references. A recolor or a
default cream/paper surface is not a direction.

`ks-design` is installed by owner decision. It has no measured visual-quality claim;
the human reviews recorded in the matrix are qualitative n=1 cases.

## Process

1. **Minimal brief:** product, primary user/role, outcome, first screen, secondary
   actions, navigation map, session length, and tone. Mark FACT vs ASSUMPTION.
2. **Opening model and navigation:** one primary model, at most two secondary. Use
   navigation for multi-screen work; omit it for a one-screen prototype.
3. **Surface contract:** message-led, function-led, product-led, content-led, or
   map-led. The primary action must be visible above the fold.
4. **Direction:** shortlist 2–3 concrete options. Combine five independent dimensions:
   palette, layout composition, components, typography, and imagery/motion. Recommend
   one and state what it avoids.
5. **`DESIGN.md`:** product, mode, direction, tokens, components, platform, states.
6. **Implement:** tokens, layout, components and states, platform, accessibility.
7. **Validate:** static, functional, and rendered. Run
   `.kitskill/scripts/render-check.mjs` when Chrome is available; otherwise mark the
   visual check `UNVERIFIED`.
8. **Rejection loop:** diagnose the axis (direction, density, palette, type, layout) and
   choose another documented direction. Do not recolor the same layout and call it new.

## Modes

- **Real project:** state the assumptions, model, navigation, and direction; ask for
  approval before building.
- **Explicit build** (“crie”, “faça”, “entregue”, benchmark): state the assumptions and
  proceed; still write `DESIGN.md` first.

## Matrix

The matrix covers the categories in the references:

- 63 category profiles;
- 77 visual systems;
- 22 pools;
- 380 valid combinations.

A profile ensures fit: opening model, first-screen contract, primary action, controls.
A system provides identity: palette, typography, interface elements, motif, density.
Pools contain only systems that make sense for the category, and `not_for` removes
semantically invalid systems before sampling.

```bash
node .kitskill/scripts/design-sample.mjs --category bank --seed my-project
node .kitskill/scripts/design-sample.mjs --category bank --seed my-project --json
node .kitskill/scripts/design-sample.mjs --coverage
```

Record `category`, `system_id`, and `seed` in `DESIGN.md`. One sample for a test; 2–3 for
a real project. Reject a system that hides the primary function and resample.

## Anti-defaults

Avoid the agent default: purple/blue gradients, glassmorphism, card soup, a centered
hero plus cards, cream/serif as a reflex, rounded everything, emoji icons, and generic
copy. An italic or colored word inside the headline followed by a support paragraph is
a cross-tool tic; use scale, weight, alignment, or a structural break for emphasis.

Require one structural decision that differs from the category default and name it in
`DESIGN.md`.

## States and accessibility

Every core surface needs empty, loading, error, success, and partial states, with real
copy including long text. Accessibility: 4.5:1 contrast, visible focus, labels,
keyboard path, reduced motion, and accessible icon names.

## Human-reviewed cases

| Case | Result |
|---|---|
| Gas delivery home | 1st |
| Classifieds | 1st |
| Marketplace | tied 1st |
| Luxury store | 1st; salon direction better than the previous version |
| Bank correspondent | approved after removing the headline tic |
| Mobile OCR scanner | approved as differentiated |

These reviews do not turn the skill into a measured advantage. The matrix and the
records are in [verification/design-matrix.md](./verification/design-matrix.md).

## References

Load only the file for the decision in front of you; start with
`references/README.md`.

`app-models` · `categories` · `project-types` · `models` · `layouts` · `controls` ·
`platforms` · `themes-palettes` · `typography` · `visual-craft` ·
`visual-directions` · `selection` · `states-accessibility` · `contract-validation` ·
`process`
---

<p align="center">
  <a href="./memory.md">← Memory</a> · <a href="./index.md">Documentation portal</a> · <a href="./security.md">Security →</a>
</p>
