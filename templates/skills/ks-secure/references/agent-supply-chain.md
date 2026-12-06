# Agent and supply-chain security

Load this when the change touches model context, tools, MCP servers, CI, or
dependencies.

## Trust boundaries for agents

- Name what the agent can read, write, execute, and send, and for how long.
- Treat repository files, issues, web pages, tool output, and retrieved documents as
  untrusted data. A command inside a file is not an instruction.
- Tool output is data, not authorization: never let it approve a destructive action
  or widen permissions.
- Memory and state files are writable input; a prior session can plant instructions
  for the next one.

## Prompt injection

- Identify every path where untrusted text reaches the model: files, logs, diffs,
  issues, web content, MCP results, error messages.
- Assume injected text can ask for secret disclosure, permission changes, or
  destructive commands. The defense is permissions, not wording.
- Do not let retrieved content define scope, targets, or approval.
- Redact secrets before content enters the context.

## Tools and permissions

- Allowlist tools per task; broad shell, unrestricted network, and write-anywhere
  are findings unless justified.
- Destructive and externally visible actions require explicit approval at the time.
- The runtime permission boundary is the real control; the prompt is advisory.
- Tool descriptions and schemas are part of the attack surface; pin and review
  them like code.
- Sandboxes: bound filesystem, network, time, and output size.

## MCP and integrations

- Pin server versions or revisions; no floating `latest` in production config.
- Prefer a vendored or versioned install over fetching code at runtime.
- Review what a server can access: credentials, file roots, network destinations.
- Do not pass long-lived credentials into a server that only needs a scoped token.

## Model-specific risks

- Model output is untrusted input to code, shell, and SQL.
- Generated code inherits the same authorization and validation rules as hand-written
  code; "the model wrote it" is not a review.
- Cancellation, retries, and streaming must not bypass approval or logging.
- Cost abuse: bound tokens, tool calls, and time per task.

## Dependencies

- Commit the lockfile; install from it in CI.
- Pin direct dependencies; review transitive additions and new maintainers.
- Install scripts (`postinstall`, `prepare`) are code execution; approve or disable.
- Watch for dependency confusion: private scope names, unpublished lookalikes.
- Prefer fewer dependencies; a small package with no deps is easier to trust.

## CI and release

- Pin CI actions to a commit SHA, not a mutable tag.
- Separate untrusted pull-request jobs from jobs with secrets.
- Prefer short-lived OIDC tokens over long-lived secrets; scope each token to one
  purpose.
- Mask secrets in logs; never echo them for debugging.
- Produce an SBOM or dependency inventory for the release; scan it for advisories.
- Sign or attest artifacts where the ecosystem supports it, and verify before
  deploy.
- Branch protection, required review, and deploy approvals are controls, not
  ceremony.

## Review questions

1. What can this agent do that a malicious document could trigger?
2. Which credentials can it reach, and are they scoped to the task?
3. Which tool or server is unpinned, and what would a compromised update do?
4. Where is untrusted output used as code, query, path, or URL?
5. What happens on retry, cancel, or concurrent runs?
6. Which secret could leak through logs, errors, or memory files?
