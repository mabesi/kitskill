# Design recipe matrix

Date: 2026-12-09
Purpose: cover every category in the design references, not only the five test prompts.

## Structure

| File | Contents |
|---|---|
| `category-profiles.json` | 63 categories: opening, layout, tones, fit guard, controls, pool |
| `visual-systems.json` | 77 complete systems: palette, type, elements, motif, density, cues, not_for |
| `recipe-pools.json` | 22 pools; most hold 6 compatible systems, luxury holds 7 |
| `design-sample.mjs` | Deterministic sampler: category + seed → one system |

The **profile** ensures fit: model, first-screen contract, primary action, controls.
The **system** provides identity: palette, typography, interface elements, motif,
surface, density. Pools contain only systems that make sense for the category, so a
classifieds page cannot sample a crypto-freelance palette.

## Coverage

- 63 categories; most pools hold 6 systems, so **380 valid combinations** in total.
- Every category has at least 6 systems; the lowest pool is 6. A system whose `not_for`
matches the category domain is removed from the pool before sampling.
- Every system belongs to at least one pool; every pool ID resolves.
- The five test prompts have explicit aliases:
  `gas` → `gas-depot`, `crypto` → `crypto-services`, `luxury` → `luxury-store`,
  `bank` → `banking`, `classifieds` → `classifieds`.

## Semantic guard

Each system can declare `cues` (domain objects/materials) and `not_for` (domains it
must not serve). The sampler drops a system whose `not_for` matches the category id,
tones, or aliases. This is why the dark operations terminal moved out of the gas pool:
it is strong for crypto/ops monitoring, not for gas delivery.

## Sampling

```sh
node .kitskill/scripts/design-sample.mjs --category health-fitness --seed my-project --json
```

- Hash of seed + category picks the system; the same seed is reproducible.
- `--exclude` / `--history` avoids repeating the last system in a project.
- `--coverage` prints profiles, systems, minimum pool, and total combinations.
- The skill uses one sample for a test and 2-3 for a real project; the fit guard
  rejects a system that hides the primary function.

## Examples outside the test set

| Category | Pool | Example systems |
|---|---|---|
| Health / fitness | health | health-calm, clinical-trust, food-warm |
| Formal education | education | course-catalog, learning-focus, education-playful |
| Social network | social | social-feed, messaging-inbox, community-forum |
| Video streaming | media | media-dark, game-arcade, sports-live |
| Smart home | iot | smart-home-tiles, mobility-graphite, gas-control-room |
| Public services | civic | civic-plain, admin-calm, emergency-alert |
| Research / surveys | content-editorial | research-data, survey-step, class-newspaper |
| Automotive | iot | mobility-graphite, smart-home-tiles, admin-calm |

## Approved case — mobile OCR scanner

- Prompt: mobile OCR scanner, camera, crop, OCR text, export, 390x844.
- Kit: 8/8 checks in 8.5 min, sampler `scanner` → `scanner-blueprint`.
- Human review: “agora sim, entregou um design diferenciado” (n=1, qualitative).
- Preview: `review-design-gallery/preview-ocr-blueprint/index.html`.

This is the first matrix case where the sampled visual system was accepted as
differentiated without a further system change. It is not a benchmark claim.

## Bank contract case

- System: `bank-contract` (preferred for `bank-correspondent`), ink/copper with an
  ivory contract sheet, proposal number, union seal, branches, and stamped payment.
- Kit: 9/9 checks in 10 min, desktop-only.
- Preview: `review-design-gallery/preview-bank-contract/index.html`.
- Refactor: 6/6 checks in 3.7 min; the headline tic was removed and the ink/copper
  contract identity was kept. Human review: approved.

## Luxury salon case

- System: `lux-salon` (preferred for `luxury-store`), lacquer green/champagne with a
  private salon invitation, appointment calendar, curated selection, and concierge note.
- Kit: 9/9 checks at the 10 min cap (status 143 after the checks), desktop-only.
- Preview: `review-design-gallery/preview-lux-salon/index.html`.
- Human review: 1st place across the luxury store tests, and better than the previous
  version (“agora ficou melhor ainda”). Approved.

## License

Packaged references reviewed on 2026-12-09: text only, no third-party assets or
names. Details: `docs/verification/design-license-review.md`.

## Validation

`tests/design-sample.test.mjs` checks coverage (≥6 per category, 380 combinations),
alias resolution, deterministic seed, and exclusion behavior. The package installs the
sampler and the three JSON references; the coverage command works from the installed
project.
