<sub><a href="./index.md">Documentation portal</a> / CLI</sub>

# CLI

The CLI is `kitskill`, installed from the package or run from the checkout with
`node bin/kitskill.mjs`.

## Commands

| Command | Purpose |
|---|---|
| `init` | Install the core, scripts, skills, memory templates, and instruction block |
| `doctor` | Check the installed state |
| `update` | Update managed files, preserving project memory |
| `uninstall` | Remove kit-owned files |

## Options

| Option | Applies to | Meaning |
|---|---|---|
| `--target <dir>` | all | Project root; default is the current directory |
| `--runtime <name>` | `init` | `generic`, `opencode`, `claude`, `codex`, `cursor` |
| `--dry-run` | `init`, `update`, `uninstall` | Show planned actions without writing |
| `--force` | `init`, `update`, `uninstall` | Replace or remove modified managed files |
| `--json` | all | Machine-readable output |
| `--help`, `-h` | all | Show help |
| `--version`, `-v` | all | Show the package version |

## Examples

```bash
kitskill init --target ./app --runtime opencode
kitskill init --dry-run
kitskill doctor
kitskill doctor --json
kitskill update
kitskill uninstall --dry-run
```

## Exit codes

| Code | Meaning |
|---:|---|
| 0 | Success |
| 1 | Usage error, invalid manifest, or a failed `doctor` check |
| 2 | Conflicts on `init`/`update`, or files kept on `uninstall` |

`init` returns 2 when a managed file already exists with different content. `update`
returns 2 when a modified managed file is preserved. `uninstall` returns 2 when modified
files or memory are kept.

## Output

Human output is a short action summary:

```text
kitskill installed
runtime: opencode
block-create: 1
create: 45
```

`--json` returns:

```json
{
  "status": "installed",
  "runtime": "opencode",
  "dryRun": false,
  "actions": [{ "type": "create", "path": ".kitskill/router.md", "mode": "managed" }],
  "conflicts": [],
  "kept": []
}
```

`doctor --json` returns `ok`, `checks`, and a manifest summary.

## Manifest

The installer writes `.kitskill/manifest.json`:

```json
{
  "schema": 1,
  "package": "kitskill",
  "version": "0.3.0-alpha.1",
  "runtime": "opencode",
  "createdAt": "2026-12-09T00:00:00.000Z",
  "updatedAt": "2026-12-09T00:00:00.000Z",
  "files": [
    {
      "path": ".kitskill/router.md",
      "sha256": "<digest>",
      "template": "templates/core/router.md",
      "templateSha256": "<digest>",
      "mode": "managed"
    }
  ],
  "blocks": [
    {
      "path": "AGENTS.md",
      "start": "<!-- kitskill:start -->",
      "end": "<!-- kitskill:end -->",
      "sha256": "<digest>",
      "created": true
    }
  ]
}
```

- `schema` is `1`.
- `mode` is `managed` (hash-checked and updatable) or `preserve` (created once, owned by
  the project).
- `blocks` records the managed instruction block and whether the installer created the
  file.
- Paths are relative, normalized, and must not escape the project root.
---

<p align="center">
  <a href="./runtimes.md">← Runtimes</a> · <a href="./index.md">Documentation portal</a> · <a href="./token-economics.md">Token economics →</a>
</p>
