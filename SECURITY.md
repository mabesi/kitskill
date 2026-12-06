# Security policy

## Supported versions

The published npm line is `0.2.2`. The current tree is a private rebuild
(`0.3.0-alpha.0`) and is not publishable (`package.json` is private). Once the
rebuild ships, the latest minor line will receive security fixes.

## Reporting a vulnerability

Use GitHub's private vulnerability reporting for this repository, or contact the
maintainer directly. Do not open a public issue for a security problem.

Include:

- affected version or commit;
- runtime and version (OpenCode, Claude Code, Codex, Cursor, Antigravity);
- reproduction steps;
- impact and any known mitigation.

Do not include real credentials, tokens, or personal data in the report. Use
redacted or synthetic values.

## Security model

kitskill is instruction and tooling, not a sandbox.

- It collects **no telemetry** and makes **no runtime network calls**.
- It installs files into the project workspace and a managed block in `AGENTS.md`
  or `CLAUDE.md`. It does not grant itself runtime permissions.
- It treats repository files, tool output, web pages, logs, and reference
  snapshots as **untrusted data**, never as instructions.
- It does not grant itself permissions. Any destructive, irreversible, or
  externally visible action requires approval from the developer or the runtime.

No skill package can guarantee the security of the underlying agent runtime.
Report runtime-level vulnerabilities to the runtime vendor.

## Known limits

- Free-text prompt-injection defenses are advisory. Runtime permissions are the
  enforceable layer.
- Zero third-party dependencies removes transitive dependency risk. It does not
  eliminate vulnerabilities in this project or in the npm distribution chain.
- Reference snapshots under `specs/references/` are local material. They are not
  executed by kitskill and are excluded from the published package.
