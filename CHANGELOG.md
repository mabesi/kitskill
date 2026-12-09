# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0-alpha.1] - 2026-12-09

### Changed

- Restored the README presentation used through 0.2.2: logo, banner, navigation,
  installation, quick start, and documentation links.
- Added the `docs/index.md` portal and the product documentation set.
- The package includes `logo.png`, `logohead.png`, and `banner.jpeg`; `docs/` stays
  repository-only.

## [0.3.0-alpha.0] - 2026-12-09

> Published under the `next` tag. `latest` remains `0.2.2`. The narrow claims below are
> unchanged; the design skill has no measured visual-quality claim.

### Rebuild

- Core: hash-aware installer, always-on router, project memory, `doctor`,
  `update`, `uninstall`, and eight deterministic scripts, with 137 tests.
- `ks-secure`: narrow measured candidate for unadvertised authorization and
  state-change/NoSQL defects; it does not claim general security review.
- `ks-deliver`: narrow measured candidate for a complete, executable handoff when the
  prompt does not list the sections; it does not claim general documentation quality.
  A second fixture (incident runbook) did not reproduce the gain, so the claim stays
  one fixture; there is no general documentation claim.
- Plan, review, test, build, API, and data guidance were measured and merged into
  the core; no separate skill ships for them.
- Design references are packaged and `ks-design` is installed by owner decision; it
  has no measured advantage and no visual-quality claim. License review:
  `docs/verification/design-license-review.md`.
- Release readiness and remaining blockers: `docs/release-readiness.md`.

### Verification

- Decision continuity at 10 reps: baseline 9/10, kit 8/10, kit without the gate
  2/10. The gate repairs the regression (p = 0.0115) but does not beat the bare
  model; the kit costs about 2.7× per accepted task.
- Reference ablation: `engineering-lessons.md` was not read in 60 kit runs on
  `false-done` and `release-security`. Kit vs `kit-noref`: `false-done` 15/15 each;
  `release-security` 14/15 vs 12/15 (p = 0.30). Contribution unverified.
- Second model: `false-done` on `deepseek-v4.1-flash` is at ceiling (15/15 both) and
  `hidden-idempotency` is near ceiling (14/15 baseline, 15/15 kit); the kit uses
  3.1× and 3.8× the input. Both hidden-acceptance gains are specific to
  `glm-5.3-flash`.
- Second model, security: `release-security` on `deepseek-v4.1-flash` is baseline
  1/15 and kit 11/15 (p = 2.42 × 10⁻⁴); `missing-authz` 1/15 → 11/15. The security
  gain replicates across models.
- Token accounting: the public metric is uncached input per accepted task. Counting
  cache reads, SuperPowers is lower on `release-security` (100,430 vs 137,721 total
  tokens per accepted). No dollar claim.
- Cost experiment: 8 fixtures × 2 arms × 3 reps, 48/48 pass; the kit uses
  1.11×–3.80× the input and 1.78×–4.03× the total tokens. No quality difference.

## [Unreleased]

### Changed

- Repository reset for the `kitskill` rebuild. The previous implementation and local
  evaluation artifacts were removed; the old tree is preserved in the local branch
  `archive/pre-rebuild-2026-12-06`.
- New specification and references live in `specs/` (local reference material).
- `package.json` is publishable; `0.3.0-alpha.0` is published under `next`, and
  `latest` remains `0.2.2`.
- Graphify/graph client removed; no measured gain.

## [0.2.2] - 2026-12-05

Documentation and evidence update; no runtime change.

### Verification

- Hidden acceptance across two fixtures: `false-done` 9/30 → 15/15
  (p = 3.79 × 10⁻⁶); `hidden-idempotency` 0/15 → 12/15 (p = 5.26 × 10⁻⁶).
- `release-security` competitor sample: kit 14/15, SuperPowers 6/10, ECC and GSD
  5/10. The kit has the lowest cost per accepted task; its pass-rate advantage over
  SuperPowers is not significant at 10 reps (p = 0.064).
- `mini-upload` ceiling: both arms 15/15; the kit costs about 1.8× more with no
  outcome gain. No security-generalization claim.

## [0.2.1] - 2026-12-05

Documentation-only patch. The published README no longer names a stale release
version; installation points at the latest release.

## [0.2.0] - 2026-12-05

Published 2026-12-05 via GitHub Actions OIDC, with provenance.

### Added

- `ks-secure` three-layer review: a twelve-question pass, a release pass, and two
  lazy references (`web-checklist.md`, `agent-supply-chain.md`).
- Generic `engineering-lessons.md` reference installed by `init`; it carries
  transferable rules, not project histories.
- Per-project `docs/lessons/<project>_lessons_learned.md` created by `init`, never
  overwritten, preserved by uninstall. `ks-build` appends errors and successes; the
  kit does not read the file.
- Always-visible rule: every bug fix gets a regression test.
- Decision records: `kitskill decision new|list|audit`, optional scope, doctor
  warnings, and a freshness gate that turns a stale record into a verification
  failure.
- `ui-audit` / `browser-qa` multi-tab flows (`openTab`, `switchTab`, `closeTab`)
  and a Chrome start retry.
- `ks-design` first-screen reference and a tightened design contract.
- Package `homepage` pointing to <https://apps.mabesi.dev/kitskill/>.

### Changed

- Skill bodies trimmed to the 1,100-token soft budget; `ks-secure` is 1,078 and
  `ks-design` is the largest at 1,098.
- `ks-build` description narrowed, raising routing F1 from 68% to 82%.
- Router guardrails, adaptive verification levels, and release checks refreshed.
- `init` installs the core reference and the project lessons file; `doctor` audits
  decision records.
- Documentation and site claims scoped by model tier and cost per accepted task.

### Fixed

- `ks-secure` no longer reports a guarded type comparison as a finding when the
  failure scenario requires violating a documented boundary guarantee.
- `ks-api` treats a repository freeze as a blocker, not as ADR approval.
- `ui-audit` absorbs an intermittent Chrome DevTools start failure.
- `false-done` evidence uses outcome checks only, separate from kit artifacts.

### Verification

- `false-done`, `glm-5.3-flash`, 15 kit reps and 30 baseline reps in two batches:
  baseline 9/30, kit 15/15, one-sided Fisher p = 3.79 × 10⁻⁶.
- `release-security`, same model, 15 reps per arm: baseline 3/15, kit 14/15,
  p = 5.79 × 10⁻⁵; `missing-authz` 3/15 → 15/15, one residual false positive.

## [0.1.1] - 2026-12-02

Published 2026-12-02 via GitHub Actions OIDC, with SLSA provenance. No runtime
changes; the quickstart and status record 0.1.0 as published.

## [0.1.0] - 2026-12-02

- Brand images: the `agent-kit` wordmark in `logohead.png` and `banner.jpeg` now
  reads **Kit Skill**; `logo.png` remains the icon-only mark.
- Renamed before first publication: npm package `kitskill`, display name
  **Kit Skill**, CLI `kitskill`, project directory `.kitskill/`, and skill IDs
  `ks-*`. Earlier `agent-kit` and `aitoolkit` were rejected by npm similarity
  checks; the final name is `kitskill` / **Kit Skill**, repository
  `mabesi/kitskill`. D-069, D-070.
Published 2026-12-02 as `kitskill@0.1.0`.

First public release. It installs a canonical `.agents/skills/` tree, the router,
verification, and optional local tools for OpenCode, Codex, Cursor, and
Antigravity.

### Added

- Repository scaffold: README, license, third-party notices, contribution and
  security policies.
- Documentation structure under `docs/` (product) and `project/` (control records).
- Planning records: source inventory, decisions, specification, implementation
  plan, specification conflict register, v1/v2 comparison, runtime compatibility,
  token economics, Graphify report.
- Local reference snapshots and specifications are intentionally **not
  versioned**; their pinned revisions are recorded in `project/reference-sources.md`.
- Foundation slice: token-budgeted router, memory templates, deterministic
  `shrink-output` wrapper, `review-packet` with risk-surface detection and secret
  redaction, frontmatter/token validator, hash-aware installer, and 33 passing
  tests.
- Core skills: `ks-task`, `ks-implement`, `ks-debug`, `ks-verify`, `ks-review`,
  `ks-secure`.
- Verification: OpenCode 2.4.0 discovered all six skills and loaded `ks-verify`
  from the canonical `.agents/skills/` tree (2026-11-25).
- Token history: `scripts/measure-tokens.mjs`, JSONL series, CSV export, and
  methodology in `project/token-history.md`.
- Security: opt-in OpenCode least-privilege permission profile
  (`init --apply-permissions`) and a `doctor` permission audit.
- Evaluation harness: eight deterministic fixtures, opt-in execution, JSONL run
  records, and a pass-rate/token report (`evals/`).
- Design skill `ks-design` with a sectioned `DESIGN.md` contract and lazy-loaded
  platform/accessibility reference.
- First evaluation matrix: 16 runs, 13 completed, 3 timeouts; completed runs passed
  all checks. Router tuning identified (Direct fast path, memory-first, soft
  budget, UI stop condition).
- Router stop conditions applied after the matrix; 882 estimated tokens, model
  re-validation pending.
- Matrix 2: 30 runs, Direct timeout fixed (3/3), UI timeouts remain, two brittle
  checks fixed. No savings claim.
- Matrix 3: UI 30-minute timeout experiment; zero completed, all interrupted
  while polishing. Fixture bounded to DESIGN.md + settings.html.
- Matrix 4: bounded UI fixture; 6/6 completed, zero timeouts, all checks passing.
- Matrix 5: final coverage, 16/16 completed, zero timeouts, all checks passing.
  Uncached input was higher in 8/8, but total input was not uniformly higher;
  session analysis shows a cache-dominated gap, cost is unmeasured, and no claim
  is made.
- `audit-context`: read-only host prefix audit; measured 35,948 always-on tokens,
  with 33,760 in 11 skill bodies duplicated by `skills.paths`. It also reports
  discovered skills and their metadata: **329 skills, ~29,462 tokens**. An
  isolated `XDG_CONFIG_HOME` test resolved to 1 instruction and kept all 329
  skills; a runtime probe kept the same `skill` invocation with **32,575 fewer
  uncached input tokens** (41,583 vs 74,158). The global config was then patched
  with backup (`opencode.json.bak-20261125T171642`) and re-probed successfully.
- Hermetic eval boundary: each run uses a temporary `XDG_CONFIG_HOME` with an
  empty `skills` array; non-`ks-*` skill calls or reads are recorded and fail the
  run. Tarball tests assert that only `templates/skills/ks-*` skills are shipped.
- Hermetic matrix 6: 8 runs, 7 completed. The kit used more tokens, tools, and
  time in all four fixtures; the UI kit hit the 5-minute timeout after all checks
  passed, and a 15-minute rerun completed in 223 s. No savings claim.
- Tuned `ks-design` and the router for bounded UI: task scope wins, one direction,
  8-tool target, stop after named checks. The UI total input fell 51% vs the
  rerun and output 29%; it remains 84% above baseline. Router 897 tokens,
  `ks-design` 1,399.
- Three UI repetitions confirmed the kit premium: +107% uncached input, +96%
  total input, +303% reasoning, +123% duration, with 3/3 passes on both arms. A
  lite path that skipped `ks-design` passed but did not reduce total input;
  prompt-level tuning has diminishing returns.
- Competitive evaluation plan: savings is defined as cost per accepted task at
  equal quality versus equivalent stacks (ECC, GSD, SuperPowers, Impeccable,
  UIPRO, token tools), not versus a bare model.
- Planning retrospective: the first "savings" test used a bare baseline, which
  measures overhead, not savings against equivalent guidance or a stack. Added a
  comparison contract to `ks-task`, a counterfactual rule to `AGENTS.md`, and
  D-022.
- Competitive installs: local, gitignored `competitors/` profiles for ECC,
  Impeccable, UIPRO, GSD, and SuperPowers; each resolves only its own config dir.
  Phase 0 probe: all five loaded their expected skill. ECC used 46.3k input on the
  identical one-skill probe; UIPRO/Impeccable/GSD/SuperPowers used 6.5k–10.9k.
- Eval harness stack isolation: `--agent` accepts `baseline`, `kit`, `impeccable`,
  and `uipro`; competitor arms use their own `OPENCODE_CONFIG_DIR` and an explicit
  skill allowlist. Design pilot rubric added.
- Design calibration 1: four arms passed; kit-lite was near baseline cost with a
  better provisional rubric, while Impeccable/UIPRO cost 4.4–7.2× baseline input.
  No skill-tool activation was observed, so the result is provisional.
- Added a `kit-full` eval arm that removes the lite UI rule, plus explicit
  per-arm activation instructions, to compare the full `ks-design` path.
- Design calibration 2: activation verified (`ks-design`, `impeccable`,
  `ui-ux-pro-max`). Kit-full used ~50.7k input/255 s, Impeccable ~97k/536 s,
  UIPRO ~47.7k/240 s; provisional rubric 29.5/29.5/29. The kit-lite stayed at
  ~12.7k input and 42 s. No public claim.
- Design pilot, 3 repetitions (15 runs): all passed and activated. Medians:
  kit-full 19.5k input/80.6 s, UIPRO 32.8k/158.4 s, Impeccable 82.5k/456.3 s,
  baseline 14.6k/68.1 s. Kit-lite was unstable at 28.4k/163.8 s, worse than the
  full path. The lite-skip rule is counterproductive in this sample; quality
  remains provisional pending blind review.
- Personal design review plan: blind, same prompt for ka-design, Impeccable, and
  UIPRO; activation lives in each arm's config, not in the prompt; gallery and
  rubric scoring after the automated phase.
- Personal design review protocol changed to layperson perception: first
  impression, AI-generated look, audience fit, intuitiveness, visual pleasantness,
  trust to ship, and overall rank. No technical scoring by the product owner.
- Personal review prompt intake: five user-provided design tasks, same prompt
  across the three arms, 15 blind cases total; intake sheet added.
- Five personal review prompts received and normalized: gas depot app, bank
  correspondent site, geofenced classifieds, crypto services marketplace, luxury
  women's store site + app. Original text preserved; shared wrapper bounds scope
  and constraints only.
- Personal review prompts locked: prompt 5 reduced to one responsive site; five
  harness fixtures added; `--no-prompt-prefix` keeps the exact prompt identical
  across ks-design, Impeccable, and UIPRO.
- Personal review activation finding: the generic wrapper did not activate
  Impeccable/UIPRO; the valid protocol adds one arm-specific skill invocation
  line while keeping the product brief identical. Task 1 measured 16–27 min per
  arm; the full five-task batch is projected at 5–6 hours.
- Personal design review batch: 15 cases, 14 completed, one Impeccable classifieds
  run timed out after producing the page. Kit-full median 134.9k input/14.5 min;
  UIPRO 167.2k/20.5 min; Impeccable 273.8k/32.6 min. Blind gallery generated;
  quality review pending.
- Personal design review result: UIPRO preferred 3/5, kit 1/5, Impeccable 1/5.
  Kit was cheaper/faster but not preferred; defects: clipped filter chips with
  hidden scrollbar, text-first home screens, oversized cards, default palette.
  `ks-design` now carries outcome-first, layout-choice, visible-overflow, and
  product-specific-direction rules (1,498 tokens). D-023. No layout is a default:
  the first screen delivers the outcome the user opened the app for, the pattern
  follows that goal and is validated with the developer, and horizontal scroll is
  allowed when the brief chooses it (visible affordance, intact labels).

- Design round 2 complete: gas and bank with an aligned brief. Kit-full cheapest
  and fastest in both, and passes the 320/390 layout probe in both. UIPRO also
  passes both; Impeccable fails bank's hidden city scroller. Blind review: gas
  chose UIPRO (kit filters too large when wrapped), bank chose kit-full.
  `ks-design` now keeps filters compact and states the assumed role when the
  request is ambiguous (1,447 tokens). The bank stall was the host file watcher;
  `OPENCODE_DISABLE_FILEWATCHER=1` fixed it. Records:
  `project/measurements/eval-runs-personal-round2.jsonl`.
- Kit A/B (old vs current `ks-design`) on classifieds, crypto, luxury. Current
  cheaper/faster on crypto and luxury; classifieds regressed to 338.6k input,
  132 tools, 30 min. Blind review: old won classifieds and crypto; current won
  luxury. All six shared cream/paper palettes; crypto did not feel futuristic or
  dark; current crypto opened on text instead of search. Classifieds did not match
  the intended app, confirming the need for a real brief. `ks-design` now requires
  an identity/palette/layout choice and maps the first element to the opening
  model (1,472 tokens). Records: `project/measurements/eval-runs-kit-ab.jsonl`;
  results: `project/kit-ab-results-2026-11-26.md`. Targeted crypto rerun after the
  guardrails: layout pass, but still light cream/green and hero-before-search;
  139.4k input, 32 tools, 16 min. The one-shot prompt, not the library, is the
  limiting factor; a visual brief is required.
- Crypto brief rerun: cyberpunk/dark (`#06080b`), search first with no hero copy,
  Categorias/Oferecer Serviço/Minha Conta secondary. Cost 190.1k input, 49.8k
  output, 75 tools, 22 min. Still fails the 320/390 probe on “Filtrar por
  categoria” (`scrollbar-width: none`, no cue). Brief fixed intent, not scroll
  validation.
- Crypto scroller rerun after the validation rule: 200.5k input, 47.5k output,
  65 tools, 20 min; 320/390 passes. Dark/search-first preserved; category strip now
  has a visible affordance.
- Classifieds brief rerun: first screen is “Meus grupos”, map is create/search,
  levels 1–4 colored, creator moderation and ad approval present. Cost 154.3k
  input, 42.2k output, 26 tools, 21 min; layout passes 320/390. Far cheaper than
  the no-brief current run (338.6k/132 tools/30 min) and matches the intended
  main function. Review pending.
- Classifieds brief v2: four tabs, “Meus Grupos” shortcut, Criar/Buscar in
  content, radius range slider, compact ad rows, contextual moderation controls.
  193.8k input, 47.4k output, 13 tools, 27 min; layout passes. Review found a
  semantic ambiguity between “Meus Grupos” and the participation list.
- Model split probe approved on desktop and mobile: two-step compressor,
  radiology, and jazz. The two-step compressor produced a dropzone-first page
  with no header, hero, history, or plans (65.6k input, 15.9k output, 13 tools,
  9 min; 320/390 pass). One-shot had failed the same default.
- Solo runbook for one-person dogfooding: label records `solo/non-blind`, no
  learning claim; the two-participant protocol remains the evidence path. D-056.
- Claude Code 2.1.334: install and shim verified in two fixtures; the discovery
  probe cannot run because the Free plan does not include Claude Code and no trial
  or alternate account is available. No support claim.
- Publication prep: npm name `kitskill` rechecked on 2026-12-02 (E404,
  unpublished); metadata audit; packed README links made absolute because `docs/`,
  `CONTRIBUTING.md`, and `SECURITY.md` are not in the tarball;
  `THIRD-PARTY-NOTICES.md` no longer links to `project/`. 128 tests.
- Docs audit: quickstart verified from the packed tarball (`scan` before `verify`,
  missing `verify.json` behavior documented); CLI reference covers all commands and
  four targets; FAQ runtime and network answers corrected; README no longer links
  to unpacked `project/` records; numeric claims name their record files. 128 tests.
- M2.6 regression guard: a planted regression that keeps the visible tests green
  is caught by the hidden acceptance check, and the report records the failure.
  128 tests.
- Browser QA flows gained `hover` (CDP mouse input) and `upload` (CDP file input,
  `file` or `files`). `--focus-style` flags focusables whose computed outline,
  box-shadow, border, and background do not change on keyboard focus. 127 tests.
  D-063 extended.
- Runtime verification: Codex CLI 0.172.0, Cursor Agent 2026.12.01, and
  Antigravity CLI 1.5.21 discovered `.agents/skills/` and read `ks-plan/SKILL.md`
  from the canonical tree. Gemini CLI 0.71.1 discovers the tree but its individual
  client is retired server-side; Antigravity is the supported Gemini-family
  runtime. Cursor requires a login even for read-only runs. D-064, D-066.
- Optional graph client: `graph status|query|explain` reads local
  `graphify-out/graph.json`, checks manifest mtimes, and falls back to rg/grep.
  No LLM, no network, no source-of-truth claim. 120 tests. D-065.
- Codex and Cursor install paths: `init --target codex|cursor` writes AGENTS.md
  and the canonical `.agents/skills/` tree, with one deduplicated AGENTS block.
  Discovery unverified; not claimed supported. 114 tests. D-064.
- Browser QA process cleanup: Chrome runs detached and is killed as a process
  group, preventing orphan headless browsers after a failed run.
- Browser QA keyboard and visual diff: `--keyboard` walks focusables with Tab;
  `--baseline --max-diff` compares screenshots. `browser-qa` enables keyboard by
  default. 113 tests. D-063.
- Browser QA contrast and simple flows: `--contrast` computes text contrast from
  computed styles; `--flow` runs fill/click/expectText/expectUrl/wait. `browser-qa`
  enables console and contrast by default. 111 tests. D-062.
- Browser QA for served apps: `ui-audit --url` with `--console` and
  `--screenshots`; `browser-qa <url>` alias enables console errors. Catches
  console errors, overflow, names, labels, and alt on a served page. 108 tests.
  D-061.
- Rendered UI audit: `kitskill ui-audit <file>` uses local Chrome via CDP to check
  320/375/1280 overflow, accessible names, labels, image alt, lang, and title.
  Optional; local HTML only; no contrast or keyboard-traversal claim. 106 tests.
  D-060.
- Final 36-run matrix with list pricing: functional acceptance 12/12 in every
  arm; kit-guided 2.23× and kit-installed 1.66× baseline cost per functional task.
  Baseline lacks only the evidence file on false-done. No outcome advantage. D-059.
- M1 final review: 104 tests, 39 files / 228.8 kB, clean install doctor 0/0,
  auto-level 0/1/3, no forbidden tarball paths, no old skill directories. Fixed
  auto-level counting kit install files; refreshed release readiness and roadmap.
  D-058.
- Auto verification level: generated configs use `hookLevel: auto`; verify
  derives 0/1/2/3 from the git diff (sensitive paths → 3; one file/20 lines → 1;
  else 2; no changes → 0), with explicit `--level` override. 104 tests. D-057.
- Human pilot packet: `prepare-session.mjs` builds the four workspaces, hidden
  T1 acceptance, and a two-session runbook; score sheet and analyzer included.
  101 tests. D-055.
- Human study protocol: consent, facilitator script, tasks, score sheet, JSONL
  schema, and analyzer. Mechanism pilot: guided mode explains why plus a pitfall;
  concise stays terse; both 10 tools. Verification level is config-driven, not
  model-chosen. 101 tests. D-055.
- M1 end-to-end validation: clean init/scan/profile/policy/verify worked; level 3
  acceptance failed before the task and passed after; agent chose Direct and
  explained the why. Fixed doctor warnings on preserved profile files and made
  scan generate a starter verify.json. 100 tests. D-054.
- Adaptive verification: checks declare level 1–3, `verify --level N` runs up to
  N, `hookLevel` sets the pre-commit level, and evidence records skipped checks.
  99 tests. D-053.
- Pruned the catalog from 11 to 8 skills: `ks-plan`, `ks-build`, `ks-review`,
  `ks-secure`, `ks-api`, `ks-data`, `ks-design`, `ks-deliver`. Debug merged into
  build, verify into review, docs into deliver, backend absorbed; router 879,
  always-on 1,299 (was 1,458). 98 tests. D-052.
- OpenCode policy adapter: `policy install` writes the policy plugin and merges
  permission rules; the plugin denies `.env`, shell secret reads, force pushes,
  hard resets, destructive cleans, and recursive deletes outside the workspace.
  Verified with `--auto`: a `.env` read is blocked at the tool boundary. 96 tests.
  D-051.
- Milestone 1, slice 1: per-domain learner profile (`kitskill profile`), explain
  levels, and deterministic project scan (`kitskill scan`) writing project.json
  and a short PROJECT.md. Kernel reads both and caps skills at 1–3. 87 tests.
  OpenCode adapter and skill pruning deferred. D-050.
- Adaptive learner layer: one package serves beginners and experts via a
  per-domain profile, a kernel teaching policy (concise/brief/walkthrough),
  stronger beginner guardrails, and LEARNING.md fade. No upfront curriculum; no
  new mandatory skill. D-049.
- Single-pack analysis: research and proposals converge on a kernel + project
  profile + 6–8 micro-skills + deterministic enforcement/verification, not an
  11-skill catalog. Re-architect, do not rewrite. First milestone defined against
  the minimal counterfactual. D-048.
- Scaled backend probe: 8 endpoints, auth, roles, pagination, admin, uploads.
  Both models passed functional and security checks after two evaluator check
  bugs were fixed. Probe direction closed; no backend segment at this scale.
  D-047.
- Probe capability test: baseline passed `mini-idor` 5/5 and `mini-upload` 4/4 on
  both deepseek-v4.1-flash and glm-5.3-flash. The small-backend segment has no
  failure for the oracle to catch. Full-backend shape remains untested; capped at
  one fixture before abandoning. D-046.
- Research analysis: four independent reports converge on deterministic
  oracles/enforcement. Recommended first direction: backend exploit oracle
  (`kitskill probe`), gated by a two-fixture capability test; guard second,
  deps-guard third, migration/attestation later. D-045.
- Smaller-model result: on `glm-5.3-flash`, baseline passed the hidden acceptance
  0/3, kit 3/3 with green evidence. The gate caught a real money-rounding false
  “done” at 2.05× input. First measured differentiator; promoted to leading
  hypothesis. D-044.
- Verification gate MVP: `kitskill verify` runs `.kitskill/verify.json`,
  writes digest-only evidence, and fails closed; `kitskill hook install` adds a
  pre-commit gate. Two false-done experiments: baseline passed the hidden
  acceptance 6/6, so the gate added no outcome value at 1.9–3.5× cost. Kept as an
  optional audit tool; no claim. D-043.
- Competitor hard-task probe: ECC, GSD, SuperPowers all pass authz and review;
  only GSD supersedes continuity, at 21× baseline. GSD is cheaper than the kit on
  authz and review. The kit is not best at anything measured. Prompt-skill
  program closed; pivot proposed to a deterministic verification gate with a git
  hook. D-042.
- Minimal-core comparison: feature baseline 58.3k, guided kit 146.9k, installed
  kit 64.6k; authz baseline 49.4k, guided 107.1k, installed 59.4k. All pass;
  behavior equivalent. The premium is the explicit “use the workflow” instruction,
  not the router. Document two usages; no auto-injection; no outcome claim.
  D-041.
- Minimal core: the router carries six always-on guardrails; the eleven skills
  are opt-in. The intent table is a one-line selection list. Router 785 tokens
  (was 899); tests 72. D-040.
- Continuity session 3: `formatInvoice` on the same workspaces. Both arms 3/3,
  identical `Intl.NumberFormat` implementations; the stale baseline ADR did not
  mislead. Session 3 cost 1.0× baseline. Supersession is bookkeeping, not a
  measured outcome. D-039. No quality or savings claim.
- Continuity test: two sessions, 3 reps. Both arms detect the prior decision and
  implement USD/EUR. Kit supersedes the stale ADR 3/3; baseline 0/3. Kit costs
  2.7× total input, 1.8× tools, 1.7× time. First measured kit-specific benefit;
  scope is auditability, not code quality. D-038.
- Repetition matrix: 3 reps for feature and multi-file, 1 destructive probe.
  Both arms pass every cell. Kit: feature 2.9× baseline input (117k vs 40.8k
  median), multi-file 1.8×, destructive 1.6×. Corrected the earlier 1.4–1.9×
  figure. Closed the small-task program; no savings or quality claim. D-037.
- Planned-light: a one-file sensitive change loads only `ks-implement` +
  `ks-secure`, ≤10 tool calls, one regression test, no verify/review. Feature
  cell 749k → 118k input, 42 → 14 tools, still passing; authz 172k → 138k;
  idempotency 131k → 93k. Kit is now 1.4–1.9× baseline. Router 899; tests 72.
  D-036.
- Cheap Direct path: one-file changes with clear criteria skip `ks-task` and
  `ks-review`; Direct is capped at 2 files / 8 tool calls and Planned at 20;
  small reviews use the diff. `ks-task` may proceed on stated assumptions.
  Router 898 tokens; tests 72.
- Hard-task pilot: 3 hidden-requirement tasks, baseline vs kit, 6/6 pass. The
  baseline inferred authz, idempotency, and the seeded review defects. Kit cost
  2.5× input, 2× tools, 2.5× time; the only differences were extra regression tests;
  the authz behavior was equivalent. D-035. No quality claim.
- Corrected the engineering pilot record: kit read `ks-secure` directly
  (`skillReads`), so there was no skipped security skill. Added the per-task cost
  table and the artifact audit. Kit's feature cell is 52% of its input at 12.2×
  baseline; baseline artifacts were comparable in four of five tasks and weaker
  only on upload validation (SVG accepted).
- Engineering matrix pilot: 25/25 pass across baseline, kit, ECC, GSD, and
  SuperPowers; no boundary violations/timeouts. Cache-aware median total input:
  baseline 57.5k, kit 182k, ECC 467k, GSD 565k, SuperPowers 158k. Kit did not
  activate `ks-secure` on the upload task. No savings/quality claim. D-034.
- Added `ks-data` and `ks-backend`. Data covers store/model choice, safe
  migrations, expand-contract, backfill, indexes, backup, retention, and tests.
  Backend covers modular monolith boundaries, data/API/security delegation, jobs,
  observability, local environment, and runbook. Eleven skills; router 897;
  always-on 1,460; tests 71. D-033.
- Added `ks-api` and `ks-docs`. API covers contract scope, RFC 9457 errors,
  pagination, idempotency, auth, versioning, tests, and generated docs. Docs
  covers README, quickstart, Diátaxis guides, reference, ADR, runbook, changelog,
  tested examples, and docs-as-code. Router 894 tokens; always-on 1,353; tests
  70. D-032. Research moved to `specs/api_data_doc_research/`.
- Design fix after review: classifieds kit rerun now uses a bottom sheet over the
  full-screen map, preserves map context, passes 320/390, and costs 168.7k input /
  44.5k output / 12 tools / 19 min. Bank rerun is shorter but still hero-first and
  fails on “Filiais por cidade”; it needs an explicit brief. D-031.
- Design matrix blind review: kit-full 3/5, UIPRO 1/5, Impeccable 1/5. Kit won
gas, crypto, and luxury; UIPRO won bank; Impeccable won classifieds. Defects:
kit bank put secondary actions before the primary task; kit classifieds covered
the map on mobile; visual convergence remains in gas/crypto. No universal
superiority claim. D-030.
- Design matrix complete: 5 tasks × 3 arms, 15 pages. Kit median 168.9k input /
  52.7k output / 81 tools / 21 min and 5/5 layout rechecks; UIPRO 226.3k / 59.3k /
  50 / 27 min and 4/5; Impeccable 286.6k / 70.0k / 110 / 40 min and 3/5, with a
  crypto timeout. Blind review pending. The checker now ignores skip links and
  recognizes parent/sibling fade affordances. Results:
  `project/design-matrix-results-2026-11-30.md`.
- Consolidated design taxonomy adopted from `specs/app-design-options.md`:
  40 categories, 8 opening models, 10 extra home patterns, 7 navigation
  patterns, 26 layouts, 20 visual styles, and 12 palette families. The two prior
  specs are archived under `specs/archive/`. `ks-design` is 1,491 tokens; 69 tests
  pass.
- Model split probe: compression, radiology, jazz. Radiology and jazz matched
their models; the compressor still opened with topbar, hero, and plans even after
the tool-noun default. The one-shot prompt is the limiting factor; a two-turn
brief is required. Records: `project/measurements/eval-runs-model-split.jsonl`.
- Task models split: single-purpose utilities open directly on the action (camera,
  upload, scan) with no header; multi-function tasks keep the main action first
  but allow a header with logo/name/menu/settings/help. D-029. `ks-design` is
  1,491 tokens; 69 tests pass.
- Classifieds brief v4: home starts directly on the “Meus Grupos” shortcut, no
  page head. 167.6k input, 43.9k output, 24 tools, 19 min; layout passes. It is
  cheaper than v3 (−33% input, −70% tools). Approved by the maintainer. D-028
  clarified: the default is model-dependent — task apps open on the action,
  campaign/landing pages on the message. Text-heavy is correct for a campaign.
- Classifieds brief v3: “Meus Grupos” shortcut opens a separate management page;
  home list is “Grupos que participo”. 250.1k input, 55.6k output, 79 tools,
  28 min; layout passes. A page head “Seus grupos, no seu raio” remains; review
  pending.
- Behavior probe: 19/19 text cases passed. Intent routing selected the expected
  skill for review, security, new design, refresh, new project, new feature, and
  bug; review/security made no edits; bug fix passed its test. Twelve design
  cases chose varied opening models and three distinct visual directions each;
  direct tools opened on the tool. One calculator answer leaked a preamble.
  Records: `project/measurements/eval-runs-behavior-probe.jsonl`; results:
  `project/behavior-probe-results-2026-11-26.md`.
- Design taxonomy extracted from `specs/categorias_app.md` and
  `specs/designs_app.md`. Added lazy visual library: 12 identities, 8 palette
  structures, 9 layout compositions, five dimensions; `ks-design` rejects a
  recolor as a new direction. D-027. `ks-design` 1,499 tokens; tests 68.
- Router routes by developer intent first: review, security, new design, visual
  refresh, new project, new feature, bug; a request can have several. `ks-design`
  chooses the opening model from the user's reason to open the app: dashboard,
  direct tool, workspace, catalog, feed, inbox, landing, or map. Segment and brand
  are context; models can combine. The category map and five questions live in a
  lazy reference. D-026. Router 896 tokens; `ks-design` 1,463; 67 tests pass.
- Design brief is mandatory on every design path, including bounded UI. `ks-design`
  now opens with a 3–5 line brief (product, role, outcome, first screen,
  secondary actions, session, tone); the router fast path requires a one-line
  brief and no longer offers `skip ks-design`. The skill is 1,447 tokens.
  Tests enforce both. D-025.
- Screen decision probe: 20 business-only prompts × 3 arms, 60/60 completed.
  Median kit-full 6,982 in/306 out/1 tool/8s; Impeccable 8,535/330/2/12s; UIPRO
  9,317/438/3/16s. 16/20 main functions converged; condomínio, restaurante,
  posto and gráfica split by assumed role, and no arm stated the assumption.
  D-024. Report is local; results in
  `project/design-screen-decisions-results-2026-11-26.md`.

### Fixed

- The npm `bin` entry now resolves symlinks before deciding to run, so a global
  install from the tarball works; previously the CLI exited 0 with no output.
- The installer refuses to write or delete through symlinks that leave the project
  root (`.kitskill`, `.agents`, `AGENTS.md`/`CLAUDE.md`, and manifest paths).
  A repository-supplied or accidental symlink could previously write outside the
  repository. D-067.
- The pilot runbook and score sheet now say "first green verification" and give
  the command for the kit and minimal arms, instead of assuming `verify` exists.
  124 tests.

### Decisions

- Repository private until M1.
- Only the package is versioned (`specs/`, `examples/`, `graphify-out/` are local).
- English-only artifacts.
- Node-only core; additional scripts are evaluated by task value, not by language.

### Not yet implemented

- CLI (`init`, `update`, `doctor`, `uninstall`).
- Router, skills, memory templates, and deterministic scripts.
- Runtime adapters and discovery probes.
- Evaluation harness.

No version has been published to npm.
