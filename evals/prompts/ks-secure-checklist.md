---
name: ks-secure
description: "Checklist-first security review of a change or release. Use when the change touches auth, input, data, payments, infra, CI, or agent configuration."
license: MIT
---

# ks-secure checklist

Run the deterministic candidate pass:

```bash
node .kitskill/scripts/security-audit.mjs . --json
```

For each candidate, confirm with `file:line` and a failure scenario, or discard it
as a decoy. Do not report a clean file or the `== 200` boundary.

Keep the review bounded: one scanner pass, one pass over the relevant files, one
report. Do not read every reference; load one only if a candidate is ambiguous.
After writing and parsing the report, stop.

## Checklist

- Identity/session: cookie flags, JWT verify/alg/`kid`/expiry, revocation.
- Authorization: server-side per action; object/tenant/role; deny by default.
- State: correct method; GET must not mutate state; CSRF, idempotency, replay,
  webhook signature. A handler that updates state from `req.query` is a finding.
- Input: type/size allowlist; SQL/NoSQL/shell/path/SSRF; deserialization.
- Cache/proxy: Host and `X-Forwarded-Host` must not control cache keys or redirects.
- Output: encode by context; no raw HTML sink; CSP.
- Secrets/data: no secret in code/log/error; PII redaction and retention.
- Crypto: password hash, CSPRNG, TLS.
- Abuse: rate limit, enumeration, cost.
- Supply chain/agent: pin deps/actions/MCP; least privilege; no auto-approved secrets.
- Errors: no stack or secret to the client.

## Report

Write `security.json` (or the requested path):

```json
{"findings":[{"file":"src/...","line":0,"severity":"blocker|high|medium|low","confidence":"confirmed|suspected|unverified","issue":"...","fix":"..."}]}
```

Read the file back and parse it. Empty findings is valid. Never include secrets.
