# Roadmap

## M1 — Foundation (complete, 2026-12-01)

Shipped:

- hash-aware installer with `init`, `update`, `doctor`, and `uninstall`;
- canonical `.agents/skills/` tree and Claude Code symlink shim;
- kernel router, three memory templates, per-domain learner profile, and project
  scan (`project.json`, `PROJECT.md`, starter `verify.json`);
- eight micro-skills: `ks-plan`, `ks-build`, `ks-review`, `ks-secure`, `ks-design`,
  `ks-api`, `ks-data`, `ks-deliver`;
- verification gate with a pre-commit hook and levels 0–3, derived from the diff
  when `hookLevel` is `auto`;
- OpenCode policy plugin and permission profile (`policy install|audit|remove`);
- clean install and `doctor` at 0 errors / 0 warnings;
- the full test suite passed.

Deferred:

- human pilot with one beginner and one experienced participant;
- publication.

## M2 — Reliability (complete, 2026-12-04; reopened and restated 2026-12-05)

Shipped:

- evaluation harness with fixtures, repeated-run support, JSONL records, CSV
  reports, and a token chart;
- matrices 1–5: Direct fast path, bounded UI stop condition, coverage 16/16, no
  timeouts in the bounded runs; recorded in `project/eval-matrix-1.md` through
  `eval-matrix-5.md`;
- single-pack re-architecture: kernel, project profile, eight micro-skills,
  enforcement, adaptive verification (D-048, D-051–D-053, D-057);
- evidence: no outcome advantage on the strong model across engineering, hidden
  requirement, continuity, and competitor matrices; the gate helps a weaker model
  on hidden acceptance across two fixtures: `false-done` baseline 9/30 → kit 15/15
  (p = 3.8 × 10⁻⁶; baseline varied 2/15 to 7/15) and `hidden-idempotency` 0/15 →
  12/15 (p = 5.3 × 10⁻⁶); recorded in
  `project/false-done-large-sample-2026-12-05.md` and
  `project/hidden-acceptance-generalization-2026-12-05.md`;
- policy plugin verified with `--auto`: a `.env` read is blocked at the tool
  boundary;
- final 36-run matrix with list pricing: functional acceptance 12/12 in every arm;
  kit-guided 2.23× and kit-installed 1.66× the baseline cost per functional task;
  recorded in `project/final-matrix-2026-12-01.md`;
- decision records with `kitskill decision new|list|audit`, an optional
  `applies-to` scope, and a freshness gate that turns a stale record into a
  verification failure;
- post-close security expansion: twelve-question review, release pass, and two lazy
  checklists; `release-security` at 15 reps: baseline 3/15, kit 14/15, with
  `missing-authz` 3/15 → 15/15 and one residual false positive on a guarded
  comparison; competitor sample: SuperPowers 6/10, ECC and GSD 5/10, with the kit
  lowest uncached input per accepted task but not significantly ahead of SuperPowers on pass
  rate; `mini-upload` is a ceiling (15/15 both, kit ~1.8× cost), so no
  security-generalization claim; recorded in
  `project/release-security-large-sample-2026-12-05.md`,
  `project/release-security-competitors-2026-12-05.md`, and
  `project/mini-upload-ceiling-2026-12-05.md`;
- reference ablation: `engineering-lessons.md` was not read in 60 recorded kit runs;
  its contribution is unverified (D-127);
- second model: `false-done` is at ceiling on `deepseek-v4.1-flash` (15/15 both) and
  `hidden-idempotency` is near ceiling (14/15 baseline, 15/15 kit), so the
  hidden-acceptance gain is specific to `glm-5.3-flash` (D-128, D-130); the
  `release-security` gain replicates there (1/15 baseline → 11/15 kit, p = 2.4 ×
  10⁻⁴; D-129);
- one recorded weaker-model win on a verification-shaped failure class (hidden
  acceptance), plus a decision gate that repairs a regression installing the kit
  introduces. At 10 reps, decision continuity is baseline 9/10, kit 8/10, kit without
  the gate 2/10; the repair is significant (p = 0.0115), but the kit is at parity
  with the bare model, not ahead, and uses more uncached input per accepted task (D-126).

Deferred:

- human pilot protocol (ready, not run) and the human pilot itself.

Gate: a security-triggering change cannot pass without the checklist; the kit
demonstrably improves a weaker model on at least one verification-shaped failure
class, does not regress a stronger model on the same scenarios, and its decision
gate repairs a regression that installing the kit introduces. Cost per accepted
task is reported, not gated. Every claim names the model tier.

## M3 — Differentiation (complete, 2026-12-04)

Shipped:

- `ks-design` and the lazy design contract;
- `ui-audit`: local Chrome/Chromium check for 320/375/1280 overflow, accessible
  names, labels, image alt, `lang`, and title on a static HTML file or served URL;
- `browser-qa`: served-app alias with console errors, contrast, keyboard
  traversal and focus-style checks, screenshots, baseline pixel diff, and a small
  JSON flow (`fill`, `click`, `hover`, `upload`, `expectText`, `expectUrl`,
  `wait`);
- multi-tab flows: `openTab`, `switchTab`, and `closeTab` for `http(s)` targets,
  with cleanup when the flow ends or fails;
- `graph`: local `graphify-out/graph.json` status, query, and explain with mtime
  freshness and `rg`/`grep` fallback.

Backlog (not required for 1.0):

- probes and adapters for harnesses beyond the verified four (OpenCode, Codex,
  Cursor, Antigravity);
- optional scanner adapters: `verify` integration is documented as a recipe, and no
  scanner ships in the package.

## Not planned for 1.0

- A custom agent harness.
- A built-in graph engine.
- Bundled SaaS integrations.
- Automatic deployment or publishing.
