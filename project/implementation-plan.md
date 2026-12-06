# Implementation plan

Status: active. Companion to `project/specification.md`.
Date: 2026-11-25. **M1 complete 2026-12-01; M2 in progress.** Work-package tables
are historical; current skill names and status are in `docs/roadmap.md` and
`project/decisions.md`.

## 1. Planning synthesis — ECC practices

| Practice | Decision | Reason |
|---|---|---|
| Plan artifact + explicit approval before coding | **Adopted** | Prevents premature implementation; cheap for medium/large work |
| Risk classification and escalation | **Adopted, adapted** | Four dimensions and an escalation floor, collapsed into three user modes |
| Compressed always-on rules per stack | **Adapted** | One small router; no per-language rule packs in the core |
| Separate plan / build / review / verify phases | **Adopted** | Maps to `ak-plan` → `ak-build` → `ak-review` → `verify` script |
| Large skill catalog (328 skills) | **Rejected** | Contradicts the solo/small-team, low-context goal |
| Full agent fleet (72 agents) | **Rejected** | One read-only `explorer` is enough; more agents add coordination cost |
| Hook-heavy automation | **Deferred** | Runtime-specific and fragile; opt-in permissions first |
| Continuous-learning system | **Deferred** | Valuable later; premature before the core is measured |
| Evaluation harness | **Adopted, minimized** | Eight fixtures and five metrics, not a benchmark platform |
| Persistent project memory | **Adapted** | Three files with sections instead of a seven-file tree |
| Blueprint-style multi-PR plans | **Deferred** | Useful for large projects; not needed for M1 |
| Adversarial review gate | **Adopted, simplified** | Clean-context review with two passes for Planned and Structural work |

## 2. Critical path

`manifest` → `init` → `doctor` → discovery probe → router → skills → verification
→ evaluation.

Nothing in M2 or M3 is a prerequisite for M1.

## 3. M1 — Foundation

| Work package | Deliverable | Acceptance |
|---|---|---|
| M1.1 Manifest | `lib/manifest.mjs` | SHA-256 per file, kind `file`/`symlink`, version, tamper detection |
| M1.2 Safe FS | write/backup/restore helpers | Refuses writes outside project root; never follows symlinks on delete |
| M1.3 Adapter: OpenCode | `lib/adapters/opencode.mjs` | Writes `.agents/skills`, `.agent-kit`, instruction block; idempotent |
| M1.4 Adapter: Claude shim | symlink + copy fallback | Link recorded; uninstall removes link only |
| M1.5 CLI | `bin/cli.mjs` | `init`, `update`, `doctor`, `uninstall`, `--dry-run`, stable exit codes |
| M1.6 Core content | router + 3 memory templates | Router under hard token cap; templates valid |
| M1.7 Scripts | `shrink-output.mjs`, `review-packet.mjs` | Deterministic; tested against fixtures |
| M1.8 Doctor | layout, frontmatter, budget, duplicate IDs | Reports shadowing across documented roots |
| M1.9 Tests | unit + install/uninstall | Fresh install → uninstall is byte-identical except preserved state |

Gate: dogfood on this repository; OpenCode discovery verified (2.4.0,
2026-11-25: six IDs listed and the then-current verify skill loaded from `.agents/skills`);
router within cap; install/uninstall idempotent.

## 4. M2 — Reliability

| Work package | Deliverable | Acceptance |
|---|---|---|
| M2.1 Skills | `ak-plan`, `ak-build`, `ak-review`, `ak-secure`, `ak-api`, `ak-data`, `ak-design`, `ak-deliver` | Each has a trigger, procedure, exit criteria, under budget | Shipped |
| M2.2 Permissions | `init --apply-permissions` (opencode target) | Project-scoped, backed up, diff printed, no silent change | Shipped |
| M2.3 Verification records | `STATE.md` verification section | Criterion → command → result, `UNVERIFIED` supported |
| M2.4 Evaluation | `evals/` with 8 fixtures | All run and produce a record | Coverage 48/48 pass; kit input higher in 8/8 |
| M2.5 Router tuning | Direct fast path, memory-first, soft exploration budget, UI stop condition | Re-run shows fewer timeouts and no check regressions | Direct fixed (3/3); bounded UI 6/6; coverage 16/16 |
| M2.6 Regression guard | baseline comparison | A deliberate regression is detected | Deliberate regression: visible tests pass, acceptance fails |
| M2.7 Cost investigation | Instrument kit runs; identify the input premium; test a lite mode | Cache-aware cost recorded; no unmeasured claim | Cost experiment recorded; provider pricing pending |
| M2.8 Full matrix | 8 × 2 × 3 with a cache-aware protocol | Distribution recorded; no unmeasured claim | Complete 2026-12-06; 48/48 pass, kit input higher 8/8 |

Gate (restated 2026-12-05, D-122; supersedes D-087): a security-triggering change
cannot pass without the checklist; the kit demonstrably improves a weaker model on
at least one verification-shaped failure class, does not regress a stronger model
on the same scenarios, and its decision gate repairs a regression that installing
the kit introduces. Cost is reported, not gated. The original "beat the minimal
counterfactual on an accepted-task metric" gate is superseded; current status is in
`docs/roadmap.md`.

## 5. M3 — Differentiation

| Work package | Deliverable | Acceptance |
|---|---|---|
| M3.1 Design skill | `ak-design` + `DESIGN.md` contract | Direction rationale required for new surfaces | Shipped |
| M3.2 Browser QA | optional plugin | Rendered check when available; `UNVERIFIED` otherwise |
| M3.3 Runtimes | probes + adapters | Each claimed runtime has a dated probe |
| M3.4 Graph client | optional plugin | Hash freshness; falls back to grep |
| M3.5 Deep security | optional plugin | SAST integration without becoming a dependency |

Gate: per-runtime probe passes; core installs with every plugin absent.

## 6. Test strategy

- **Unit:** manifest, safe FS, validator, log filter, review packet.
- **Adapter fixtures:** expected tree and frontmatter per runtime.
- **Install lifecycle:** fresh install, second install, modified-file update,
  uninstall, uninstall with `--force`, `--keep-state`.
- **Content validation:** frontmatter, ID pattern, token budget, no host-specific
  canonical fields.
- **Evaluation:** eight fixtures, three runs, recorded metadata.

Tests run with `node --test`; no external dependencies. CI runs the same commands.

## 7. Risks

| Risk | Mitigation |
|---|---|
| Router too vague to change behavior | Fixture-based routing tests; explicit escalation floor |
| Skill naming collisions | `ak-` prefix; `doctor` duplicate-ID report |
| Claude Code shim breaks on Windows | Copy fallback, hash-tracked; probe on Windows |
| Installer damages user files | Dry-run, backups, hash-aware uninstall, refuse outside root |
| Ceremony on trivial tasks | Direct mode with a strict trigger; no artifact required |
| Token claims unproven | No numeric claim before recorded eval |
| Scope creep toward a framework | Non-goals in the spec; plugin boundary |
| Graph/reference drift | References are local and unversioned; graph never a source of truth |

## 8. Release plan

### Repository

- Private until the M1 gate passes.
- Public visibility is a separate, explicit approval.
- `main` is the default branch; Conventional Commits.

### npm package

- Name: `agent-kit` (revalidate immediately before publication).
- Keep `"private": true` and version `0.0.0` until the release milestone.
- Explicit `files` allowlist: `bin/`, `lib/`, `templates/`, `README.md`,
  `LICENSE`, `THIRD-PARTY-NOTICES.md`.
- Never include `specs/`, `examples/`, `graphify-out/`, `docs/`, `project/`,
  `tests/`, or `evals/`.
- Zero runtime dependencies; Node.js >= 18.
- Validate the packed tarball with `npm pack --dry-run` and a temporary install.

### CI gates

- Formatting and linting of source and templates.
- Unit and install-lifecycle tests.
- Skill frontmatter and token-budget validation.
- Adapter fixture checks.
- Tarball content assertion.
- No secrets; no network calls at runtime.

### Versioning and publication

- Semantic Versioning; `CHANGELOG.md` per release.
- Tag-driven release notes.
- Revalidate name, account access, 2FA, and trusted publishing.
- `npm publish`, public visibility, and GitHub releases each require explicit
  approval at the time.
- No performance, savings, or compatibility claim without a recorded run.

## 9. Resource decisions

- **Graph:** not built now. Targeted search is sufficient; the graph is optional at
  M1 if reference queries become frequent (`D-009`).
- **Documentation:** two planning documents instead of four (`D-010`).
- **Subagents:** used only for independent, parallel work. Exploration uses a
  soft budget; trivial tasks stay with the main agent.
- **Deterministic first:** log filtering, review packet, manifest, and validation
  are scripts, not model calls.

## 10. Local scripts and token reduction

A script helps when it replaces model reading, repeated tool calls, or a reliable
deterministic judgment. It does not help when it only reformats the same volume or
encodes a guess. Default runtime: Node with built-in modules only, zero third-party
dependencies.

Token footprint is tracked in `project/token-history.md` and
`project/measurements/`. Run `npm run tokens` for the current record and
`npm run tokens:append` after a change that affects the shipped templates.

| Task | Helps | Replaces | Risk | Verdict |
|---|---|---|---|---|
| Log/output compression | High | Repeated reading of noisy test/build/lint output | Low | Core — built |
| Review packet | High | Multiple git calls, full diff, untracked discovery | Low | Core — built |
| Risk-surface detection | High | Manual judgment about sensitive paths and secret-like lines | Medium (heuristics) | Core helper, advisory |
| Acceptance/evidence check | High | "Done" without evidence | Low (format check) | Core helper |
| Test suggestion | Medium | Guessing which tests to run | Medium (may miss) | Helper with explicit uncertainty |
| Manifest verification | High | Trust in installed files | Low | Core (installer/doctor) |
| Eval runner | High | Manual benchmark bookkeeping | Low | M2 core |
| Repo map | Medium | Initial exploration | Low | Helper or plugin |
| Symbol references | Low | `rg` already does it | Low | Skip |
| Secret scan | Medium | Manual grep | Medium (false positives) | External tool, lightweight fallback |
| Design static check | Medium | Manual checklist | Medium | Plugin |
| Context pack | Medium | Exploration reads | High (omission) | Defer |
| Session cost report | Medium | Manual accounting | Medium (runtime-dependent) | Dev tool |

Rules:

1. Output must be bounded and structured. A script that emits the same volume saves
   nothing.
2. Deterministic: no network, no model call, no hidden state.
3. Never replace verification with a guess. Mark uncertainty explicitly.
4. Stable exit codes: 0 clean, 1 findings, 2 usage error, 3 unavailable.
5. Zero third-party dependencies; Node built-in modules only.
6. Tested on Linux, macOS, and Windows before being called supported.
7. Advisory unless a gate explicitly blocks. A blocking gate must document its rule
   and its false-positive behavior.

Order: log filter (done) -> review packet (done, includes risk surfaces and
secret redaction) -> acceptance check -> test suggestion -> M2 eval runner.
