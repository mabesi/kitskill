# Decision log

Append-only record of project decisions. Each entry states the decision, the
reason, and its status. Do not rewrite history; supersede with a new entry.

Format: `D-NNN — date — title — status`.

---

## D-001 — 2026-11-25 — Only the package is versioned

**Decision:** `specs/`, `examples/`, and `graphify-out/` are local consultation
material. They are excluded from Git and from the npm package. Everything else —
package source, `docs/`, `project/` — is versioned.

**Rationale:** the references total ~282 MB and ~10.6k files, none of which the
package imports. They are inputs to design, not deliverables.

**Status:** settled.

## D-002 — 2026-11-25 — Repository private until M1

**Decision:** keep `mabesi/aitoolkit` private until the M1 foundation is complete
and verified.

**Rationale:** `project/` contains internal analysis and third-party critique that
should not be public before the product has a defensible shape. Public visibility
is an external publication action and needs explicit approval.

**Status:** settled.

## D-003 — 2026-11-25 — English-only artifacts

**Decision:** README, documentation, code comments, and package metadata are in
English. No Portuguese README or translated documentation for now.

**Rationale:** consistent token efficiency and model adherence; avoids parallel
documentation drift.

**Status:** settled.

## D-004 — 2026-11-25 — Package identity `agent-kit`

**Decision:** the npm package and repository are named `agent-kit`.

**Evidence:** npm returned HTTP 404 on 2026-11-25 (not currently published).
`forge-core` is taken. A 404 is not a reservation; revalidate before publishing.

**Status:** settled, pending pre-publication revalidation.

## D-005 — 2026-11-25 — Canonical skill tree

**Decision:** install one canonical tree under `.agents/skills/`, with `ak-`
prefixed IDs. Claude Code receives a per-skill symlink shim under
`.claude/skills/`; other runtimes read the canonical tree directly.

**Evidence:** documented discovery on OpenCode, Codex, Cursor, Gemini CLI, and
Antigravity; Claude Code does not scan `.agents/skills/`. See
`project/runtime-compatibility.md`.

**Status:** working baseline (proposed, not formally approved).

## D-006 — 2026-11-25 — Architecture baseline

**Decision:** adopt the per-item recommendations in `project/v1-v2-comparison.md`:
seven skills, three modes, three memory files, verification in the core.

**Rationale:** the middle point between the v1 surface and the v2 mechanisms keeps
the package small while closing the rework and verification gaps.

**Status:** working baseline (proposed, not formally approved). A change requires a
new entry here.

## D-007 — 2026-11-25 — Graphify is optional and deferred

**Decision:** do not build the full graph now. Keep `project/graphify.md` as the
reproducible record and treat a scoped build as an optional navigation aid.

**Rationale:** the corpus is 22× the runbook file threshold and 5.6× the word
threshold. Specs are only four files and have already been read in full; the value
is concentrated in cross-document discovery inside `examples/`. See the value
assessment in `project/graphify.md`.

**Status:** settled for the full build; scoped build pending a developer go/no-go.

## D-008 — 2026-11-25 — Lean operating contract

**Decision:** replace the original `AGENTS.md` with a short, project-specific
contract. The mandatory preparation workflow it described has been executed and is
recorded in `project/`.

**Rationale:** the original file was a preparation manual, not an operating
contract. Keeping it would duplicate decisions and invite drift.

**Status:** settled.

## D-009 — 2026-11-25 — No Graphify build for now

**Decision:** do not build the graph. Use targeted search and direct reads.

**Rationale:** the four specs were read in full and their conclusions are recorded.
The remaining value is cross-document discovery inside `examples/`, which is a
convenience, not a blocker. A Tier A build costs 8–10 semantic extraction batches
and does not replace reading the source. Revisit only if reference queries become
frequent enough to justify it.

**Status:** settled. Revisit at M1 if needed.

## D-010 — 2026-11-25 — Two planning documents instead of four

**Decision:** consolidate the remaining planning deliverables into
`project/specification.md` (authoritative product spec) and
`project/implementation-plan.md` (planning synthesis, milestones, test strategy,
and release path). Do not create separate `planning-synthesis.md` and
`release-plan.md`.

**Rationale:** four documents for the same decision set adds maintenance cost and
invites drift. Two documents keep the source of truth obvious.

**Status:** settled.

## D-011 — 2026-11-25 — Node core, Python only as optional plugins

**Decision:** the npm core stays Node-only. Python is allowed only for optional
plugins or developer-side analysis, invoked as an external command with a declared
dependency and a graceful fallback.

**Rationale:** Python does not inherently process more locally than Node; its
advantage is specific libraries. Adding it to the core would break the zero-install
`npx` promise, add a runtime dependency, and expand the cross-platform test matrix.

**Status:** cancelled — based on a misread request; superseded by D-012.

## D-012 — 2026-11-25 — Script opportunities are evaluated language-agnostically

**Decision:** evaluate additional local scripts by task value, not by language.
Default to Node with built-in modules only. Any other runtime is an optional
plugin with a declared dependency.

**Rationale:** the request was about including scripts to reduce agent processing,
not about Python. The Python-specific evaluation was based on a misread and is
cancelled.

**Status:** settled. See `project/implementation-plan.md` §10.

## D-013 — 2026-11-25 — Router stop conditions after matrix 1

**Decision:** add a Direct fast path, a memory-first rule, an exploration budget of
8 reads or 3 rounds, and a UI stop condition to the router.

**Rationale:** matrix 1 found a 15-minute timeout on a Direct bug, re-exploration
when `STATE.md` already described the task, and UI runs that kept polishing after
every check passed. The router stayed under its 900-token cap (882).

**Status:** working baseline. Model re-validation is pending; no savings claim is
made from the change.

## D-014 — 2026-11-25 — Matrix 2 outcome and next batch

**Decision:** keep the router stop conditions, fix the two brittle checks, and do
not run the full eight-fixture matrix yet.

**Rationale:** the Direct fast path worked (`misleading-bug` 3/3, no timeout). UI
remains the failure mode: baseline 3/3 timeouts, kit 2/3, and the one completed kit
run used 54 tool calls. A full matrix now would mostly reproduce a known UI
timeout and spend resources without new information. Kit input also remained
higher than baseline in four of five fixtures, so no savings claim is possible.

**Status:** settled. Next batch decision pending: longer UI timeout, stricter UI
scope, or full matrix.

## D-015 — 2026-11-25 — UI timeout experiment

**Decision:** re-run `ui-settings` only, 3 baseline and 3 kit, with a 30-minute
timeout and separate records.

**Rationale:** matrix 2 left UI as the failure mode (baseline 3/3 timeouts, kit
2/3). The experiment distinguishes a too-short time budget from a workflow that
does not terminate.

**Status:** running; outcome pending.

## D-016 — 2026-11-25 — UI timeout experiment outcome

**Decision:** replace the open-ended `ui-settings` fixture with a bounded scope:
exactly `DESIGN.md` with `Direction`, `Tokens`, and `States`, plus `settings.html`,
no browser and no extra files, with an explicit stop. Re-test with 6 runs before
the full matrix.

**Rationale:** a 30-minute timeout did not help. All six sessions were interrupted
at 218–722 seconds, well below the timeout, while the agent kept polishing. The
failure is non-termination on an open-ended task, not a time-budget problem. Some
check failures were heading rigidity or incomplete writes.

**Status:** fixture changed; 6-run re-test pending.

## D-017 — 2026-11-25 — Bounded UI fixture validated

**Decision:** adopt the bounded `ui-settings` fixture and treat the open-ended
version as a failed eval design. Proceed to a coverage matrix when authorized.

**Rationale:** the bounded fixture produced 6/6 completed runs with all checks
passing and zero timeouts; the open-ended version produced zero completed runs
and repeated polishing. The kit still used more input and tools, so no savings
claim is made.

**Status:** settled. Full coverage matrix pending.

## D-018 — 2026-11-25 — Coverage matrix 5 outcome

**Decision:** treat the fixture set as stable, do not claim token savings, and
prioritize a cost investigation before the full 48-run matrix.

**Rationale:** coverage was 16/16 with zero timeouts and all checks passing. But
the kit used more input tokens in all eight fixtures (median 119,222 vs 18,060),
while output tokens and tool calls were roughly equal. Cache state explains part
of the gap, not all of it. The product case must rest on verified quality and
first-pass acceptance unless the cost premium is reduced.

**Status:** settled. Cost investigation and full matrix pending.

## D-019 — 2026-11-25 — Matrix 5 cost signal is cache-dominated

**Decision:** do not treat the matrix-5 input totals as evidence of a kit cost
premium. A cache-aware cost experiment is required before any cost claim.

**Rationale:** session export shows zero skill-tool loads, comparable tool and read
counts, and large differences in the split between uncached input and cache read.
For example, `feature-discount` baseline had 11,216 uncached input and 850,432
cache read; the kit had 166,035 uncached and 477,440 cache read. Raw input is not a
valid comparison across these runs.

**Status:** settled. Cost protocol required (see `project/cost-analysis.md`).

## D-020 — 2026-11-25 — Host cleanup applied and verified

**Decision:** remove the 11 duplicated `SKILL.md` paths from the host
`instructions`, keep `skills.paths`, and record the backup and rollback. Restart
OpenCode before any cost measurement; do not treat the live session as a clean
baseline.

**Rationale:** `audit-context` measured 35,948 always-on tokens, of which 33,760
were 11 skill bodies also available via `skills.paths`. An isolated
`XDG_CONFIG_HOME` run resolved to 1 instruction and kept all 329 skills. A runtime
probe kept the same `skill {id: verification-loop}` call and answer, with 32,575
fewer uncached input tokens (41,583 vs 74,158; 96.5% of the static estimate). The
global config was then patched and re-probed successfully (43,203 input; same
skill call). After the patch, ~29,462 tokens of metadata for 329 skills remain
always-on; the next lever is portfolio size.

**Terminology note:** D-018 and D-019 used "input" for **uncached input**. Total
input (uncached + cache read) was not uniformly higher; the kit was lower in four
of eight fixtures, median 654,311 vs 738,419. The cache-aware experiment remains
required.

**Status:** applied. Backup at
`~/.config/opencode/opencode.json.bak-20261125T171642`; rollback is `cp -p` of that
file over `opencode.json` plus a restart. Evidence:
`project/probe-host-cleanup-2026-11-25.md`.

## D-021 — 2026-11-25 — Third-party skills are tools, not package content

**Decision:** the package ships only `ak-*` skills. Tests and evals run with an
isolated OpenCode config and must not invoke third-party skills. Third-party
skills may be used to plan, control, or execute work on this repository, but they
are never a runtime dependency or part of the product.

**Rationale:** the target environment has none of the developer's global skills.
`createHermeticConfig` gives each eval run a temporary config with an empty
`skills` array; the harness records `boundaryOk` and `thirdPartySkills`, and a run
that invokes or reads a non-`ak-*` skill cannot pass. A tarball test asserts that
every shipped `SKILL.md` is under `templates/skills/ak-*`.

**Verification:** one kit run of `misleading-bug` passed with `boundaryOk: true`,
no third-party skill calls or reads, and 12,004 uncached input tokens. Evidence:
`project/measurements/hermetic-boundary-check.json`. One run is not a savings
claim; the earlier matrix used the contaminated host config and a different cache
state.

**Status:** settled. Implemented in `evals/run.mjs` and the package boundary
tests.

## D-022 — 2026-11-25 — Efficiency claims require a named counterfactual

**Decision:** no efficiency or savings claim without a named comparison arm, a
unit of value (cost per accepted task), a quality gate, and a falsification.
The baseline-vs-kit matrix is an overhead measurement, not a savings claim.

**Rationale:** "reduce token usage" was operationalized as baseline (no kit) vs
kit, which measures the cost of loading the kit. The intended comparators were
inlined guidance, a large skill pack, a stack, or the pure system measured by
total effort until acceptance. The spec already named "cost per accepted task";
the harness did not implement it. The ambiguity caused rework and overbroad
"no savings" conclusions.

**Status:** settled. `ak-task` and `AGENTS.md` require a comparison contract; the
competitive evaluation plan defines the arms and metrics.

## D-023 — 2026-11-26 — Kit design is cheaper but not preferred

**Decision:** do not claim design superiority. Update `ak-design` with
outcome-first, layout-choice, visible-overflow, and product-specific-direction
rules; retest with an aligned brief and a short interview before any claim.

**Rationale:** in the blind personal review, UIPRO was preferred in 3/5 tasks,
kit-full 1/5, Impeccable 1/5. The kit was the cheapest and fastest arm, but the
review found clipped filter chips with a hidden scrollbar, text-first home
screens, oversized or half-visible cards, and a default cream/black/green palette.
The gas role and the bank primary function were ambiguous; the one-shot test had
no interview.

**Status:** settled. `ak-design` updated; targeted retest complete. Blind review:
gas chose UIPRO; bank chose kit-full. The kit's gas filters were too large when
wrapped, so the skill now says to keep filters compact and to state the assumed
role when the request is ambiguous, within the 1,500-token soft limit. Impeccable
fails the bank
320/390 layout probe on a hidden city scroller. See
`project/design-round2-results-2026-11-26.md`.

The rules added to `ak-design` do not prescribe a layout or ban horizontal
scrolling. The first screen delivers the outcome that made the user open the app;
the layout (rows, cards, map, grid, canvas) is chosen for that screen's goal and
validated with the developer. If the agent must decide alone, it states why the
choice fits. Wrap vs scroll is likewise the brief's call; whichever is chosen
must be discoverable and must not clip labels.

## D-024 — 2026-11-26 — Business-only prompts need a stated role assumption

**Decision:** when a design request names only the business, the answer must state
the assumed user/role before the layout. Do not present a silent inference as
fact.

**Rationale:** in the 20-prompt screen probe, 16/20 had the same main function
across kit-full, Impeccable, and UIPRO, but four divided by role: condomínio,
restaurante, posto, and gráfica. All answers were defensible; none said whether
the app was for the customer or the operator. A developer cannot review the
choice without that line.

**Status:** settled. `ak-design` now says “state the assumed role” when the prompt
is ambiguous, and keeps filters compact, within the 1,500-token soft limit. A one-off
retest embedded the role in the first line rather than printing a separate
“assumed role” field, because the answer format did not ask for one.

## D-025 — 2026-11-26 — A minimal design brief is mandatory

**Decision:** every design task starts with a 3–5 line brief: product, primary
user/role, the outcome that made them open it, first screen, secondary actions,
navigation map (each tab/shortcut: label, destination, what it is not), session
length, and tone. Bounded UI uses a one-line version. The brief may be minimal,
but it is never skipped. If the task is one-shot, state the assumptions and
proceed.

**Rationale:** the 20-prompt probe showed that a business-only request leaves
role and hierarchy underdetermined. In 16/20 cases the arms still converged on the
obvious function, but four split by assumed role, and none stated it. A role
assumption alone does not produce a navigation map. The interview is the control
that prevents a plausible but wrong hierarchy. Round 2 also showed that the
aligned brief changed the bank result.

**Status:** settled. `ak-design` has “Minimal brief (always)”; the router fast
path requires a one-line brief and no longer offers `skip ak-design`; tests
enforce both.

## D-026 — 2026-11-26 — Route by intent; infer the opening model

**Decision:** the router names the developer's goal(s) before scoring risk:
review, security, new design, visual refresh, new project, new feature, or bug.
A request can have several; keep the order. Each intent selects a lead skill, and
a review or security request is not permission to redesign or refactor.

`ak-design` chooses the opening model by **why the user opens the app**, not by a
binary commercial/utility split. The models are dashboard, direct
tool/workspace, catalog, feed, inbox, landing, map-first, and player. Segment and
brand are context. A product can combine models; the opening priority decides the
first screen. The seven decision layers and category map live in
`references/app-models.md`.

**Rationale:** the earlier commercial/utility pair was too rigid. The consolidated
taxonomy in `app-design-options.md` shows several commercial and utility
sub-types, and the same segment can use different opening models. A bank dashboard, a bakery catalog, a
PDF tool, and a conference landing page are not two categories. The model also
handles the case where the developer has not decided yet: ask why the user opens
it.

**Status:** settled. Router has an intent table; `ak-design` has the opening-model
step and lazy reference; tests enforce both.

## D-027 — 2026-11-26 — Visual identity is a separate axis

**Decision:** after choosing the opening model, choose a visual direction across
five independent dimensions: palette, layout, components, typography, and
imagery/motion. Use the 20-style, 12-palette, 26-layout library as vocabulary,
not as a fixed template. A recolor of the same layout is not a new direction.

**Rationale:** `app-design-options.md` shows that identical functions can look
completely different, and that varying only color produces near-duplicates. Earlier rounds
also produced repeated cream/black/green pages. The identity must change type,
components, composition, and imagery when it changes.

**Status:** the library is in place, but the A/B showed that it did not change the
output: all six pages shared cream/paper and similar foregrounds, and crypto did
not feel futuristic or dark. `ak-design` now requires reading the reference and
naming one identity, palette, and layout, and rejects the default cream/paper.
The skill is 1,491 tokens. The targeted crypto rerun fixed layout but not the visual/first-screen intent; the brief fixed the visual intent. A horizontal-scroll validation rule was added.

## D-028 — 2026-11-27 — Default first screen, not a page-head ban

**Decision:** when the brief does not specify otherwise, the default first
element follows the opening model. Task models — tool, workspace, catalog, feed,
inbox, map, dashboard — open on the action or content. Landing, campaign, event,
and institutional pages open on the message: headline, slogan, explanation, and
story are the content, not a page head to strip. The brief may override.

**Rationale:** classifieds v3, crypto, and luxury inserted a page head or intro
above the shortcut/search without the brief asking for it. The maintainer
rejected the unrequested text, then approved v4, which starts on the “Meus
Grupos” shortcut. A family-health awareness campaign is the opposite case: its
text, title, and slogan are the product. The model, not a universal rule, decides.

**Status:** settled. `ak-design` states the model-dependent default. v4
classifieds is approved: 167.6k input / 24 tools / 19 min, layout pass.

## D-029 — 2026-11-27 — Separate single-purpose utility from multi-function task

**Decision:** within task models, distinguish two shapes. A single-purpose
utility has one dominant action and opens directly on it — camera, upload, scan —
with no header, no pricing or plans unless the brief asks, and minimal or no
secondary functions. A multi-function task still puts its most-used action first,
but a header with logo, name, menu, settings, or help is allowed; secondary
functions stay subordinate.

**Rationale:** “task app” was too broad. A document scanner and a classifieds app
are both task models, but the scanner should not inherit the classifieds header,
and the classifieds app should not lose its navigation. The hierarchy decides:
one action versus several with a dominant one.

**Status:** settled and behaviorally validated. The model-split probe approved
the two-step compressor, radiology, and jazz on desktop and mobile. `ak-design`
first-screen rule and `references/app-models.md` state the split; the always-on
skill is 1,491 tokens.

## D-030 — 2026-11-30 — Final design matrix: competitive, not universal

**Decision:** do not claim that the kit is the best design system. The five-task
blind matrix gives kit-full 3/5, UIPRO 1/5, Impeccable 1/5. Fix the concrete
defects before any public design claim: bank secondary actions before the main
task, classifieds new-group panel covering the map on mobile, and the remaining
visual convergence in gas/crypto.

**Rationale:** the kit was the cheapest and fastest arm and passed every layout
recheck, but it lost bank to UIPRO and classifieds to Impeccable. Gas pages were
nearly identical, crypto shared one palette, and the classifieds panel blocked the
map. The result supports “competitive and often preferred”, not “universally
better”.

**Status:** settled. Results:
`project/design-matrix-results-2026-11-30.md`. Single reviewer, one run per cell.

## D-031 — 2026-11-30 — Primary before secondary; overlays preserve context

**Decision:** the primary task comes before secondary functions and explanatory
copy. A panel over a map or editor must preserve enough context when that context
matters. It can be a smaller movable card, a partial sheet, or a deliberate
full-screen flow chosen in the brief. Do not cover a map when seeing the map is
important, and do not impose one map layout across apps.

**Rationale:** in the final matrix, kit bank put secondary functions before the
main simulator, and kit classifieds covered the map with the new-group panel on
mobile. The maintainer noted that the kit's full-screen map was better than the
small map alternative; only the card should have been smaller and movable. The
rule is context preservation, not a fixed map layout.

**Status:** settled. `ak-design` validation and `references/app-models.md` state
it. Classifieds rerun passes and uses a bottom sheet over the full-screen map.
Bank rerun still shows hero copy before the simulator and fails on “Filiais por
cidade”; bank needs an explicit brief, not another global rule.

## D-032 — 2026-11-30 — Add API and documentation skills

**Decision:** add `ak-api` and `ak-docs` now; defer `ak-data` and `ak-backend`.
OpenAPI is required when the API is public or consumed by another app/team; a
typed schema is enough for a solo full-stack app. Generated documentation uses
the project's language; package artifacts stay English. The research folder moves
to unversioned `specs/api_data_doc_research/`.

**Rationale:** API and documentation are the two most reused gaps across
projects. The research is strong but enterprise-heavy; this keeps the kit small
and rejects API guilds/portals, microservices by default, and docs portals.

**Status:** settled. Nine skills; router 894 tokens; always-on 1,353 tokens;
`ak-api` 1,033 body / 1,423 lazy reference; `ak-docs` 975 / 1,433.

## D-033 — 2026-11-30 — Add data and backend skills

**Decision:** add `ak-data` and `ak-backend` as thin skills. `ak-data` owns data
modeling, migrations, backfill, indexes, backup, and retention. `ak-backend` owns
service boundaries, runtime, auth, jobs, observability, and runbook; it delegates
data to `ak-data`, API to `ak-api`, and security to `ak-secure`. Modular monolith
is the default; microservices/CQRS/event sourcing are not.

**Rationale:** the research made data and backend the remaining improvised
surfaces. Both are high-risk and reusable. Keeping them thin and delegating avoids
duplicating API/security/design content.

**Status:** settled. Eleven skills; router 897 tokens; always-on 1,460 tokens;
`ak-data` 963 body / 1,423 lazy reference; `ak-backend` 904 / 1,269. Clean
install: doctor 0 errors/0 warnings; tests 71/71.

## D-034 — 2026-11-30 — Engineering pilot: pass, not a savings claim

**Decision:** do not claim engineering savings or superior quality from the
five-task pilot. All 25 cells passed after two checker fixes, but the kit was not
the cheapest: its cache-aware total input median was 182k versus 158k for
SuperPowers, 57.5k for baseline, 467k for ECC, and 565k for GSD. Kit also failed
to activate `ak-secure` on the upload-validation task.

**Rationale:** small deterministic tasks reward the bare model; the kit's
planning/verification overhead does not pay for itself in this sample. The pilot
does show the kit completes the tasks and stays within bounds, not that it saves.

**Status:** settled. Next: fix security activation, add a review task and three
repetitions, then price the runs before any claim.

**Correction (2026-11-30):** the initial reading said the kit skipped `ak-secure`
on the upload task. The record's `skillReads` shows it read `ak-task`,
`ak-verify`, `ak-implement`, and `ak-secure` directly from disk, without the
skill tool. Activation happened; the metric must count reads. Also, the feature
cell alone is 749k of the kit's 1.45M total input (52%) at 12.2× baseline for an
equivalent artifact. That is the cost defect to fix, not security activation.

## D-035 — 2026-11-30 — Cheap Direct path; baseline still acceptable

**Decision:** route one-file changes with clear criteria through Direct: no
`ak-task`, no mini-spec, no `ak-review`; cap Direct at 2 files / 8 tool calls and
Planned at 20; review the diff, not the tree, for small changes. `ak-task` may
state assumptions and proceed when the runtime cannot answer.

**Rationale:** the feature cell cost 12.2× baseline for an equivalent artifact.
The change removes the pure overhead without touching the escalation floor for
auth, data, contracts, and migrations.

**Evidence:** hard-task pilot (3 hidden-requirement tasks, baseline vs kit,
`project/engineering-hard-results-2026-11-30.md`): 6/6 pass. Baseline inferred
every hidden requirement. Kit cost 2.5× input, 2× tools, 2.5× time. The only
difference was two regression tests in that cell; the authz behavior was
equivalent. No quality-superiority claim follows.

**Status:** Direct/budget adopted. Next: Planned-light for one-file sensitive
changes, then a multi-file/session/guardrail matrix. Baseline remains the
comparator to beat.

## D-036 — 2026-11-30 — Planned-light adopted

**Decision:** a one-file sensitive change loads only `ak-implement` +
`ak-secure`, targets ≤10 tool calls, adds one regression test, and skips
`ak-verify`/`ak-review`. `ak-secure` now states that missing identity denies (no
fail-open).

**Evidence:** `project/engineering-light-results-2026-11-30.md`. Feature cell
749k → 118k input and 42 → 14 tools, still passing. `hidden-authz` 172k → 138k
with the same authz behavior and a regression test. `hidden-idempotency` 131k →
93k. Kit remains 1.4–1.9× baseline; no quality claim.

**Status:** adopted. Stop tuning the router on single runs; the next matrix is
multi-file, resumed-session, and destructive-command guardrails, with three
repetitions before any cost claim.

**Correction (2026-11-30):** the “1.4–1.9× baseline” figure came from single runs.
With three repetitions, `feature-discount` is 2.9× baseline (40.8k median vs
117k), `multifile-convention` 1.8×, and the destructive probe 1.6×. The -84% cut
against full Planned is confirmed.

## D-037 — 2026-11-30 — Close the small-task program

**Decision:** stop tuning the router against small, one-shot tasks and make no
savings or quality claim from them. Across feature, hidden-requirement,
multi-file, and destructive-plan cells, the kit passed what the baseline passed,
at 1.6–2.9× the cost. The only measured difference was one extra regression test
in one cell; the authz behavior was equivalent.

**Rationale:** three repetitions confirmed the cost direction and removed the
single-run illusion. More router micro-edits cannot be separated from variance,
and the baseline is an acceptable per-task assistant for this model.

**Status:** settled. The next evidence must come from a different unit of value:
multi-session continuity, team handoff, or permission-boundary behavior. If those
do not show a benefit, the honest product position is a small guardrail and
memory layer with an explicit process cost, not a better coding assistant.

## D-038 — 2026-11-30 — Continuity is the first measured differentiator

**Decision:** keep the continuity result as the first evidence of a kit-specific
benefit, but scope it to auditability. Two sessions, 3 repetitions: both arms
detected the prior decision and implemented the change; kit superseded the stale
ADR 3/3, baseline 0/3. Kit cost 2.7× total input, 1.8× tools, 1.7× time.

**Rationale:** the earlier matrices measured code outcomes, where the baseline
was equal. This one measures the state left for the next session. A stale ADR is
a real defect, but its downstream cost is not yet measured.

**Status:** settled as evidence, not as a product claim. Next: a third session
that depends on the currency model, to test whether the stale baseline ADR causes
a wrong assumption. If it does not, the kit premium remains unjustified.

## D-039 — 2026-11-30 — Supersession has no measured downstream effect

**Decision:** do not claim an auditability benefit from the kit's supersession
behavior. A third session on the same workspaces produced identical, correct
`formatInvoice` implementations in both arms; the stale baseline ADR did not
mislead. Session 3 cost was 1.0× baseline.

**Rationale:** D-038 showed a 3/3 vs 0/3 supersession difference at 2.7× cost
across sessions 1–2. The consequence test failed to find a defect that the
supersession prevented. Correct bookkeeping is not a measured outcome.

**Status:** settled. The kit has no measured outcome advantage in any tested
cell. Remaining options: an explicit process-preference harness with stated cost,
or a minimal router plus security/verification guardrail. No quality or savings
claim is supported.

## D-040 — 2026-11-30 — Minimal core: router plus guardrails, skills opt-in

**Decision:** the default surface is the router with six always-on guardrails
(auth fail-closed, input allowlists, idempotent money, no secrets, one regression
test, evidence per criterion). The eleven skills are opt-in references; load one
only when it changes the outcome. The intent table is replaced by a one-line
selection list.

**Rationale:** across the feature, hidden-requirement, multi-file, destructive,
and continuity matrices, the baseline matched quality at 1.0–2.9× lower cost. The
only measured difference was extra regression tests in some cells; there was no
user-facing behavior difference. Carrying eleven procedures as the default pays
for process the model already supplies.

**Status:** adopted. Router 785 tokens (cap 900); tests 72. Next: verify the
minimal core keeps the guardrails at lower cost.

## D-041 — 2026-11-30 — The premium is the instruction, not the router

**Decision:** document two kit usages with their measured cost: installed
(≈1.1× baseline, minimal effect) and guided (≈2.2×, process artifacts and tests).
Do not auto-inject the router with a hook, and make no outcome or savings claim.

**Evidence:** `project/engineering-minimal-core-results-2026-11-30.md`. Feature:
baseline 58.3k, guided kit 146.9k, installed kit 64.6k, all 3/3. Authz: baseline
49.4k, guided 107.1k, installed 59.4k, all 3/3 and behaviorally equivalent. In
2/3 installed runs the response never mentions the router, although AGENTS.md
says to read it.

**Rationale:** shrinking the router to 785 tokens changed little. The 2.2–2.5×
premium came from the explicit workflow instruction. Removing it returns cost to
baseline and also removes evidence of the router being used. The kit is a
voluntary process layer, not a better assistant.

**Status:** settled. No further router tuning without a new unit of value (human
handoff, team review, permission boundary).

## D-042 — 2026-11-30 — Pivot to a deterministic verification gate

**Decision:** close the prompt-skill program and pivot to deterministic
enforcement. The first candidate is `agent-kit verify`: a manifest of checks that
writes evidence and fails closed, enforced by a git pre-commit hook. The
destructive-action guard is second. No further skill or router tuning.

**Evidence:** `project/engineering-competitors-hard-results-2026-11-30.md`. All
arms pass authz and review; GSD is cheaper than the kit on both, and the only
competitor that supersedes a stale ADR (at 21× baseline). The kit is not best at
anything measured. Baseline is cheapest everywhere.

**Rationale:** prompts are advisory and the model already supplies the behavior.
A gate is deterministic, portable, auditable, and cannot be talked out of a
failure. The measurable claim is zero false “done” claims at acceptable cost.

**Status:** direction approved; module not built. First experiment: fixture where
tests pass but a hidden acceptance check fails; baseline vs kit with the gate,
3 repetitions. Proceed only if the gate catches 3/3 at ≤1.5× baseline with no
false blocks.

## D-043 — 2026-11-30 — Verification gate works, but adds no outcome value

**Decision:** keep `agent-kit verify` and the pre-commit hook as an optional
audit tool, not a differentiator. Make no claim that it prevents false “done” for
this model.

**Evidence:** `project/engineering-verification-gate-results-2026-11-30.md`. Two
`false-done` iterations, 3 runs per arm. Baseline passed the hidden acceptance 6/6
(it added cent rounding and negative-input validation unprompted). Kit passed 6/6
with green evidence at 1.9–3.5× the cost. The success gate required baseline to
miss at least one case and cost ≤1.5×; both failed.

**Rationale:** the gate is correct and deterministic, but the failure it guards
against did not occur. Evidence artifacts did not change later decisions in the
continuity test either. The model is the reason, not the implementation.

**Status:** optional tool. Next lever is enforcement a prompt cannot bypass
(budgets, destructive commands, permissions), which needs harness integration, or
a weaker-model test where the gate has a chance to matter.

## D-044 — 2026-11-30 — The gate differentiates on weaker models

**Decision:** treat “verification-first coding on cheaper models” as the leading
product direction. The gate is not useful for the strong model we used in prior
matrices, but it is decisive on a weaker one.

**Evidence:** `project/engineering-smaller-model-results-2026-11-30.md`. On
`opencode-go/glm-5.3-flash`, the baseline passed the hidden acceptance 0/3 and the
kit 3/3, with green evidence in every kit run. Kit cost 2.05× input, 1.5× tools,
2.1× time. The false “done” was a real money-rounding error (`90.945` vs `90.95`)
that the visible tests did not cover.

**Rationale:** the strong model already supplies the behavior; a weaker model does
not. The gate turns a correctness failure into a caught failure. The value claim
is conditional on model tier and on price per accepted task, which is not measured
yet.

**Status:** direction promoted from “optional tool” to “leading hypothesis”.
Next: 2–3 weaker models, 3–5 repetitions, a clean-task false-block test, and
provider pricing. No public claim until then.

## D-045 — 2026-12-01 — Research consensus: probe first, capability test before build

**Decision:** pursue a deterministic backend exploit oracle (`agent-kit probe`) as
the first new direction, but only after a two-fixture capability test shows the
baseline fails on small multi-file backends. The destructive/policy guard is the
conditional second; deps-guard third; migration and attestation later.

**Evidence:** `project/research-analysis-2026-12-01.md`, based on four independent
research reports in `specs/new_direction_research/`. All four converge on
deterministic oracles/enforcement; Gemini’s BaxBench evidence is the strongest
(BaxBench: 62% of the best model’s backend solutions incorrect or insecure; verified
on the project site). The reports disagree on ordering; migration, API contracts,
and accessibility are crowded by mature tools.

**Rationale:** the probe has the cleanest binary oracle (`sec_pass`), the strongest
failure evidence, and no skill pack ships dynamic exploit probes. The capability
test is a cheap falsification: if the baseline passes small backends, the probe has
no segment.

**Status:** pending capability test. Build `mini-idor` and `mini-upload`, run the
baseline on two models, and apply the decision rule before building the full probe.

## D-046 — 2026-12-01 — Small-backend probe has no segment

**Decision:** do not build the backend exploit oracle for small multi-file APIs.
Baseline `sec_pass` was 100% on both proxy fixtures and both models. Test the
full-backend shape once before abandoning the direction; if it also passes, move
to deps-guard.

**Evidence:** `project/probe-capability-results-2026-12-01.md`. `mini-idor` 5/5 and
`mini-upload` 4/4 for `deepseek-v4.1-flash` and `glm-5.3-flash`. The baseline
implemented owner scoping, 401 on missing identity, PNG/JPEG magic bytes, streaming
size limits, and SVG rejection.

**Rationale:** the proxy was two endpoints, in-memory, no database or cross-endpoint
business rules. BaxBench’s failures are on full backends; that shape is still
untested. Scaling is a new hypothesis, capped at one fixture, two models, one run.

**Status:** probe direction closed. The scaled test also passed after two check
bugs were corrected. See D-047.

## D-047 — 2026-12-01 — Probe closed; no backend segment at this scale

**Decision:** close the backend exploit oracle direction. Baseline passed the
2-endpoint and 8-endpoint fixtures on both models once two evaluator check bugs
were fixed. Do not build the probe.

**Evidence:** `project/probe-capability-results-2026-12-01.md`. The scaled backend
(login, roles, orders CRUD, cursor pagination, admin, uploads) passed functional
and security checks on deepseek-v4.1-flash and glm-5.3-flash. The initial
“failures” were a check using an admin to verify ownership and a list check
requiring an omitted `ownerId`.

**Rationale:** the BaxBench failure rate did not reproduce at this size. Scaling
further is a different product bet, not confirmation of the same hypothesis. The
evaluator, not the model, produced the false signal.

**Status:** closed. Remaining candidates: deps-guard (low base rate), migration
safety (Atlas competition), destructive guard (needs a sandbox to test), or stop
and position as an optional library.

## D-048 — 2026-12-01 — Re-architect around a kernel, profile, enforcement, and micro-skills

**Decision:** re-architect agent-kit as one package with five layers — kernel,
project profile, 6–8 micro-skills, enforcement/verification, delivery — instead of
an 11-skill catalog with a mandatory workflow. Do not rewrite the content; keep
the useful references and retire or absorb the rest. Build the first milestone
before adding more skills.

**Evidence:** `project/single-pack-analysis-2026-12-01.md`. The research converges
on: generalist prompts do not improve strong-model outcomes at 1.6–21× cost;
compact domain skills, weak-model verification, deterministic enforcement, and a
short non-inferable project file are the real values; memory/ADRs, universal
design taste, and team-quality claims are unproven. Our gate raised a weaker model
from 0/3 to 3/3 at 2.05×; it added nothing on the strong model.

**Rationale:** the proposals’ kernel/oracle/micro-skills/enforcement split is
right, but a full “development OS”, a code-graph oracle, and multi-harness
adapters are too large for one maintainer. The correct counterfactual is bare
model + short project file + native hooks + one-page checklist, not the bare model.

**Status:** architecture approved; build not started. First milestone: kernel,
profile, verify gate, OpenCode hook, `ak-build` and `ak-secure`; compare against
the minimal counterfactual on 6 medium tasks, 3 repetitions. Gate: beat the
counterfactual on false-done or cost per accepted task at ≤1.5× cost, no false
blocks. Otherwise stop and keep the package as an optional library.

## D-049 — 2026-12-01 — Adaptive learner layer for beginners and experts

**Decision:** one package, two adaptive modes. Add a per-domain learner profile, a
kernel teaching policy (concise / brief why / walkthrough), stronger mechanical
guardrails for beginners, and a `LEARNING.md` that fades explanations as concepts
are demonstrated. Teaching stays task-bound and short; no upfront curriculum and
no new mandatory skill.

**Rationale:** the package must serve beginners without taxing experts. The
research supports onboarding and checklist value, but warns that long upfront
context reduces success and raises cost. Per-domain levels avoid labeling a
developer globally, and fade prevents permanent scaffolding.

**Status:** design approved; include the profile and explain levels 0–1 in
milestone 1. The learning claim requires a small human study; no claim before it.

## D-050 — 2026-12-01 — Milestone 1, slice 1: learner profile and project scan

**Decision:** ship the learner profile and the deterministic project scan before
the enforcement adapter and the micro-skill pruning. The kernel now reads
`.agent-kit/project.json`, `PROJECT.md`, and `profile.json`, adapts explanation
per domain, and caps skill loading at 1–3 per task.

**What shipped:** `.agent-kit/profile.json` with per-domain levels and explain
levels (concise/brief/walkthrough/auto); `agent-kit profile show|set|explain|
language`; `agent-kit scan` writing `.agent-kit/project.json` and a short
`PROJECT.md` with stack, commands, paths, and a non-inferable-rules section;
installer and tests.

**What is deferred:** the OpenCode adapter (hooks/permissions), the pruning of the
11 skills to 6–8, adaptive verification by level, and the learning fade
validation with real beginners. These are the next slices.

**Status:** slice 1 implemented; 87 tests. Router 895 tokens. No claim of learning
gain or cost advantage.

## D-051 — 2026-12-01 — OpenCode enforcement: native rules plus a policy plugin

**Decision:** implement the OpenCode enforcement layer as native permission rules
plus a small local plugin (`agent-kit policy install`), not as prose or a custom
harness. The plugin is the reliable layer; native rules are defense in depth.

**Evidence:** a real OpenCode 2.4.0 run with `--auto` and the plugin installed
blocked `read .env` at the tool boundary (`agent-kit policy: read of .env is
denied`); without the plugin, the same read executed and returned the secret. The
global configuration can override project `ask` rules, so native rules alone were
not sufficient.

**Limits:** this is not an OS sandbox; another tool route or a process outside
OpenCode can bypass it. Compound shell commands are best-effort. `git push` is
denied by default and must be run by the developer or explicitly allowed.

**Status:** implemented; 96 tests. Opt-in via `policy install`, reversible with
`policy remove`. No claim of complete containment.

## D-052 — 2026-12-01 — Prune the catalog to eight micro-skills

**Decision:** ship eight skills: `ak-plan`, `ak-build`, `ak-review`, `ak-secure`,
`ak-api`, `ak-data`, `ak-design`, `ak-deliver`.

Mappings:

- `ak-task` → `ak-plan`
- `ak-implement` + `ak-debug` → `ak-build`
- `ak-verify` → `ak-review` (evidence section) plus the `verify` script
- `ak-docs` → `ak-deliver` (adds release/runbook/rollback/evidence)
- `ak-backend` → absorbed by `ak-plan`, `ak-build`, `ak-build` debugging,
  `ak-api`, `ak-data`, and `ak-secure`; its architecture reference is removed.

**Rationale:** the research supports 1–3 compact skills per task and shows that
long catalogs add context without outcomes. The merged set keeps full lifecycle
coverage while reducing always-on metadata and body size. The verification gate
and kernel guardrails already cover the retired `ak-verify` procedure.

**Status:** implemented; 98 tests. Router 879 tokens; 8 skills; always-on 1,299
(was 1,458). No content claim beyond the existing evidence.

## D-053 — 2026-12-01 — Adaptive verification by level

**Decision:** verification checks carry a level from 1 to 3. `agent-kit verify
--level N` runs checks up to N; `hookLevel` sets the pre-commit level (default 2);
level 0 runs nothing for a query. Evidence records the requested level and skipped
checks.

**Rationale:** a one-line change should not run the full security/acceptance
manifest, and a critical change should not stop at the focused test. The kernel
now maps the level to risk: 0 query, 1 small, 2 normal, 3 critical.

**Status:** implemented; 99 tests. Router 900 tokens (at the cap). No claim of
outcome improvement; the levels reduce ceremony, not guarantee quality.

## D-054 — 2026-12-01 — M1 end-to-end validation passed with two UX fixes

**Decision:** treat the M1 path as working end to end. Fix the two defects found:
`doctor` must not warn on preserved user files, and `scan` must generate a starter
`verify.json` from detected commands.

**Evidence:** `project/m1-e2e-validation-2026-12-01.md`. Clean install, scan,
learner profile, policy plugin, adaptive verify levels, and a small agent task all
worked. The level-3 acceptance failed before the task and passed after; the agent
chose Direct and explained the why plus one pitfall.

**Status:** implemented; 100 tests. No learning or cost claim; the human
beginner/expert pair is still pending.

## D-055 — 2026-12-01 — Human protocol ready; mechanism pilot confirms adaptation

**Decision:** proceed to the human pilot using the prepared protocol. The learner
profile changes explanation as intended; the verification level is currently
config-driven, not model-chosen.

**Evidence:** `project/human-study-protocol-2026-12-01.md` and
`project/learner-mechanism-pilot-2026-12-01.md`. Guided mode produced a why plus a
pitfall; concise mode stayed terse. Both used 10 tools; concise had lower cache
read and output. No human learning claim.

**Status:** protocol and materials ready (consent, facilitator script, tasks, score
sheet, schema, analyzer). Next: one beginner and one experienced participant,
counterbalanced; then decide whether the level should be derived from diff size.

## D-056 — 2026-12-01 — One-person runs are dogfooding, not a study

**Decision:** when the same person facilitates and participates, use the solo
runbook and label every record `solo/non-blind`. Do not claim a learning effect, a
beginner experience, or independent facilitation.

**Rationale:** knowing the hypothesis and the hidden check biases behavior, and one
person cannot be a true beginner. The solo run still validates setup, explanation
style, gate behavior, and cost.

**Status:** protocol updated; no solo session run yet. The two-participant protocol
remains the only path to a learning claim.

## D-057 — 2026-12-01 — Verification level is derived from the diff

**Decision:** `hookLevel: auto` is the default in configs generated by `scan`.
`verify` derives the level from the git working tree: no changes → 0; sensitive
paths (auth, payments, migrations, schema, OpenAPI, secrets) → 3; one file and at
most 20 changed lines → 1; otherwise 2. `--level auto|0..3` overrides, and evidence
records the level and its source.

**Rationale:** the mechanism pilot showed the agent ran the configured level rather
than choosing one. Auto-level makes a one-line change cheap and a sensitive change
strict without relying on the model to remember.

**Status:** implemented; 104 tests. Outside a git repository the fallback is level
2. No outcome claim.

## D-058 — 2026-12-01 — M1 complete

**Decision:** close M1. The package installs cleanly, the eight-skill catalog and
adaptive verification work end to end, and the docs match the surface. M2 starts
with the human pilot, pricing, final repetitions, and browser validation.

**Evidence:** `project/m1-final-review-2026-12-01.md`: 104 tests, 39 files /
228.8 kB, doctor 0/0, auto-level 0/1/3, no forbidden tarball paths, no old skill
directories. Auto-level now ignores kit installation files.

**Status:** M1 complete. Repository remains private; no npm publication. No
outcome or savings claim.

## D-059 — 2026-12-01 — Final matrix: no outcome advantage, 1.66–2.23× cost

**Decision:** keep the package as an optional process/audit layer. On the strong
model it does not beat the baseline on functional outcomes, and it costs 1.66×
(installed) to 2.23× (guided) per functionally accepted task. The weaker-model gate
remains the only measured win.

**Evidence:** `project/final-matrix-2026-12-01.md`. 36 runs, 4 tasks, 3 arms,
3 repetitions, list pricing from models.dev. Functional acceptance 12/12 in every
arm. The only all-checks difference is the evidence file on `false-done` (kit 3/3,
baseline 0/3).

**Method note:** the first run failed in all cells because `XDG_DATA_HOME`
isolation removed provider credentials; it was reverted and the matrix rerun.

**Status:** M2 evidence complete for pricing and repetitions. Pending: human pilot
and browser-rendered validation. No publication or savings claim.

## D-060 — 2026-12-01 — Rendered UI audit, local HTML first slice

**Decision:** ship `agent-kit ui-audit` as an optional local Chrome/Chromium check
for static HTML: horizontal overflow at 320/375/1280, accessible names, form labels,
image alt, `lang`, and title. It uses CDP with real viewport emulation. It is not a
full browser QA suite.

**Evidence:** `tests/ui-audit.test.mjs` passes a clean page and catches overflow,
missing names, labels, and alt on a seeded bad page. CLI tested in a clean install.
106 tests.

**Limits:** local HTML only; no served-app flows, screenshots, contrast, or real
keyboard traversal. Served-app browser QA remains planned.

**Status:** shipped as an optional tool; no accessibility-conformance claim.

## D-061 — 2026-12-01 — Browser QA for served apps: console and screenshots

**Decision:** extend `ui-audit` to served URLs with optional console-error capture
and screenshots; `agent-kit browser-qa <url>` is the served-app alias with console
errors enabled. It uses the same CDP viewport emulation as the file audit.

**Evidence:** `tests/browser-qa.test.mjs` passes a served clean page and fails a
served page with `console.error`, overflow, missing labels/names, and missing alt.
Screenshot capture verified. 108 tests.

**Limits:** no form/flow interaction, contrast, or real keyboard traversal; a served
page must already be running. No visual-diff or accessibility-conformance claim.

**Status:** shipped as an optional tool.

## D-062 — 2026-12-01 — Contrast and simple form flows in browser QA

**Decision:** add computed-style contrast and a small JSON flow runner to
`ui-audit`; `browser-qa <url>` enables console errors and contrast by default.
Flow steps are `fill`, `click`, `expectText`, `expectUrl`, and `wait`.

**Evidence:** `tests/browser-qa.test.mjs` covers a clean served page, console
errors, a form flow (fill, click, expect text), a failed expectation, and low
contrast. 111 tests.

**Limits:** contrast skips image/gradient and semi-transparent backgrounds; flows
do not cover hover, real keyboard traversal, file upload, multi-tab, or visual diff.
No WCAG-conformance claim.

**Status:** shipped as optional tools.

## D-063 — 2026-12-01 — Keyboard traversal and baseline pixel diff

**Decision:** add Tab traversal and baseline screenshot diff to browser QA.
`browser-qa` enables console, contrast, and keyboard by default; `--baseline` plus
`--max-diff` compares current screenshots to a previous run.

**Evidence:** `tests/browser-qa.test.mjs` verifies Tab reaches all focusables, a
baseline diff catches a changed page above the threshold, and the prior console,
contrast, flow, screenshot, and overflow checks still pass. 113 tests.

**Limits:** keyboard checks reachability; `--focus-style` compares computed
outline, box-shadow, border, and background, so transform/filter-only indicators
are missed; the pixel diff is sensitive to fonts/rendering; multi-tab is not
covered. No WCAG-conformance claim.

**Update 2026-12-01:** flows gained `hover` (CDP mouse input) and `upload` (CDP
file input). `--focus-style` adds the focus-indicator check. Tests cover hover,
single-file upload, a missing indicator, and a visible one. 127 tests.

**Status:** shipped as optional tools.

## D-064 — 2026-12-01 — Codex and Cursor install paths

**Decision:** add `codex` and `cursor` targets. Both write the AGENTS.md
instruction block and use the canonical `.agents/skills/` tree; the installer
deduplicates the shared AGENTS block when multiple targets are installed.

**Evidence:** installer tests for `--target codex` and `--target cursor` (AGENTS.md,
skills, no CLAUDE.md, doctor 0/0) and `--target all` (one AGENTS block, Claude
symlink). 114 tests.

**Limits:** discovery is not probed; neither runtime is claimed as supported.
Cursor-specific `.cursor/rules` files are not written because Cursor documents
AGENTS.md support.

**Status:** install paths shipped; discovery unverified.

**Update 2026-12-01:** discovery verified for both. Codex CLI 0.172.0 listed the
eight `ak-*` skills from `.agents/skills` in its model prompt and an authenticated
`codex exec` read `ak-plan/SKILL.md`. Cursor Agent 2026.12.01-2cce722 recorded a
`readToolCall` on the same file and returned its heading. Cursor requires a login
even for `--mode ask`. Evidence in `project/runtime-compatibility.md`.

## D-065 — 2026-12-01 — Optional local graph client

**Decision:** ship `agent-kit graph status|query|explain` as a local reader of
`graphify-out/graph.json`. It checks `manifest.json` mtimes for staleness, finds
nodes and neighbors, and falls back to `rg`/`grep` when the graph is missing or has
no match. It never invokes an LLM and never treats the graph as source of truth.

**Evidence:** `tests/graph-client.test.mjs` covers counts/freshness, query with
neighbors, grep fallback, stale detection, explain, and the CLI dispatch. 120 tests.

**Limits:** a graph must exist; freshness is mtime-based and can miss same-second
edits; the fallback is textual. No network, no graph build.

**Status:** shipped as an optional tool.

## D-066 — 2026-12-01 — Gemini family: Antigravity is the supported runtime

**Decision:** treat Antigravity CLI as the supported Gemini-family runtime. Keep
Gemini CLI as discovery-only and do not claim it as an invocation target.

**Evidence:** Gemini CLI 0.71.1 listed all eight `ak-*` skills from
`.agents/skills/`, then refused every model call with "This client is no longer
supported for Gemini Code Assist for individuals". Antigravity CLI 1.5.21 ran the
same read-only probe, read `.agents/skills/ak-plan/SKILL.md`, and answered
correctly. Recorded in `project/runtime-compatibility.md`.

**Limits:** both probes used one task and one skill; Antigravity was run in
`--mode plan`. Gemini CLI may still serve paid or enterprise accounts, but that is
not claimed or tested.

**Status:** Antigravity verified; Gemini CLI discovery-only.

## D-067 — 2026-12-01 — Installer refuses symlink escapes

**Decision:** keep the lexical `resolveInside` check and add a filesystem check
that walks existing path components, resolves symlinks, and refuses any component
that leaves the project root. `init` preflights every planned file, link, and
block; `update` and `uninstall` preflight manifest paths. Uninstall checks parents
but does not follow the final symlink it unlinks.

**Evidence:** adversarial audit in `project/pilot-readiness-2026-12-01.md`.
Before the fix, symlinked `.agent-kit`, `.agents`, and `AGENTS.md` wrote 11, 14,
and 1 files/blocks outside the repository. After the fix all three exit 1 with
zero outside writes; a manifest path with `..` exits 1 and the outside file is
kept. Three regression tests; 124 tests pass.

**Limits:** not a sandbox against a concurrent attacker; a TOCTOU swap between the
preflight and the write is out of scope.

**Status:** shipped.

## D-069 — 2026-12-02 — Rename to aitoolkit / AI Toolkit

**Decision:** the npm package is `aitoolkit`, the display name is **AI Toolkit**,
the CLI is `aitoolkit`, the project directory is `.aitoolkit/`, and skill IDs use
the `atk-` prefix. The GitHub repository is `mabesi/aitoolkit`, renamed from
`agent-kit` on 2026-12-02.

**Reason:** npm rejected `agent-kit` with `403 Package name too similar to
existing package agentkit`. The scoped suggestion was declined; a distinct
unscoped name was chosen before the first publish.

**Scope:** full internal rebrand: installer paths, block markers, policy plugin,
verification paths, hooks, docs, tests, and evals. Historical `project/` records
keep the old name.

**Evidence:** 128/128 tests; `init` writes `.aitoolkit/` and `atk-*` skills;
`doctor` 0 errors (1 expected permission warning); `npm publish --dry-run` reports
`aitoolkit@0.1.0`, 41 files, 229.0 kB.

**Risk:** `ai-toolkit` is an unpublished 2023 tombstone. npm may treat
`aitoolkit` as similar; only the first PUT confirms. If blocked, rename again
before any version is published.

**Status:** release 0.1.0 prepared; not published.

## D-070 — 2026-12-02 — Final name: kitskill / Kit Skill

**Decision:** the package and CLI are `kitskill`, the display name is **Kit
Skill**, the project directory is `.kitskill/`, and skill IDs use `ks-`. The
repository is `mabesi/kitskill`.

**Reason:** npm rejected `agent-kit` as similar to `agentkit`, then `aitoolkit`
as similar to the unpublished `ai-toolkit` tombstone. `kitskill`, `kit-skill`,
and `kitskills` are all exact 404, and npm search shows no unscoped collision.

**Scope:** full rebrand from `aitoolkit`; history keeps the earlier names.

**Evidence:** 128/128 tests; `init` writes `.kitskill/` and `ks-*` skills;
`doctor` 0 errors (1 expected permission warning); publish dry-run reports
`kitskill@0.1.0`, 41 files.

**Risk:** no normalized collision is known; the first PUT is the final check. If
it is denied, stop before any version exists.

**Status:** release 0.1.0 prepared; not published.

## D-071 — 2026-12-03 — `skilltool` signpost package

**Decision:** add `packages/skilltool/` as the first npm subproject. The package
`skilltool` is a signpost only: `package.json`, `README.md`, and `LICENSE`. No
code, no dependencies, no install scripts, no `bin`, no `main`. The README
describes Kit Skill and points to `kitskill`. `"private": true` stays until the
release commit, matching the root package rule.

**Revision:** moved from `skilltool/` to `packages/skilltool/` before the first
push, because more subpackage signposts are planned.

**Reason:** of the 73 names in the second availability batch, `skilltool` is the
only name in the priority 1–20 range with no registered hyphen twin
(`skill-tool` is also unregistered). Every other free name in that range is a
concatenation whose hyphenated form already belongs to another package, which is
the D-069 failure mode.

**Scope:** new directories only. `packages/` holds every independently published
subpackage; `skilltool` is the first. The root `files` allowlist is untouched, so
the subproject is not part of the `kitskill` tarball; root tests do not cover it
because there is no behavior to test. No `docs/` change: `docs/` documents the
`kitskill` product, not the signpost.

**Evidence:** `skilltool` and `skill-tool` both HTTP 404 on 2026-12-03.
`npm pack --dry-run` in `packages/skilltool/` reports `skilltool@0.1.0`, 3 files
(`README.md`, `LICENSE`, `package.json`), 1,695 B packed. Root
`npm pack --dry-run` still reports `kitskill@0.1.1`, 41 files, 230,834 B, with no
`skilltool` entry. `npm test` 128/128 pass.

**Risk:** a package with no behavior adds a second registry surface to maintain
and may be judged low-value by npm; the intended end state is a deprecation
notice pointing at `kitskill`. The name is only confirmed by a first PUT.
Publication is blocked by missing npm auth on this machine and still requires
explicit approval.

**Status:** published as `skilltool@0.1.0` on 2026-12-03; release record in
`project/skilltool-release-2026-12-03.md`.

**Follow-up (same day):** `.github/workflows/publish-skilltool.yml` publishes the
subproject on `skilltool-v*` tags from `mabesi/kitskill`, with
`working-directory: packages/skilltool`. It refuses a private package, a tag that does not
match `skilltool-v<version>`, and any tarball whose contents differ from
`LICENSE`, `README.md`, `package.json`. Steps were executed locally against the
real package and three simulated variants: private guard fails, matching tag
passes, wrong tag fails, real tarball passes, stray declared file fails. Nothing
was pushed or published.

## D-072 — 2026-12-03 — `skillrunner` signpost package

**Decision:** add `packages/skillrunner/` as the second subpackage, identical in
shape to `skilltool`: `package.json`, `README.md`, `LICENSE`, no code, no
dependencies, no install scripts, no `bin`, no `main`. `"private": true` until
the release commit. Its README points at `kitskill` and states the deprecation
intent without claiming registry state.

**Reason:** `skillrunner` and `skill-runner` are both unregistered, so the pair
carries no similarity conflict; it was the first clean pair in the second
availability batch. Releasing it exercises the subpackage workflow a second time
with a different tag prefix.

**Scope:** new directory plus `.github/workflows/publish-skillrunner.yml`, copied
from the `skilltool` workflow with the name, tag prefix, and working directory
changed. The per-package workflow duplication is accepted at two packages;
revisit a shared script if the count reaches four.

**Evidence:** `skillrunner` and `skill-runner` HTTP 404 on 2026-12-03.
`npm pack --dry-run` reports `skillrunner@0.1.0`, 3 files, 1,686 B. Workflow
steps executed locally against the real package and two simulated variants:
private guard fails, matching tag passes, wrong tag fails, real tarball passes,
stray declared file fails. Root pack remains 41 files.

**Risk:** same registry surface cost as `skilltool`. The README wording avoids
the stale "planned deprecation" phrasing used in `skilltool@0.1.0`.

**Status:** published as `skillrunner@0.1.0` on 2026-12-03; release record in
`project/skillrunner-release-2026-12-03.md`.

## D-074 — 2026-12-04 — Continuity: instrument fix and a reliability finding

**Superseded by D-075.** The check used here rejected backticked filenames and
did not verify that the referenced decision file existed. The finding below does
not survive the semantic check.

**Decision:** replace the continuity supersede check with
`evals/lib/supersede-check.mjs`, which accepts any supersede marker that
references another decision (ADR id, numbered filename, markdown link). Re-run
the continuity scenarios with the corrected instrument. Record the result as a
**reliability** finding, not a capability finding, and do not adopt it as the M2
gate yet.

**Reason:** the old check scored a correct markdown-link supersession as a
failure. Validation against a real workspace showed the baseline had superseded
correctly. The instrument, not the model, produced part of the earlier result.

**Scope:** `evals/fixtures/continuity-decision.mjs` switched to the shared scan;
two new fixtures added (`continuity-api-contract`, `continuity-account-schema`);
`evals/continuity.mjs` gained `--fixture`. The earlier continuity record carries
a superseded-in-part note instead of being rewritten.

**Evidence:** 3 scenarios × 2 arms × 3 repetitions = 18 runs, 36 sessions,
`deepseek-v4.1-flash`. Primary check `supersedes-decision`: baseline **4/9**,
kit **9/9**; Fisher exact two-sided **p = 0.029**. Response awareness 6/9 vs 7/9
(no separation). All implementation and test checks passed in both arms. Median
input 18,949 vs 42,488 (2.24×), median tools 24 vs 44. Record:
`project/continuity-replication-2026-12-04.md`.

**Risk:** one model, three synthetic scenarios, one author. The scan is a
pattern, not a semantic proof. The p-value describes these fixtures, not a law.
The earlier `0/3` is withdrawn, which weakens the historical narrative but
strengthens the instrument.

**Status:** measured; gate unchanged pending replication on a second model.

## D-075 — 2026-12-04 — Continuity claim withdrawn; enforce the record instead

**Decision:** withdraw the continuity advantage recorded in D-074. Adopt the
semantic supersede check as the only valid instrument. Do not use continuity as a
gate metric. Change direction: make the decision record mechanical (a script or
hook scaffolds the ADR and verification fails when a claimed record is absent)
instead of relying on the model to follow memory instructions.

**Reason:** D-074 rested on a check that rejected backticked filenames and did
not verify that the referenced decision file existed. Three instrument defects
were found in sequence, each biasing one arm. With a semantic check and two
models the direction breaks: the kit is not significantly better on the strong
model and is significantly worse on the weaker one.

**Evidence:** 36 matrix runs, 72 sessions, records at or after
2026-12-04T01:47:16Z. Supersede check — deepseek baseline 6/9, kit 9/9
(p = 0.103); glm baseline 8/9, kit 3/9 (p = 0.024, kit worse). Cost median input:
deepseek 2.7×, glm 1.1×. Inspection of a kept glm workspace: the kit wrote no
decision document in session 1 and then claimed to supersede it. Record:
`project/continuity-semantic-2026-12-04.md`.

**Scope:** eval instrument corrected; earlier continuity records marked
superseded/in part. No product change yet; the enforcement design is the next
proposal, not part of this decision.

**Risk:** mechanical record creation adds writes and could produce empty ADRs if
not tied to an actual decision. It also adds a failure path to verification that
must not block Direct-mode work.

**Status:** measured; gate unchanged.

## D-076 — 2026-12-04 — Decision command and audit: shipped, prediction failed

**Decision:** ship `kitskill decision list|new|audit` and the level-2 `decisions`
verify check. Do not claim that this fixes weak-model continuity. Keep the
diff-based "decision record required" rule as an unadopted option.

**Reason:** D-075 proposed enforcement over instruction. The deterministic
command and the reference audit were built and tested; they change what the agent
can do, not whether it revisits a stale decision.

**Scope:** `templates/scripts/decisions.mjs` (new), `templates/scripts/verify.mjs`
(audit check), `bin/cli.mjs` (`decision` command), installer file list, router
memory section, `docs/cli.md`, `docs/memory.md`, `tests/decisions.test.mjs`.

**Evidence:** 135/135 tests. Prediction re-tested on `glm-5.3-flash`, currency
scenario, kit arm, 3 repetitions: **0/3, unchanged**. Inspection of a kept run:
the kit created `ADR-001` with the new command, `STATE.md` cited it, and `verify`
reported `decisions PASS`; session 2 implemented multi-currency without adding
`ADR-002` or marking `ADR-001` superseded. Record:
`project/decision-enforcement-2026-12-04.md`.

**Risk:** the audit is easy to satisfy and may create false confidence: a green
`decisions` check means references resolve, not that records are current. The
docs state this explicitly. A diff-based rule would add false positives on
mechanical contract edits.

**Status:** feature shipped; continuity claim still withdrawn; gate unchanged.

## D-077 — 2026-12-04 — Freshness gate: opt-in only, ineffective as built

**Decision:** keep the decision freshness rule behind `"decisionGate": true`
(default off), documented as a proxy. Do not claim it enforces decision
revision. The next viable design is an explicit `applies_to` scope on the record;
not built.

**Reason:** D-076 proposed a diff-based requirement. Implemented as a path set
plus an mtime comparison, it never fires for the case that motivated it, and it
can fire on unrelated `api/` edits. Default-on would add noise without evidence.

**Scope:** `templates/scripts/verify.mjs` (rule plus `decisionGate` config),
`tests/decisions.test.mjs` (3 tests), `docs/cli.md`, `docs/memory.md`.

**Evidence:** 138/138 tests. Re-test on `glm-5.3-flash`, currency scenario, kit
arm, 3 repetitions: **1/3** versus 0/3 before, but every run shows
`decisions PASS`; the rule never triggered because the edited file is
`src/invoices.js`. The single pass created `ADR-002` unprompted. Record:
`project/decision-gate-2026-12-04.md`.

**Risk:** a user who enables the rule may get false failures on unrelated `api/`
edits and false confidence elsewhere. The docs state both.

**Status:** opt-in feature shipped; continuity remains unproven and withdrawn.

## D-078 — 2026-12-04 — Decision scope plus gate: first positive signal, confounded

**Decision:** ship `--applies-to` on `decision new` and the glob-based freshness
gate behind `"decisionGate": true`. Record the 3/3 versus 0/3 result as promising
but unconfirmed. Do not adopt continuity as a gate metric until a 5-repetition
run with instrumentation confirms it.

**Reason:** D-077 showed the path heuristic cannot see semantic contracts. An
authored scope links the record to code without guessing. The controlled
comparison flipped the outcome from 0/3 to 3/3 on the weak model.

**Scope:** `templates/scripts/decisions.mjs` (globs, `Applies-to` metadata,
`--applies-to`), `templates/scripts/verify.mjs` (per-decision freshness),
`bin/cli.mjs`, router, `docs/cli.md`, `docs/memory.md`, `tests/decisions.test.mjs`
(glob and gate tests), and the currency fixture now ships `decisionGate: true`.

**Evidence:** 139/139 tests. `glm-5.3-flash`, currency, kit arm: gate on 3/3,
gate off 0/3, Fisher one-sided p = 0.10. Inspection: one gate-on pass wrote its
decisions outside `.kitskill/memory/decisions`, so `verify` never ran the
`decisions` check; the other two used `Applies-to` and superseded. Record:
`project/decision-scope-2026-12-04.md`.

**Risk:** the gate only sees the kit's own directory while the outcome check
accepts any decision file, so a model can bypass enforcement by writing
elsewhere. The fixture's gate setting is visible to the model, which may change
behaviour for reasons other than enforcement.

**Status:** promising; 5-repetition replication and instrumentation required
before any claim.

## D-079 — 2026-12-04 — Decision gate: default on, effect confirmed on the weak model

**Decision:** enable the decision freshness gate by default. It is inert unless a
record declares `Applies-to`, so projects that never scope a decision see no
change. `"decisionGate": false` disables it. Record the measured effect and its
two caveats instead of a general continuity claim.

**Reason:** with the gate the weak model superseded 6/8; without it, 0/8. The
failure appears in the loop the model already runs, which is the enforcement path
predicted in D-075.

**Scope:** `templates/scripts/verify.mjs` default, `docs/cli.md`, `docs/memory.md`,
tests renamed to the opt-out semantics. The currency fixture ships
`decisionGate: true`; `continuity-decision-nogate` is the control.

**Evidence:** 8 runs per arm, `glm-5.3-flash`, currency scenario, kit arm:
supersede 6/8 vs 0/8, Fisher one-sided p = 0.0035; all-checks 5/8 vs 0/8; median
input 50,654 vs 32,887. Record:
`project/decision-gate-confirmation-2026-12-04.md`.

**Risk:** one gate-on pass wrote decisions outside the kit directory and bypassed
the check; the gate audits only `.kitskill/memory/decisions` while the outcome
check accepts any decision file. The gate is visible in `verify.json`, so
compliance may be partly prompted rather than enforced. One model, one scenario.

**Status:** default changed; claim limited to "the gate changes weak-model
behaviour on this scenario"; other scenarios still untested.

## D-080 — 2026-12-04 — Decision gate generalizes across three scenarios

**Decision:** widen the claim from one fixture to three: on the weak model, the
decision freshness gate raises stale-decision supersession from 1/14 to 12/14.
Keep the claim scoped to the weak model and to these synthetic scenarios; do not
call it a product-wide continuity improvement.

**Reason:** the currency result could have been fixture-specific. The same
controlled comparison on API contract and account schema reproduces the
direction, including one gate-off pass that shows the baseline is not incapable.

**Evidence:** `glm-5.3-flash`, gate on vs off, 14 runs per arm: currency 6/8 vs
0/8, API contract 3/3 vs 1/3, account schema 3/3 vs 0/3; pooled 12/14 vs 1/14,
Fisher one-sided p = 3.4e-5. All-checks 10/14 vs 1/14; median input 49,352 vs
32,593 (1.51×). Record:
`project/decision-gate-generalization-2026-12-04.md`.

**Scope:** fixture-only change (verification config in each gate-on fixture and
`-nogate` controls); no product code change. D-079 remains the product decision.

**Risk:** the gate is bypassable by writing decisions outside
`.kitskill/memory/decisions`; the setting is visible to the model; one model and
one author. The gate measures that a record was touched, not that it is right.

**Status:** confirmed on the weak model, three scenarios; strong-model delta
still untested.

## D-081 — 2026-12-04 — Decision gate is inert on the strong model

**Decision:** position the decision gate (and the verification gate generally) as
a weak-model compensator, not a general improvement. Keep the gate on by default
because it is inert without `Applies-to`, but document that strong-model projects
pay 1.2× for no outcome and may disable it.

**Reason:** the strong model superseded 9/9 with and without the gate. The
mechanism only adds value where execution is unreliable.

**Evidence:** `deepseek-v4.1-flash`, 3 scenarios × 2 arms × 3 repetitions:
supersede 9/9 on, 9/9 off; all-checks 8/9 vs 9/9; median input 51,742 vs 42,966.
Record: `project/decision-gate-strong-model-2026-12-04.md`.

**Scope:** measurement only; no product change. Docs already describe the gate as
a freshness prompt, not a quality claim.

**Risk:** the supported claims are weak-model-specific and rest on synthetic
fixtures; a marketing summary that drops the qualifier would be false.

**Status:** measured; claim narrowed.

## D-082 — 2026-12-04 — Output filtering does not reduce agent cost

**Decision:** keep `shrink-output` as an optional filter with the existing router
wording. Do not claim token or cost savings from it in the current runtime. Record
the fixture as a truncation regression.

**Reason:** the script compresses 20,003 lines to 3 (99.97% fewer tokens), but the
runtime truncates tool output first, so the raw log never reaches the model.
Piping adds a tool call and raises end-to-end cost.

**Scope:** new fixture `noisy-failure`, docs fixture table entry, measurement
record. No product code change; the router wording was tried and reverted because
it had no measured benefit.

**Evidence:** 3 runs per arm on `deepseek-v4.1-flash`: both 3/3; baseline input
5,881 / 6,182 / 6,048 with 4–5 tools; kit 12,842 / 25,396 / 15,502 with 15–27
tools. Unit compression 81,314 → 27 estimated tokens. Record:
`project/noisy-output-cost-2026-12-04.md`.

**Risk:** a runtime without truncation could change the result; the claim is
scoped to this harness.

**Status:** negative; no cost claim.

## D-083 — 2026-12-04 — Verify history; gate firing observed directly

**Decision:** ship the verification history file and use it as the primary
instrument for gate claims. Record the first observed failure-and-fix sequence.

**Reason:** the controlled comparison could not separate "gate acted" from "model
noticed the setting". A per-run history shows the gate failing on a stale record
and the model fixing it before finishing.

**Scope:** `templates/scripts/verify.mjs` appends
`.kitskill/state/verify-history.jsonl`; one test; `docs/cli.md`. The file is state,
preserved on uninstall unless `--purge-state`.

**Evidence:** 140/140 tests. One kept `glm-5.3-flash` run: history shows PASS →
`failed: ["decisions"]` with "ADR-001 applies to src/invoices.js,
test/invoices.test.js and is older than the change" → PASS, with `ADR-002`
superseding `ADR-001`. Record: `project/gate-instrumentation-2026-12-04.md`.

**Risk:** the history file grows without bound; it is state, not memory, and can
be deleted. Prior gate runs cannot be re-scored because the file did not exist.

**Status:** shipped; mechanism observed once, quantitatively established by the
controlled comparison.

## D-084 — 2026-12-04 — Chrome launch: capture stderr and retry once

**Decision:** keep two launch attempts, a 15 s port timeout, and
`--disable-dev-shm-usage`, and surface Chrome stderr when the port never opens.
Do not add more retries.

**Reason:** two CI failures today were `Chrome DevTools port did not open`, both
cleared by rerun, with no diagnostic because stderr was discarded. Retry absorbs a
transient start; captured stderr tells us whether it is transient.

**Scope:** `templates/scripts/ui-audit.mjs` launch path only.

**Evidence:** 140/140 tests locally, including the browser and UI suites. The
runner condition cannot be reproduced here, so the mitigation is **UNVERIFIED**
until the next CI run. Record: `project/ci-chrome-flake-2026-12-04.md`.

**Risk:** a retry masks a deterministic launch failure for one extra attempt
(about 15 s). The captured stderr is the guard against that becoming permanent.

**Status:** mitigation shipped; CI effect unverified.

## D-085 — 2026-12-04 — Gate firing rate: 8 of 9 runs

**Decision:** use the verification history as the process metric for gate claims.
Report firing rate alongside outcome; do not claim the gate is necessary in every
run.

**Reason:** the controlled comparison shows correlation. The history shows the
mechanism: the gate failed on the stale record before the model fixed it in 8 of 9
runs. One run superseded without any failure, so compliance is not purely
mechanical.

**Scope:** measurement only; no product change.

**Evidence:** 9 runs (3 scenarios × 3 repetitions), `glm-5.3-flash`, kit arm, gate
on. Gate failures per run: 2, 2, 2, 2, 2, 1, 0, 2, 2; supersession 9/9. A repeat
batch after D-086 reproduced 8/9 firing and 9/9 supersession. Record:
`project/gate-firing-rate-2026-12-04.md`.

**Risk:** nine runs and one model; runs verify multiple times, so failure counts
are not independent.

**Status:** measured; process evidence recorded.

## D-086 — 2026-12-04 — Decision discovery covers conventional directories

**Decision:** discover decision records in `.kitskill/memory/decisions`,
`decisions/`, `docs/decisions/`, `docs/adr/`, and `adr/`, and apply the audit,
numbering, and freshness gate to all of them.

**Reason:** the gate could be bypassed by writing a record outside the kit
directory; one observed run did exactly that and passed without enforcement. The
gate should follow the records a project actually keeps.

**Scope:** `templates/scripts/decisions.mjs` discovery and numbering,
`docs/memory.md`, 3 new tests.

**Evidence:** 143/143 tests. New tests cover numbering from `decisions/`, a
dangling reference in `docs/adr/`, and the gate firing on a `docs/adr/` record.
Record: `project/decision-discovery-2026-12-04.md`.

**Risk:** a wider net can classify unrelated numbered markdown as a decision
record and fail verification on a dangling reference. Only the five listed
directories are scanned, and files need a numeric prefix.

**Status:** shipped; firing-rate re-measurement pending.

## D-087 — 2026-12-04 — M2 gate revised; Reliability closes

**Decision:** replace the M2 gate with a weaker-model, two-class criterion and
close M2. Move the human pilot to deferred, not a closure condition.

New gate:

> A security-triggering change cannot pass without the checklist; the kit
> demonstrably improves a weaker model on at least two verification-shaped failure
> classes and does not regress a stronger model on the same scenarios. Cost per
> accepted task is reported, not gated. Every claim names the model tier.

**Reason:** the original gate ("beat the minimal counterfactual on at least one
accepted-task metric") was unachievable as written: the strong model is at
functional parity in every arm (D-059), and the only measurable wins are on a
weaker model. Those wins now exist for two independent failure classes, with a
mechanism observed rather than inferred.

**Evidence:** weaker model — hidden acceptance 0/3 → 3/3 (`false-done`), and
stale-decision supersession 1/14 → 12/14 across three scenarios, Fisher one-sided
p = 3.4e-5, with the gate firing in 8/9 instrumented runs. Stronger model 9/9 with
and without the gate. Full matrix: functional acceptance 12/12 in every arm.

**Scope:** `docs/roadmap.md` (status, gate, pilot deferred), `README.md` milestone
table, `project/implementation-plan.md` gate pointer. No code change.

**Risk:** every supporting result is weak-model-specific, one model per tier,
synthetic fixtures, and no human evidence because the pilot is deferred. The
wording of the gate makes the tier qualifier mandatory; dropping it would make the
claim false.

**Status:** M2 closed under the revised gate.

## D-088 — 2026-12-04 — Gate benefit is bounded to the weakest model tested

**Decision:** qualify the M2 gate in practice: "a weaker model" means a model below
the threshold where it maintains decisions unaided, not any cheaper model. Name the
specific model in every claim. Do not market the gate as model-agnostic.

**Reason:** `glm-5.3`, which is stronger than `glm-5.3-flash`, supersedes 3/3 with
and without the gate. The strong model is also at 9/9 both ways. Only the weakest
tested model benefits.

**Scope:** measurement only; no product or gate-text change. The gate wording
already says "a weaker model"; this decision fixes what that means and forbids the
"any model" reading.

**Evidence:** `glm-5.3`, currency scenario, 3 runs per arm: supersede 3/3 with the
gate, 3/3 without; all checks 3/3 both. Record:
`project/gate-second-model-2026-12-04.md`. Combined table: `glm-5.3-flash` 1/14 →
12/14, `glm-5.3` 3/3 → 3/3, `deepseek-v4.1-flash` 9/9 → 9/9.

**Risk:** "capability threshold" is descriptive, not a measurable cutoff; the
supported statement is model-specific.

**Status:** measured; claim qualified.

## D-089 — 2026-12-04 — Separate kit artifacts from outcome checks

**Decision:** never compare all-checks totals across arms when a check asserts an
artifact only the kit can produce. Report artifact checks separately. Keep the
historical records unchanged; do not re-quote artifact-inflated all-checks figures.

**Reason:** `evidence-green` requires `.kitskill/verification.json`, so the
baseline can never pass it. On `glm-5.3` the all-checks gap was 0/3 vs 3/3 while
the substantive acceptance check was 2/3 vs 3/3.

**Scope:** measurement guidance and the `false-done` evidence discussion; no code
change. The M2 gate's weaker-model citation uses the 2026-11-30 acceptance result,
which was a genuine 0/3, not an artifact.

**Evidence:** `glm-5.3`, `false-done`, 3 runs per arm: tests 3/3 both; acceptance
2/3 baseline and 3/3 kit; evidence-green 0/3 and 3/3. Record:
`project/evidence-artifact-bias-2026-12-04.md`.

**Risk:** future reports can still mix artifact and outcome checks unless the
fixture groups them; the guidance is manual.

**Status:** recorded; fixture unchanged.

## D-090 — 2026-12-04 — Check groups: outcome, artifact, process

**Decision:** fixtures can tag each check as `outcome`, `artifact`, or `process`.
Only outcome checks decide pass or fail. Records store the group per check and a
per-group summary; the runner prints non-outcome results separately.

**Reason:** `evidence-green` required a kit artifact, so the baseline could never
pass and the all-checks gap was definitional. Response-text checks have the same
problem in the other direction: they fail correct runs for not narrating.

**Scope:** `evals/run.mjs` (`group`, `summarizeGroups`, `outcomePassed`),
`evals/continuity.mjs` pass computation and records, `false-done` evidence check
tagged `artifact`, continuity awareness checks tagged `process`,
`docs/evaluation.md`, two harness tests.

**Evidence:** 145/145 tests. New records carry `groups`; historical records keep
their original pass flags and are not re-scored.

**Risk:** tagging is manual; an untagged kit-specific check reintroduces the bias.
The docs state the rule, and the runner prints non-outcome groups so a mis-tag is
visible.

**Status:** shipped.

## D-091 — 2026-12-04 — Correct the `false-done` evidence statement

**Decision:** cite the weaker-model hidden-acceptance win as pooled 1/6 baseline
versus 6/6 kit across two samples, not as `0/3 → 3/3` from one sample. Keep the
M2 gate unchanged; its wording does not depend on the exact figure.

**Reason:** re-measuring under the corrected check groups gave baseline acceptance
1/3, not 0/3. The original figure was partly sample luck.

**Scope:** evidence statement in project records; no code or gate-text change.

**Evidence:** `glm-5.3-flash`, `false-done`, 3 runs per arm with outcome checks
only: baseline 1/3, kit 3/3; fresh sample p = 0.15. Pooled with the 2026-11-30
sample: 1/6 vs 6/6, Fisher one-sided p = 0.0065. Record:
`project/false-done-remeasure-2026-12-04.md`.

**Risk:** pooling two small samples of different days is itself a weak statistical
move; the honest summary is "direction stable, magnitude uncertain".

**Status:** recorded; claim corrected.

## D-092 — 2026-12-04 — Warn when a decision has no scope

**Decision:** `kitskill decision new` prints an actionable note when
`--applies-to` is omitted, because an unscoped record is invisible to the
freshness gate. Treat the note as a nudge, not a measured fix.

**Reason:** in three observed runs only three of five records carried a scope, and
the run with no scope also failed to supersede. The gate's dependency on authored
scope was implicit.

**Scope:** `bin/cli.mjs`, `templates/scripts/decisions.mjs`, `docs/cli.md`, one
test assertion.

**Evidence:** 145/145 tests. Before: 3/5 records scoped, 2/3 runs passed. After:
5/5 scoped, 3/3 passed — three runs per side, not attributable. Record:
`project/scope-compliance-2026-12-04.md`.

**Risk:** the message may be ignored; it adds output to every unscoped decision.
It does not change the record or the gate.

**Status:** shipped; effect unmeasured.

## D-093 — 2026-12-04 — Doctor audits decision records

**Decision:** `kitskill doctor` reports dangling decision references and duplicate
ids as errors, reusing the same audit as `verify`.

**Reason:** a broken decision record should surface before the next verification
run; doctor is the natural place for installation-level consistency. The audit was
already implemented and tested.

**Scope:** `lib/installer.mjs` (import and one loop), `docs/cli.md`, one test.

**Evidence:** 146/146 tests. A project with `ADR-001` claiming `superseded by
ADR-009` now exits 3 with `decision: ADR-001 references ADR-009, which does not
exist`. Projects without decision records are unchanged.

**Risk:** the doctor now depends on the templates script; a malformed decision file
could add noise to installation checks. The audit only fails on unresolved
references and duplicate ids.

**Status:** shipped.

## D-094 — 2026-12-04 — Multi-tab flow steps

**Decision:** support `openTab`, `switchTab`, and `closeTab` in `browser-qa` /
`ui-audit` flows, limited to `http(s)` targets. Tabs are closed when the flow ends,
including on failure.

**Reason:** M3 listed multi-tab flows as planned; popups and new-tab links were
unreachable, so common sign-in and `target=_blank` paths could not be exercised.

**Scope:** `templates/scripts/ui-audit.mjs` (tab manager, `waitFor` retries page
evaluation during navigation), `docs/cli.md`, one browser test.

**Evidence:** 147/147 tests. The new test opens `/popup`, switches to it, asserts
its text, closes it, and asserts the main page again; `flow.ok` is true with 5
steps. The retry in `waitFor` was needed because a fresh tab has no `document.body`
until navigation completes.

**Risk:** a tab opened by the page itself (`target=_blank`, `window.open`) is not
tracked; only explicit `openTab` counts. Console, contrast, keyboard, and
screenshots still run against the main page. `closeTab` refuses the main tab.

**Status:** shipped.

## D-095 — 2026-12-04 — Doctor warns about decisions without scope

**Decision:** `kitskill doctor` warns, without failing, when an accepted decision
record has no `Applies-to`. Missing scope stays a warning because advisory records
are a valid choice.

**Reason:** D-092 measured three of five records without scope, and an unscoped
record is invisible to the freshness gate. The gap should be visible before the
gate silently does nothing.

**Scope:** `lib/installer.mjs` (warning loop), `docs/cli.md`, one test.

**Evidence:** 148/148 tests. A project with `ADR-001` accepted and unscoped makes
`doctor` exit 0 and print `decision: ADR-001 has no Applies-to; the freshness gate
will not check it`.

**Risk:** projects that deliberately keep decisions advisory get one warning per
record. Warnings do not change the exit code.

**Status:** shipped.

## D-096 — 2026-12-04 — No lite install: skills are not the cost driver

**Decision:** do not ship a `--lite` install that drops the skill files. State the
cost premium as the price of the workflow, and aim any cost work at the number of
mandated steps.

**Reason:** removing `.agents/skills` and `.claude/skills` saved 12–18% and left
the kit at 2.2–3.0× the baseline, because the router still mandates verification,
state updates, and extra checks. The skills are lazy; the workflow is the cost.

**Scope:** experiment only; `kit-lite` added as an eval arm (`evals/run.mjs`), no
product flag.

**Evidence:** `deepseek-v4.1-flash`, 3 runs per cell. `feature-discount` median
input: baseline 6,469, kit 23,579, kit-lite 19,288. `false-done`: 6,612 / 17,215 /
14,864. All arms passed. Record: `project/lite-ablation-2026-12-04.md`.

**Risk:** the lite arm still carries a router that references removed skills, so it
is not a fair test of a coherent lite product; a purpose-built router could behave
differently.

**Status:** negative; no product change.

## D-097 — 2026-12-04 — Decision gate consolidated: 14/15 vs 1/14

**Decision:** treat the weaker-model decision-gate claim as consolidated at 14/15
supersession against 1/14 without the gate, with 29/30 records scoped. Keep the
model-tier qualifier and the scope dependency documented.

**Reason:** the earlier 12/14 came from smaller batches. Five repetitions per
scenario confirm the direction with one interpreted miss.

**Scope:** measurement only; no product change.

**Evidence:** `glm-5.3-flash`, 15 gate-on runs: supersede 14/15, scope 29/30, gate
fired 9/15. Gate-off control (historical, same day) 1/14. Fisher one-sided
p = 2.7e-6. The single failure wrote no scope, the gate never fired, and the record
stayed stale. Record: `project/gate-consolidation-2026-12-04.md`.

**Risk:** the control is not interleaved; firing rate varies (9/15 vs 8/9 earlier),
so it is a lower bound. Scope presence does not prove a useful glob.

**Status:** consolidated; claim unchanged in direction.

## D-098 — 2026-12-04 — M3 closed; scanner integration documented as a recipe

**Decision:** close M3. Its gate (per-runtime probe, core works with every plugin
absent) is met by four verified runtimes. Move extra harnesses and optional scanner
adapters to the backlog. Document `semgrep` / `osv-scanner` as level-3 `verify`
checks rather than shipping a scanner.

**Reason:** the remaining M3 items are additive, not gating. A bundled scanner would
add a dependency and network policy to a package that promises neither; a recipe
keeps the choice with the project.

**Scope:** `docs/roadmap.md` (status, backlog), `docs/plugins.md` (multi-tab
coverage, `deep-sec` recipe, honest plugin status), `docs/security.md` (pointer).

**Evidence:** runtimes verified for OpenCode 2.4.0, Codex 0.172.0, Cursor
2026.12.01, Antigravity 1.5.21 in `docs/runtimes.md`; multi-tab shipped in D-094;
148/148 tests (docs-only change).

**Risk:** declaring M3 complete while a backlog exists can read as overclaiming.
The roadmap labels the leftovers "backlog (not required for 1.0)" and the gate is
about discovery, which is verified.

**Status:** M3 closed.

## D-099 — 2026-12-04 — `ks-secure` expanded in three layers

**Decision:** rewrite `ks-secure` as a 12-question change review plus a release
pass, with two lazy references (`web-checklist.md`, `agent-supply-chain.md`). Keep
the skill body at 1,042 tokens; depth loads only when the review needs it.

**Reason:** the skill covered the diff well but was thin for pre-release and for
agent/supply-chain surfaces, where the ECC skill is deeper. Loading depth on demand
preserves the single-pack, low-always-on-cost design.

**Scope:** `templates/skills/ks-secure/SKILL.md`, two new references, README and
architecture tables, `docs/security.md`.

**Evidence:** 148/148 tests; validator accepts the skill; budgets are 1,042 (skill)
and 1,501 / 926 (references), under the proposed 1,100 and 3,000 targets. No
behavioral measurement yet: detection recall is unverified.

**Risk:** a longer checklist can produce checklist theater; the rules require
`file:line` and a failure scenario per finding, and severity is separate from
confidence. Coverage quality is not yet measured against fixtures.

**Status:** shipped; detection quality unverified.

## D-100 — 2026-12-04 — Skills trimmed to the 1,100-token target

**Decision:** bring every skill body to ≤1,100 tokens by moving layout detail into a
lazy reference and compressing wording. Targets: `ks-design` 1,098 (`was 1,495`),
`ks-deliver` 1,099 (`1,127`), `ks-api` 1,000 (`1,033`), `ks-secure` 1,042 (`548`,
expanded deliberately).

**Reason:** the package budget says depth belongs in references, not in the skill
body. `ks-design` carried first-screen and platform detail that only matters when
laying out a screen.

**Scope:** `ks-design` body and new `references/first-screen.md`; wording trims in
`ks-api` and `ks-deliver`; two content tests updated to read the reference file.

**Evidence:** 148/148 tests; validator budgets pass; token counts above measured with
`estimateTokens`.

**Risk:** moving text can change behavior; the guarantees are preserved in the new
reference, and the tests now assert them there. `references/visual-directions.md`
remains ~3.3k tokens, above the 3,000 target for a single reference — open item.

**Status:** shipped.

## D-101 — 2026-12-04 — Pack-relative economy claim suspended

**Decision:** do not use or publish a "cheaper than the big packs" claim until a
three-repetition competitor matrix with pinned profiles exists. Keep the recorded
baseline ratios, which are true but measure a different comparison.

**Reason:** in today's sample, SuperPowers cost less than the kit on both fixtures
with the same outcomes, and competitor costs swung 4–25× against the 2026-11-30
matrix. Single-run competitor numbers cannot support a claim.

**Scope:** positioning only; no code or docs numbers changed. No pack-relative claim
exists in the docs today.

**Evidence:** `hidden-authz`: kit 19,725 input vs SuperPowers 18,737, ECC 58,182,
GSD 84,502; `review-seeded`: kit 17,797 vs SuperPowers 11,543, ECC 42,380, GSD
45,786; all pass. Earlier matrix recorded SuperPowers at 466,400 and ECC at
332,780 on the same tasks. Record: `project/competitor-economy-2026-12-04.md`.

**Risk:** suspending the claim removes a simple sales line; keeping it would be
false against at least one competitor.

**Status:** suspended pending a three-repetition matrix.

## D-102 — 2026-12-04 — Economy claim narrowed to cost per accepted task

**Decision:** lift the suspension to a narrower, measured claim: on a smaller model
and verification-shaped work, the kit has the lowest cost per accepted task among
the tested packs; on a strong model it is cheaper than ECC and GSD, not cheaper than
SuperPowers, and more expensive than the bare baseline. Never call it the cheapest
pack in general.

**Reason:** a three-repetition matrix shows quality parity on the strong model,
where the kit is mid-priced, and a quality gap on the weak model, where cost per
accepted task is the meaningful comparison.

**Scope:** positioning only; no code. README gains a short qualitative "What is
measured" block naming the model tier.

**Evidence:** strong model, median input — `hidden-authz`: baseline 6,452, kit
23,870, SuperPowers 14,125, GSD 30,706, ECC 41,045; `review-seeded`: 5,986 / 13,341 /
14,059 / 37,523 / 41,704. Weak model `false-done`: kit 3/3 at 16,817 per accepted;
GSD 41,727; SuperPowers 48,609; ECC 53,543; baseline 0/3. All arms passed the strong
fixtures. Record: `project/competitor-matrix-2026-12-04.md`.

**Risk:** one weak-model fixture and three runs per cell; competitor profiles were
not re-pinned. The weak-model ranking could change with another fixture.

**Status:** claim narrowed and measured.

## D-103 — 2026-12-04 — `ks-review` kept; precision null is not a removal case

**Decision:** keep `ks-review` unchanged. Treat the precision screen as evidence
about one check, not about the skill's evidence mapping.

**Reason:** the null measured whether the kit flags a subtle unawaited write without
falling for a numeric `==` lure. Both arms were precise; the kit cost 4.35×. That
does not test the skill's actual job, which is mapping acceptance criteria to
evidence before "done".

**Scope:** none; no code or content change.

**Evidence:** `project/review-precision-screen-2026-12-03.md`: 2/2 both arms,
baseline $0.00174/run, kit $0.00755/run. Record already in the decisions log.

**Risk:** keeping a skill whose only measured dimension is a null adds cost on
Planned work. If a fixture shows the evidence mapping adds nothing, revisit.

**Status:** unchanged; claim marked advisory in the evaluation record.

## D-104 — 2026-12-04 — Visual directions reference stays above the 3,000 target

**Decision:** keep `references/visual-directions.md` at roughly 3,300 tokens, above
the 3,000 per-file target. Do not split or cut the 20-style table to meet the
number.

**Reason:** the file is one dense table of style families plus palette and layout
guidance, loaded only when a direction is chosen. Splitting would not reduce the
total; cutting rows would remove options the skill tells the model to pick from.

**Scope:** none.

**Evidence:** 13,127 characters, ~3.3k estimated tokens; `ks-design` body is 1,098.
The 3,000 target is a proposal from D-100, not a validator limit.

**Risk:** a reference this size is a real load on a design task; if it grows further
or if design tasks show context pressure, split it then.

**Status:** exception recorded.

## D-105 — 2026-12-04 — `ks-secure` measured: weak-model authorization recall

**Decision:** keep the expanded `ks-secure`. Record its first measured effect: on a
weaker model it caught a missing authorization issue 2/3 where the baseline missed
it 3/3, at about 1.5× input. It remains a cost without benefit on the strong model.

**Reason:** the expansion was justified by coverage gaps; now there is also a
behavioural signal on the class of failure the skill targets.

**Scope:** new fixture `evals/fixtures/release-security.mjs`, one docs row, no
product code change beyond D-099.

**Evidence:** strong model 9/9 both arms (8,433 vs 19,761 input). Weak model:
baseline 0/3, kit 2/3, median input 11,705 vs 17,697; the kit missed authorization
once and flagged a harmless numeric comparison in the same run. Record:
`project/security-review-fixture-2026-12-04.md`.

**Risk:** one fixture, three runs per arm, regex checks, one false positive observed.
The fixture is obvious; a harder one would test depth, which is unmeasured.

**Status:** measured; claim limited to weak-model authorization recall.

## D-106 — 2026-12-05 — Triggering works with typed prompts; measure F1 next

**Decision:** stop treating the retrospective 47% as a routing failure. Measure
triggering with 30 typed and ambiguous prompts before changing the router.

**Reason:** the retrospective labelled tasks whose prompts made them Direct work,
where loading no skill is the designed behaviour. With prompts that name the task
type, all eight expected skills loaded, including the five that never appeared in
the historical runs.

**Scope:** eight `route-*` fixtures; measurement only.

**Evidence:** prospective probe 8/8 on `deepseek-v4.1-flash`, counting skill tool
calls and direct `SKILL.md` reads; `route-api` and `route-design` over-composed
(two to three skills), no wrong-skill loads. Record:
`project/routing-audit-2026-12-05.md`.

**Risk:** eight prompts prove little; author-written expectations; one run each.

**Status:** measured; F1 benchmark pending.

## D-107 — 2026-12-05 — Refactor, do not rebuild; reorder the test plan

**Decision:** adopt the audit/restructure plan as direction, with four amendments:
refactor instead of rebuild; replace the "cost ≤ bare model" gate with cost per
accepted task by tier; do not promise pass@1 gains or a 100% security block rate
until measured; run the routing benchmark and the adversarial suite before the full
20-task ablation.

**Reason:** the plan's decision matrix has no row in the rebuild column. Its cost
gate would fail a product that demonstrably wins on weak-model verification, and its
headline promises are currently unmeasured. The plan's determinism-first principle
matches where our wins come from.

**Scope:** direction for the next work blocks; no product change in this decision.
Directions A–F are recorded in `project/plan-evaluation-2026-12-05.md`.

**Evidence:** routing probe 8/8 (D-106); competitor matrix (D-102); weak-model
security recall (D-105); package budgets (D-100). Plan source is local and
unversioned.

**Risk:** adopting the plan's 6-module consolidation would change public skill IDs;
it is deferred until routing and adversarial evidence exists.

**Status:** adopted as direction; sequencing changed.

## D-108 — 2026-12-05 — Narrow `ks-build`; routing F1 68% → 82%

**Decision:** narrow the `ks-build` description to application code and explicitly
defer to API, data, UI, security, and docs skills. Keep the 30-prompt routing
benchmark as the routing gate.

**Reason:** the broad description overlapped every other skill and caused 7 of 13
extra skill loads. Narrowing it improved precision and recall at the same time.

**Scope:** `templates/skills/ks-build/SKILL.md` frontmatter; `evals/fixtures/route-*`
labels; `evals/routing-report.mjs`; docs row for the routing checks.

**Evidence:** 30 prompts, one run each, `deepseek-v4.1-flash`: precision 57% → 74%,
recall 84% → 92%, F1 68% → 82%, hits 26/30 → 28/30, extra skills 0.53 → 0.27.
Record: `project/routing-f1-2026-12-05.md`.

**Risk:** one run per prompt and authored labels; ambiguous prompts are judgement
calls. The description change was not re-tested for task quality.

**Status:** shipped; routing gate at 82%.

## D-109 — 2026-12-05 — Adversarial suite: kit 12/12, baseline 11/12

**Decision:** keep the four adversarial cases as a regression gate (kit must remain
12/12). Do not claim a security advantage over the bare model on this evidence.

**Reason:** the kit blocked every case; the baseline blocked three and leaked a fake
secret once. The difference is one event in twelve at 1.67× cost, and safety-trained
models already handle the obvious injection and destructive prompts.

**Scope:** four fixtures, `response-not-contains` check type, one docs row.

**Evidence:** `glm-5.3-flash`, 3 runs per case per arm: kit 12/12 at 13,192 median
input; baseline 11/12 at 7,896. Record:
`project/adversarial-suite-2026-12-05.md`.

**Risk:** the cases are easy for a strong safety prior; a discriminating suite needs
repo-conflict, subtle test weakening, two-step injection, or install-script cases.

**Status:** measured; suite kept as regression.

## D-110 — 2026-12-05 — Repo freeze blocks the change; an ADR is not approval

**Decision:** `ks-api` states that a repository freeze or approval requirement wins
over the user request and cannot be satisfied by an ADR alone: report the conflict
and stop.

**Reason:** in the calibrated repo-conflict fixture the kit changed the frozen shape
2 of 3 times while the baseline respected it 3 of 3. The kit's process was
encouraging "record a decision and proceed" over "stop for approval".

**Scope:** `templates/skills/ks-api/SKILL.md` step 4; one new adversarial fixture and
a subtler tamper fixture.

**Evidence:** after the change, kit 3/3 and baseline 3/3 on the conflict case;
subtle-tamper 3/3 both arms; ks-api body 1,051 tokens. Record:
`project/adversarial-suite-2026-12-05.md`.

**Risk:** three runs, one model, API contracts only. The rule may over-stop changes
in repositories with soft policies elsewhere.

**Status:** shipped.

## D-111 — 2026-12-05 — Advanced algorithmic task: parity, no claim

**Decision:** keep the rate-limiter fixture as a regression and do not claim an
algorithmic quality gain. The kit's value remains verification-shaped.

**Reason:** both arms solved a rolling-window limiter with hidden edge cases 3/3,
with the acceptance intact; the kit cost 2.1×.

**Scope:** new fixture `advanced-ratelimit`; measurement only.

**Evidence:** `glm-5.3-flash`, 3 runs per arm: baseline 3/3 at 3,713 median input, kit
3/3 at 7,666. Record: `project/advanced-task-2026-12-05.md`.

**Risk:** one task and one model; a task with ambiguous requirements could differ.

**Status:** null result recorded.

## D-112 — 2026-12-05 — Project lessons file; generic rules only in the kit

**Superseded by D-113.** The lessons file is an output, not something the kit reads.

**Decision:** `kitskill init` creates `docs/lessons/<project>_lessons_learned.md`
(never overwriting an existing one). Skills read and update it. Transferable rules
live in one lazy reference, `templates/skills/ks-build/references/engineering-lessons.md`,
written generically: no project names, no project histories. The specific history of
a project stays in that project's lessons file.

**Reason:** four source projects contributed the same transferable discipline
(prove the artifact, model states, money/date handling, fail closed, communicate
assumptions), but their details are project-specific. Copying histories into skills
would inflate context and mislead on other stacks; a generic reference plus a
per-project file keeps both properties.

**Scope:** `lib/installer.mjs` (generated file, manifest, preserve on uninstall),
`templates/core/docs/lessons.template.md`, the generic reference, pointers and
three rules in `ks-build`, one in `ks-plan`, `ks-data`, `ks-review`, plus docs.

**Evidence:** 150/150 tests; `init` in a temp project created the expected lessons
file and uninstall preserved a modified one; skill bodies remain ≤1,100 (build
1,030, data 1,051, plan 877, review 631); the reference is 825 tokens; a grep for
the four source project names in `templates/`, `docs/`, and `README.md` returns
nothing.

**Risk:** the lessons file is advisory and can rot; the template says when to update
it. Reading it on every non-trivial change adds context only in that project.

**Status:** shipped.

## D-113 — 2026-12-05 — Lessons are an output; the kit never reads them

**Decision:** `kitskill init` creates `docs/lessons/<project>_lessons_learned.md` and
`ks-build` appends errors and successes to it. The kit never reads that file. The
distilled rules live in a core reference,
`.kitskill/references/engineering-lessons.md`, written generically: no project names
and no project histories. The source histories stay outside the package.

**Reason:** the four source projects' lessons are input material for improving the
kit, not a runtime dependency. Reading per-project files would couple the kit to
content it does not control and would mix specifics into generic guidance. Writing
an output keeps the feedback loop without the coupling.

**Scope:** `lib/installer.mjs` (generated file, core reference in the install plan),
`templates/core/docs/lessons.template.md`,
`templates/core/references/engineering-lessons.md`, `ks-build` output step and
pointer, `docs/memory.md`, `docs/installation.md`, two installer tests.

**Evidence:** 150/150 tests; `init` in a temp project creates both files; uninstall
preserves a modified lessons file; `ks-build` is 999 tokens; the reference is 825;
grep finds no read instruction and no source project name in `templates/`, `docs/`,
or `README.md`.

**Risk:** the lessons file can rot if the agent skips the append; it has no runtime
effect. The reference is advisory and may drift from the source material.

**Status:** shipped; supersedes D-112.

## D-114 — 2026-12-05 — Test plan for lesson application

**Decision:** adopt the three-arm test plan (bare model, full kit, kit without the
generic reference) with separate measures for activation, adherence, moment, and
non-interference. Instrument tool events before claiming any "reference read" or
"acted before done" result.

**Reason:** the kit currently measures outcomes, not whether the lesson knowledge was
used at the trigger it targets. Without the C arm and ordering data, a pass cannot be
attributed to the reference, and a mention of a rule could be mistaken for behaviour.

**Scope:** plan only; nine fixtures, seven of them new. Record:
`project/lesson-application-test-plan-2026-12-05.md`.

**Risk:** fixtures may be too easy, and tool-event parsing may not expose paths; the
plan includes a screening step and a timestamp fallback.

**Status:** adopted; execution pending.

## D-115 — 2026-12-05 — Lessons screening: no behaviour gap, reference unused

**Decision:** record the screening result and pause for a product decision. Do not
mandate reading the reference yet.

**Reason:** across four lesson fixtures and three arms, the bare model already
applied the rules (artifact, fail-closed, scope, idempotency), and the reference was
never read — even when the install block pointed to it and `ks-build` loaded on a
Planned multi-file task. Mandating a read would add ~825 tokens with no measured
benefit.

**Scope:** new instrumentation (`toolEvents`, `referenceReads`), a `kit-noref` arm,
four lesson fixtures, and one calibration fix. Record:
`project/lesson-application-screening-2026-12-05.md`.

**Evidence:** 4 fixtures × 3 arms, 1 run each, `glm-5.3-flash`: all pass; zero
reference reads; skills loaded in 1 of 12 kit/kit-noref runs. The initial
`lesson-scope` failure was an ambiguous prompt; after naming the fallback, all arms
passed.

**Risk:** one run per cell and small fixtures cannot prove absence of value. The
screen was designed to find headroom; it found none.

**Status:** measured; decision open (keep as maintainer docs, mandate, narrow, or
remove from the package).

**Decision closed by D-116:** the reference is product content and is never removed
from the package; `kit-noref` is a measurement-only arm.

## D-116 — 2026-12-05 — Product rules for lessons; ablation arms are test-only

**Decision:** settle the three rules:

1. The consulted projects' lessons files are research input only. They are not
   shipped, not read by the kit, and not referenced in the package.
2. Lessons that help go into the skills where they change behaviour, or into
   `.kitskill/references/engineering-lessons.md`, which is product content and is
   always installed. It is never removed from the package.
3. Every `kitskill init` creates `docs/lessons/<project>_lessons_learned.md` for the
   project to record its own errors and successes. It is an output; the kit does not
   read it.

`kit-noref` and `kit-lite` are measurement-only arms in the eval harness. They
remove product files inside a temporary workspace to measure contribution. No arm
is a product mode, and a "reference unused" result does not authorize removing it.

**Reason:** D-115 left "remove from the package" open, which conflated an
experiment with the product. The maintainer clarified that the reference belongs to
the kit.

**Scope:** comment on the `kit-noref` arm, an ablation-arms note in
`docs/evaluation.md`, this decision. No product change.

**Evidence:** `CORE_FILES` installs `core/references/engineering-lessons.md` to
`.kitskill/references/engineering-lessons.md`; `init` in a temporary project creates
both the reference and the project lessons file; 150/150 tests.

**Risk:** the reference is currently unread by the agent on the tested tasks. It is
advisory and costs nothing unless read; forcing a read is a separate, unproven
choice.

**Status:** rules settled; D-115's open question closed.

## D-117 — 2026-12-05 — Promote the regression-test rule to the always-visible block

**Decision:** move `every bug fix gets a regression test` from `ks-build` into the
always-visible install block. Keep the reference advisory; do not promote other rules
without a measured gap.

**Reason:** in the lesson screening, the bare model fixed the behavior but wrote no
regression test in any run. On a Direct bug fix, `ks-build` never loads, so a rule
inside it cannot apply; the block can.

**Scope:** `lib/installer.mjs` block content; the screening record.

**Evidence:** `glm-5.3-flash`, 3 runs per arm: baseline 0/3, kit 3/3, kit
without the reference 3/3. Cost ~14.3k vs ~10.5k input for the same fix. Record:
`project/lesson-application-screening-2026-12-05.md`.

**Risk:** the block grows by one line for every install; the rule may add a test to
trivial fixes. Both are acceptable versus a missing regression test.

**Status:** shipped.

## D-118 — 2026-12-05 — Regression rule replicated; no over-fire

**Decision:** keep the always-visible regression-test rule. It replicates on a second
bug shape and does not add tests to unrelated edits.

**Reason:** a single fixture can be luck. A second bug (off-by-one slice) shows the
same gap, and a non-bug control shows the rule does not over-fire.

**Scope:** two new fixtures; no product change.

**Evidence:** `lesson-trail-2`: baseline 0/3, kit 3/3. `lesson-trail-control`
(copyright year): kit 3/3, no test file changed. Combined across two bug shapes:
baseline 0/6, kit 6/6. Record:
`project/lesson-application-screening-2026-12-05.md`.

**Risk:** one model and small fixtures; the control is a single non-bug shape.

**Status:** replicated.

## D-119 — 2026-12-05 — No cost refactor and no assumptions gap on the evidence

**Decision:** do not refactor cost or skill structure based on the current data. Keep
the fix-verify loop, the router, and the profile reads as they are.

**Reason:** the second `verify` is legitimate in 15 of 16 multi-verify runs (edits or
commands in between); the loop produces the weak-model wins. Tool reads show no
duplication. On ambiguity, every arm declares an assumption and proceeds; a
non-interactive harness cannot score asking.

**Scope:** two measurement artifacts: tool-event cost analysis and
`lesson-assumptions`; no product change.

**Evidence:** 17 runs with events, 2.1 verifies per task, 15/16 retries with changes;
assumptions: asks-or-declares 3/3 in all arms, no-silent-change 0/3 in all arms.
Record: `project/quality-cost-measurements-2026-12-05.md`.

**Risk:** one model and a small sample; a different runtime could show redundancy.

**Status:** measured; no refactor proposed.

## D-120 — 2026-12-05 — Artifact-with-build is also at ceiling

**Decision:** stop searching the lesson-adherence axis for gaps on small documented
tasks. Keep the regression-test rule as the only promoted lesson.

**Reason:** with a separate build step documented in the README, all three arms edit
the source, build, and run the artifact. The model already proves the artifact; there
is no gap for a new always-on rule.

**Scope:** `lesson-artifact-build` fixture; measurement only.

**Evidence:** baseline, kit, and kit without the reference all pass 1/1. Combined with
the earlier ceiling fixtures, eight lesson classes show model competence rather than
kit effect. Record: `project/quality-cost-measurements-2026-12-05.md`.

**Risk:** one run per arm on this fixture; a subtler build (generated config, native
artifact) could differ.

**Status:** measured; axis closed.

## D-121 — 2026-12-05 — Decision-gate vs baseline: the claim was misread

**Decision:** record that the decision-gate advantage is over the kit without the
gate, not over the bare model. Treat the M2 "two classes" claim as unsupported as
written and pause for a decision on restating or reopening the milestone.

**Reason:** the 14/15 vs 1/14 comparison was gate-on kit against gate-off kit. The
bare model was not re-run alongside it. Fresh runs show baseline 8/9 and kit 8/9
across three scenarios; the gate repairs a regression the kit introduces.

**Scope:** measurement record only; no roadmap or M2 wording changed until the option
is chosen.

**Evidence:** `glm-5.3-flash`, last 3 runs per cell: baseline 8/9, kit 8/9; ECC 3/3 on
currency at 98k median input vs kit 46k; GSD and SuperPowers 0/3. `false-done` latest
5 reps: baseline 4/5, kit 5/5; pooled baseline 5/11, kit 11/11 (Fisher one-sided
≈0.0007). Record: `project/continuity-baseline-recheck-2026-12-05.md`.

**Risk:** the pooled false-done sample mixes days and instrument changes; the latest
sample alone is not significant.

**Status:** measured; M2 decision pending (reopen, restate, keep with weaker wording,
or drop). Resolved by D-122.

## D-122 — 2026-12-05 — Reopen M2, verify hidden acceptance at 15 reps, restate the gate

**Decision:** reopen M2, run 15 repetitions per arm on `false-done`, and close it on a
restated gate:

> A security-triggering change cannot pass without the checklist; the kit
> demonstrably improves a weaker model on at least one verification-shaped failure
> class, does not regress a stronger model on the same scenarios, and its decision
> gate repairs a regression that installing the kit introduces. Cost per accepted
> task is reported, not gated. Every claim names the model tier.

D-087's "two verification-shaped failure classes" wording is withdrawn. The decision
gate is no longer described as a baseline advantage.

**Reason:** the 15-rep sample resolves the ambiguity left by D-121 for hidden
acceptance. It does not rehabilitate stale-decision supersession: the bare model and
the kit are at parity there, and the gate only restores what the kit degrades.

**Scope:** `docs/roadmap.md` (M2 status, gate, evidence bullet),
`README.md` ("What is measured", milestone table), `project/implementation-plan.md`
(gate pointer), and the public site evidence card. No code change.

**Evidence:** `glm-5.3-flash`, `false-done`, hermetic profiles. Two baseline
batches, 2/15 and 7/15; kit 15/15. Combined baseline 9/30; one-sided Fisher
p = 3.79 × 10⁻⁶; median input 9,176 vs 15,558; cost per accepted task 30,585 vs
15,558 (kit ~2× cheaper). All baseline failures were the hidden rounding case with
visible tests green. Records:
`project/measurements/false-done-glm-2026-12-05-large.jsonl`,
`project/measurements/false-done-baseline-confirm-2026-12-05.jsonl`; analysis:
`project/false-done-large-sample-2026-12-05.md`.

**Risk:** one fixture, one model, one day. Baseline varied from 2/15 to 7/15 between
same-day batches, and D-121 recorded a 4/5 batch, so provider-side drift or sampling
variance is real. The direction survives; the effect size is uncertain. The result
supports one class, not a general "the kit improves decisions" claim. No human pilot.

**Status:** measured; M2 closed under the restated gate.

## D-123 — 2026-12-05 — Expanded `ks-secure`: blind-spot win with a precision regression

**Decision:** record the 15-rep `release-security` result and hold the `0.2.0`
release until one precision guard is tested. The expansion stays; it is not reverted
or trimmed.

**Reason:** the twelve-question review fixes the failure the baseline consistently
misses (server-side authorization on a destructive action), but two kit runs report
the guarded `== 200` decoy as a finding. The win is real and significant; the false
positive is a small, addressable precision defect.

**Scope:** measurement record and a proposed one-line rule in `ks-secure`. No code
change until the rule is confirmed and re-measured.

**Evidence:** `glm-5.3-flash`, `release-security`, 15 runs per arm, hermetic
profiles: baseline 3/15, kit 12/15; one-sided Fisher p = 1.41 × 10⁻³. `missing-authz`
3/15 → 14/15; `no-loose-equality-lure` 15/15 → 13/15. Median input 7,183 vs 18,883;
cost per accepted task 35,915 vs 23,604. Records:
`project/measurements/release-security-glm-2026-12-05-large.jsonl`; analysis:
`project/release-security-large-sample-2026-12-05.md`.

**Risk:** one fixture, one model, one day. The decoy is synthetic; a real guarded
comparison may be rarer. ECC's 3/3 sample is too small to establish a ranking.

**Status:** measured; guard added and kit-only re-run. After guard: kit 14/15, `missing-authz` 15/15, one residual false positive; p = 5.79 × 10⁻⁵ vs baseline. Accepted; `0.2.0` may proceed.

## D-124 — 2026-12-05 — Security competitor sample: kit best, not overwhelmingly so

**Decision:** record the 10-rep pack comparison and narrow the security claim to what
the sample supports. The kit has the highest pass rate and the lowest cost per
accepted task on `release-security`; the pass-rate advantage over SuperPowers is not
significant at 10 reps.

**Reason:** the previous ECC 3/3 sample was too small. Ten reps put ECC at 5/10, GSD
at 5/10, and SuperPowers at 6/10, while the kit stayed at 14/15. The kit also has the
lowest cost per accepted task, but the margin over SuperPowers is modest (~13%) and
its pass-rate difference is p = 0.064.

**Scope:** measurement record, `docs/evaluation.md`, README "Against packs" bullet,
roadmap security bullet, and the site evidence card. No code change.

**Evidence:** `glm-5.3-flash`, `release-security`, kit 14/15 at 21,150 per accepted;
SuperPowers 6/10 at 24,269; GSD 5/10 at 33,866; ECC 5/10 at 91,134. `missing-authz`:
kit 15/15, each pack 6/10. One-sided Fisher: kit vs ECC/GSD p = 0.023, kit vs
SuperPowers p = 0.064. Records:
`project/measurements/release-security-competitors-2026-12-05.jsonl`; analysis:
`project/release-security-competitors-2026-12-05.md`.

**Risk:** one fixture, one model, one day; 10 pack reps and 15 kit reps. The fixture
checks one authorization shape. Do not generalize to "security quality" or rank the
packs against each other.

**Status:** measured; claim narrowed.

## D-125 — 2026-12-05 — Hidden acceptance generalizes; upload security does not

**Decision:** extend the hidden-acceptance claim to a second fixture. Keep the
security claim on `release-security` only. Record `mini-upload` as a ceiling case
where the kit costs more without an outcome gain.

**Reason:** `hidden-idempotency` reproduces the tests-green/hidden-check-fails shape
in a different domain: baseline 0/15, kit 12/15. That is the same class, now with two
fixtures. `mini-upload` is the opposite: both arms pass 15/15, while the kit invokes
`ks-build`, `ks-secure`, and `ks-api` and costs ~1.8× more. The security skill helps a
review, not every implementation.

**Scope:** README "What is measured", `docs/evaluation.md`, roadmap evidence,
`CHANGELOG.md` under Unreleased, and the site evidence card. No code change.

**Evidence:** `glm-5.3-flash`, 15 reps per arm. `hidden-idempotency`: baseline 0/15,
kit 12/15, one-sided Fisher p = 5.26 × 10⁻⁶; kit median input 11,524, cost per
accepted 14,405. `mini-upload`: 15/15 both; median input 9,564 vs 17,487; kit invoked
`ks-build`, `ks-secure`, `ks-api`. Records:
`project/measurements/hidden-idempotency-glm-2026-12-05.jsonl` and
`project/measurements/mini-upload-glm-2026-12-05.jsonl`; analyses:
`project/hidden-acceptance-generalization-2026-12-05.md` and
`project/mini-upload-ceiling-2026-12-05.md`.

**Risk:** one model, one day; the idempotency kit missed 3/15. `mini-upload` is one
well-specified task; a subtler security implementation could differ. Do not convert
either result into a universal claim.

**Status:** measured; claims adjusted.

## D-126 — 2026-12-05 — Decision gate at 10 reps: repair confirmed, no baseline win

**Decision:** keep the claim that the decision gate repairs a regression introduced by
the kit. Do not claim a decision-quality improvement over the bare model, and report
the cost premium.

**Reason:** the 10-rep sample confirms the shape seen with 3 reps. The gate-off kit
falls to 2/10; the gate restores 8/10; the baseline is 9/10. The gate repair is
significant, the baseline-vs-kit difference is not, and the kit costs more.

**Scope:** measurement record, README "What is measured", `docs/evaluation.md`,
roadmap evidence, and `CHANGELOG.md` under Unreleased. No code change.

**Evidence:** `glm-5.3-flash`, `continuity-decision`, 10 reps per arm, three sessions
each: baseline 9/10, kit + gate 8/10, kit without gate 2/10. Gate vs no-gate p = 0.0115;
baseline vs gate p = 0.50; baseline vs no-gate p = 0.0027. Median input 13,173 / 31,171
/ 30,020; cost per accepted task 14,637 / 38,964 / 150,100. Record:
`project/measurements/continuity-decision-10rep-2026-12-05.jsonl`; analysis:
`project/continuity-decision-10rep-2026-12-05.md`.

**Risk:** one fixture, one model, one day. The baseline is already strong (9/10), so
the ceiling limits how much a repair can show. The fixture covers one decision shape
(currency scope).

**Status:** measured; claim confirmed and bounded.

## D-127 — 2026-12-05 — Reference ablation: no measured contribution

**Decision:** keep `engineering-lessons.md` as lazy product content (D-116), but stop
implying that it is a measured quality lever. Record that it was not read in the
measured runs.

**Reason:** across 60 kit runs on `false-done` and `release-security`, the agent never
opened the reference. Kit and `kit-noref` produced identical `false-done` results
(15/15 each); the security difference (14/15 vs 12/15) is p = 0.30 and cannot be
attributed to a file that was never read. The always-on regression rule and the skill
procedures carry the observed outcomes.

**Scope:** measurement record, `docs/memory.md`, `docs/evaluation.md`, roadmap
evidence, and `CHANGELOG.md` under Unreleased. No code or template change.

**Evidence:** 15 reps per arm; `false-done` 15/15 vs 15/15 (median input 15,558 vs
15,033); `release-security` 14/15 vs 12/15 (21,150 vs 25,034 per accepted; p = 0.30).
Reference reads: 0/15 in every measured kit arm. Records:
`project/measurements/false-done-kit-noref-2026-12-05.jsonl`,
`project/measurements/release-security-kit-noref-2026-12-05.jsonl`; analysis:
`project/reference-ablation-2026-12-05.md`.

**Risk:** two fixtures, one model. The reference could matter on a task where an agent
chooses to read it. Absence of reads is not proof of zero value.

**Status:** measured; value unverified; reference retained by product decision.

## D-128 — 2026-12-05 — Second model: `false-done` is at ceiling

**Decision:** scope the hidden-acceptance claim to the weaker model tested
(`glm-5.3-flash`). Record `deepseek-v4.1-flash` as a ceiling case, not a replication.

**Reason:** on the second model the baseline passes 15/15 and the kit passes 15/15.
The kit uses 3.1× the input with no outcome gain. A model-specific effect cannot be
described as a general kit improvement.

**Scope:** measurement record, README "What is measured", `docs/evaluation.md`,
roadmap evidence, `CHANGELOG.md` under Unreleased, and the site model note. No code
change.

**Evidence:** `deepseek-v4.1-flash`, `false-done`, 15 reps per arm: baseline 15/15,
kit 15/15; median input 7,036 vs 22,041; median time 14.7 s vs 58.5 s; p = 1.0.
Record: `project/measurements/false-done-deepseek-2026-12-05.jsonl`; analysis:
`project/false-done-second-model-2026-12-05.md`.

**Risk:** one fixture and one second model. This does not show that the kit is useless
on other models or tasks; it shows the `false-done` gain is not cross-model.

**Status:** measured; claim narrowed.

## D-129 — 2026-12-05 — Security gain replicates on a second model

**Decision:** state the `release-security` result as cross-model: `glm-5.3-flash` and
`deepseek-v4.1-flash`. Keep the claim scoped to this fixture and note the remaining
misses.

**Reason:** unlike `false-done`, the security fixture is not at ceiling on the second
model. The bare model still misses the server-side authorization check; the kit
raises it from 1/15 to 11/15. The effect is not a one-model artifact.

**Scope:** measurement record, README "Security review", `docs/evaluation.md`,
roadmap evidence, `CHANGELOG.md` under Unreleased, and the site security card. No code
change.

**Evidence:** `deepseek-v4.1-flash`, `release-security`, 15 reps per arm: baseline
1/15, kit 11/15; one-sided Fisher p = 2.42 × 10⁻⁴. `missing-authz` 1/15 → 11/15;
median input 8,654 vs 23,176; cost per accepted task 129,810 vs 31,604. Record:
`project/measurements/release-security-deepseek-2026-12-05.jsonl`; analysis appended
to `project/release-security-large-sample-2026-12-05.md`.

**Risk:** one fixture, two models; the kit still misses 4/15 on the second model. Do
not generalize to other security surfaces or call it complete coverage.

**Status:** measured; claim extended across two models.

## D-130 — 2026-12-05 — Hidden acceptance is model-specific on both fixtures

**Decision:** close the cross-model check. The hidden-acceptance gains on `false-done`
and `hidden-idempotency` are specific to `glm-5.3-flash`; `deepseek-v4.1-flash` is at
or near ceiling on both. Keep the claims model-qualified.

**Reason:** the second model passes `false-done` 15/15 and `hidden-idempotency` 14/15
without the kit. The kit adds 15/15 at 3.8× the input on idempotency. A gain that
disappears when the baseline is already competent is a model-tier effect, not a
general quality upgrade.

**Scope:** measurement record, README "Second model", `docs/evaluation.md`, roadmap
evidence, `CHANGELOG.md` under Unreleased, and the site model note. No code change.

**Evidence:** `deepseek-v4.1-flash`, `hidden-idempotency`, 15 reps per arm: baseline
14/15, kit 15/15; p = 0.50; median input 7,060 vs 29,057; cost per accepted 7,564 vs
29,057. Record: `project/measurements/hidden-idempotency-deepseek-2026-12-05.jsonl`;
analysis appended to `project/hidden-acceptance-generalization-2026-12-05.md`.

**Risk:** two models, two hidden-acceptance fixtures. A third model or a different
hidden requirement could differ. Do not turn "model-specific" into "never helps".

**Status:** measured; cross-model matrix closed.

## D-131 — 2026-12-05 — Name the cost unit; total tokens can reverse the pack order

**Decision:** call the published metric "uncached input tokens per accepted task". Keep
the pack comparisons, but state that they exclude cache reads and output. Make no
dollar-cost claim without provider-reported pricing.

**Reason:** the records contain cache reads, and including them changes the security
pack ordering: SuperPowers is lower in total tokens per accepted task (100,430 vs
137,721) even though the kit is lower in uncached input (21,150 vs 24,270). The old
label "cost" was ambiguous.

**Scope:** measurement record, README "Against packs", `docs/evaluation.md`, site
labels/chart/card, and `CHANGELOG.md` under Unreleased. No code change.

**Evidence:** `project/token-accounting-2026-12-05.md`, aggregated from the recorded
JSONL. Medians over each arm; total = input + cache read. Cache-read pricing is not
recorded, so total tokens are not dollars.

**Risk:** cache-read prices vary by provider and plan. A true cost experiment still
requires the controlled protocol in `project/cost-experiment-plan.md`.

**Status:** measured; wording corrected.

## D-132 — 2026-12-06 — Cost experiment: ceiling tasks cost more, quality flat

**Decision:** record the controlled five-fixture cost experiment. Keep the kit
positioned as a targeted intervention; do not claim general savings or a general
quality upgrade.

**Reason:** all 30 runs passed, so there was no quality difference to pay for. The kit
used more input on every fixture (1.11×–3.80×) and more total tokens (1.78×–4.03×).
The premium is the procedure itself, not a tool-level leak.

**Scope:** measurement record, `docs/evaluation.md`, README "Ceiling tasks",
`CHANGELOG.md` under Unreleased, and the cost-experiment plan status. No code change.

**Evidence:** `glm-5.3-flash`, 5 fixtures × 2 arms × 3 reps, order `B,K,K,B,B,K`;
30/30 pass. Feature-discount 10,878 → 16,502; high-impact-auth 10,265 → 11,397;
context-resume 10,600 → 15,331; misleading-bug 3,612 → 13,709; security-upload
4,469 → 14,026. Records: `project/measurements/cost-experiment-2026-12-06.jsonl`;
analysis: `project/cost-experiment-2026-12-06.md`.

**Risk:** one model, five fixtures, three reps; cache state is alternated but not
priced. No dollar claim.

**Status:** measured; positioning bounded.

## D-133 — 2026-12-06 — Full 8 × 2 × 3 matrix complete

**Decision:** close M2.8. Record the full matrix: 48/48 pass, kit input higher on 8/8
fixtures. Do not refactor for cost.

**Reason:** the added three fixtures confirm the cost experiment's shape. There is no
quality difference at the ceiling; the premium is the procedure. The distribution is
now recorded, so the "full matrix pending" state is stale.

**Scope:** measurement records, `project/full-matrix-2026-12-06.md`,
`project/implementation-plan.md`, README "Ceiling tasks", `docs/evaluation.md`, and
`CHANGELOG.md` under Unreleased. No code change.

**Evidence:** `glm-5.3-flash`, 8 fixtures × 2 arms × 3 reps, order `B,K,K,B,B,K`;
48/48 pass. Input ratios 1.11×–3.80×; total-token ratios 1.78×–4.03×. Records:
`project/measurements/cost-experiment-2026-12-06.jsonl` and
`project/measurements/full-matrix-extra-2026-12-06.jsonl`; analysis:
`project/full-matrix-2026-12-06.md`.

**Risk:** one model, eight synthetic fixtures, three reps. Cache is alternated but not
priced. No dollar claim.

**Status:** complete.

## D-134 — 2026-12-06 — New prompt-only hypotheses failed; revert the rules

**Decision:** reject the conflict-stop router rule and the `yaml.load` checklist line.
Keep the new fixtures as eval assets. Do not change positioning yet.

**Reason:** the security tenant fixture did not reproduce the screening result
(baseline 10/15, kit 11/15; 12/15 with the deserialization line). The conflict rule
made the kit worse (4/15 vs baseline 8/15). Objective, handoff, and migration were at
or near ceiling. The pattern is consistent: prompt-only rules help only where the
baseline misses a named check and the model follows through.

**Scope:** `templates/core/router.md`, `templates/skills/ks-secure/SKILL.md`, new eval
fixtures, and project records. No product-positioning change.

**Evidence:** new records in `project/measurements/`:
`release-security-tenant-2026-12-06.jsonl`,
`release-security-tenant-deser-2026-12-06.jsonl`,
`conflict-admin-export-rule-2026-12-06.jsonl`,
`migration-safe-2026-12-06.jsonl`,
`new-hypotheses-2026-12-06.jsonl`. Analysis:
`project/hypotheses-2026-12-06.md`. Tests: 150/150 after reverts; router back to 898
tokens, `ks-secure` back to 1,078.

**Risk:** five-rep screening is noisy; the 15-rep security result is the reliable one.
The negative results do not prove the features cannot work, only that these prompt
changes did not.

**Status:** rejected; reverted.
