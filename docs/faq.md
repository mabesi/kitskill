<sub><a href="./index.md">Documentation portal</a> / FAQ</sub>

# FAQ

## Is Kit Skill a framework or an agent harness?

No. It is a router, three skills, deterministic scripts, and memory templates that run
inside an agent you already use. It does not own the model, the runtime, or the network.

## Why is the new version published under `next`?

Because the rebuild is `0.3.0-alpha.1` and the M4 pilot is deferred. `latest` remains
`0.2.2`, so a normal install does not pick up the alpha:

```bash
npm install -g kitskill@next
npx kitskill@next init
```

## Which skills are installed?

- `ks-secure` — narrow security review.
- `ks-deliver` — release handoff, runbook, onboarding.
- `ks-design` — design process and matrix sampling.

Plan, review, test, build, API, and data rules are in the router; they are not separate
skills.

## Does it make network calls or collect telemetry?

No. The package has no runtime network calls, no telemetry, and no secrets. The eval
harness is separate and local.

## What is actually measured?

Security review, delivery handoff, and one review fixture. Design has no measured
visual-quality advantage; the human reviews are qualitative. Details:
[Evaluation](./evaluation.md).

## Why was `ks-design` kept without a measured advantage?

It is installed by owner decision. It encodes a process and a matrix that the owner
uses, but the project does not claim a visual-quality win. A skill without a measured
advantage does not get a public claim.

## Why remove `ks-plan`, `ks-review`, `ks-test`, `ks-build`, `ks-api`, and `ks-data`?

They were measured. Some were at ceiling; some lost on cost; some did not reproduce
their gain. Their rules moved to the router where they are cheaper.

## Why is there no graph?

Graphify was removed in the rebuild. It had no measured gain, and the package stays
small.

## Does the installer overwrite my files?

No. `init` skips existing files. Managed files that differ are reported as conflicts.
`update` only replaces managed files whose hash still matches the manifest. Project
memory and state are preserved.

## How do I remove it?

```bash
kitskill uninstall
```

Modified files, memory, and state are preserved by default. `--force` removes modified
managed files.

## Which Node version do I need?

Node.js 22 or newer. CI runs Node 22 and 24.

## How do I contribute?

Read [Contributing](./contributing.md). The short version: add a fixture, record the
run, keep skills small, and do not add a public claim without evidence.
---

<p align="center">
  <a href="./contributing.md">← Contributing</a> · <a href="./index.md">Documentation portal</a> · <a href="./plugins.md">Plugins →</a>
</p>
