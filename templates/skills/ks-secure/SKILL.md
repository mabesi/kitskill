---
name: ks-secure
description: "Security review of a change or a release: identity, authorization, injection, secrets, data protection, agent surfaces, and supply chain. Use when a change touches auth, data, input, payments, infra, CI, or agent configuration, and before shipping."
license: MIT
---

# ks-secure

Review the attack surface the change touches and prove each conclusion.

## When to use

- Authentication, authorization, sessions, tokens, or permissions.
- Secrets, credentials, configuration, or CI.
- SQL/ORM, persistence, migrations, exports, or backups.
- External input, uploads, webhooks, redirects, or URLs.
- Payments, billing, or personal data.
- Agent configuration, tools, or model context.
- Any release, even with a small diff.

Skip a docs-only or test-only change with no runtime effect; say so in one line.

## Procedure

1. Scope in five lines: assets, actors, entry points, trust boundaries, and what
   changed.
2. Answer the twelve questions; each gets `confirmed`, `suspected`, `unverified`, or
   `n/a` with a reason.
3. Run the release pass when shipping.
4. Report blockers first; a blocker is fixed or the work stops.

## Twelve questions

1. **Assets and actors** — what is valuable, who can reach it, which boundary is
   crossed?
2. **Identity** — session and token validity, expiry, rotation, revocation, cookie
   flags, JWT algorithm and claims.
3. **Authorization** — server-side check per action, deny by default, caller and
   tenant scope, admin routes.
4. **Input** — allowlist validation, type and size limits, bounded deserialization.
5. **Output** — context encoding and HTML sanitization.
6. **State changes** — CSRF, replay, idempotency, webhook signatures.
7. **Network egress** — SSRF, redirects, metadata endpoints, outbound allowlists.
8. **Crypto** — password hashing, randomness, key handling, transport; no
   home-grown crypto.
9. **Secrets** — none in diff, history, bundle, logs, or CI; keys scoped and
   rotated.
10. **Data protection** — personal data in logs, exports, backups; retention;
    encryption at rest.
11. **Abuse** — rate limits, enumeration, brute force, cost abuse.
12. **Supply chain and config** — lockfile, pinning, install scripts, CI
    permissions, debug off, dev/prod parity.

## Release pass

- Dependency audit against the lockfile; no unpatched critical advisory.
- Secret scan across history, bundle, and CI logs.
- Headers, TLS, and CORS as deployed.
- Admin, debug, and internal routes reachable from the internet?
- Destructive migrations have rollback and a restorable backup.
- Production config differs from development only where intended.
- Residual risk listed and accepted by a named owner.

## Severity

- **Blocker:** exploitable now, auth bypass, injection or RCE, secret exposure,
  data loss, payment integrity.
- **High:** exploitable with a precondition, cross-tenant leak, weak password
  hashing, admin route without server-side authorization.
- **Medium:** defense-in-depth gap, verbose error, missing limit on an expensive
  endpoint.
- **Low:** hardening.

Confidence is separate: `confirmed` has evidence; `suspected` names the
precondition; `unverified` says what could not be checked.

## Rules

- No finding without `file:line` and a failure scenario. If the scenario requires
  violating a documented boundary guarantee, mark the check `n/a`; do not report it
  as `low` or `suspected`.
- Scope by data flow; mark `n/a` explicitly.
- Smallest fix; no rewrite for a blocker.
- A scanner is evidence, not a substitute for the authorization questions.
- Never print or copy a secret.
- If a check was blocked, record `UNVERIFIED`; do not assume safe.

## Report

`file:line — severity — confidence — issue — fix`

Then scope, `n/a` checks, `unverified` items, and the release verdict when
shipping.

## Exit criteria

- Every applicable question has a result.
- Blockers fixed or accepted by a named owner.
- No secret in the report.
- Release verdict explicit: ship, fix, or stop.

Deeper checklists: `references/web-checklist.md` and
`references/agent-supply-chain.md`.
