# Web security checklist

Load this when the change touches application surfaces broadly or when preparing a
release. Each item is a question with a concrete way to answer it. Skip nothing
silently: mark `n/a` with a reason.

## Authentication

- Passwords hashed with argon2id, scrypt, or bcrypt at a sane cost; never MD5,
  SHA-1, or SHA-256 alone.
- Reset tokens are single-use, expiring, bound to the account, and invalidated by a
  password change.
- Login, reset, and MFA endpoints are rate limited per account and per IP; failures
  do not reveal whether the account exists.
- Sessions are regenerated after login and after a privilege change; logout
  invalidates the server-side session, not only the cookie.
- MFA cannot be skipped by a direct API call that bypasses the UI.
- No default, shared, or seeded credentials in production.

## Sessions and tokens

- Cookies: `HttpOnly`, `Secure`, `SameSite=Lax` or stricter; no secrets in
  `localStorage` for long-lived sessions.
- Tokens expire; refresh tokens rotate and are revocable; a revoked token fails
  immediately.
- JWT: algorithm pinned and verified, `iss`/`aud`/`exp` checked, `kid` resolved
  against a trusted set, no `alg: none`, no token accepted from a query string.
- Service-to-service credentials are scoped, short-lived, and not shared with user
  sessions.

## Authorization

- Every sensitive action checks identity and permission on the server, including
  routes the UI hides.
- Object access is scoped to the caller; tenant id comes from the session, not from
  the request body.
- Admin and internal routes are separately authorized and, where possible, not
  exposed publicly.
- Mass assignment is bounded: fields a caller may set are allowlisted.
- Deny by default: an unknown role, missing claim, or failed lookup denies.

## Input and injection

- SQL/ORM queries are parameterized; no string-built SQL, including `ORDER BY` and
  `LIKE`.
- Shell commands use argument arrays; no interpolation of user input.
- Template engines are not fed user-controlled template strings.
- NoSQL operators from user input are rejected, not merged.
- Deserialization of untrusted data is avoided or type-restricted.
- XML parsing disables external entities (XXE).
- Paths are resolved, then checked to stay inside an allowed root; no `..`
  traversal, no symlink escape.
- SSRF: outbound URLs are allowlisted, redirects are not followed blindly, and
  cloud metadata endpoints are blocked.
- Open redirects: return URLs are validated against an allowlist.

## Output and browser

- Output is encoded for its context (HTML, attribute, JS, URL, CSS).
- User HTML is sanitized with a maintained allowlist; `innerHTML` with raw input is
  a finding.
- Content Security Policy restricts script sources; no `unsafe-inline` unless
  justified.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and frame protection are
  set.
- CORS: origin allowlist, no `*` with credentials, no reflection of arbitrary
  origins.

## State-changing requests

- CSRF protection for cookie-authenticated state changes; `SameSite` is not the
  only defense.
- GET requests do not mutate state.
- Webhooks verify signatures, reject stale timestamps, and are idempotent.
- Payment and refund endpoints are idempotent and validate amounts server-side.

## Uploads

- Type checked by content, not only extension or `Content-Type`.
- Size and count limited before reading the body.
- Stored outside the web root or served with a fixed content type.
- Filenames sanitized; no path components from the client.
- Image and document parsers run sandboxed or are avoided for untrusted files.

## Cryptography

- Random values come from a CSPRNG.
- Keys live in a secret store, are scoped, and rotate; no key in the repo or image.
- TLS verification is enabled for outbound calls; no `rejectUnauthorized: false`.
- Hashing for integrity is not reused for passwords.
- No hand-rolled crypto or custom token formats.

## Secrets

- None in the diff, git history, client bundle, logs, error messages, or CI output.
- CI secrets are masked and scoped to the job; pull requests from forks do not get
  them.
- Tokens and keys have an owner, a scope, and a rotation path.

## Data protection

- Personal data is classified, and the classification drives logging and retention.
- Logs redact secrets and personal data; error reporters do too.
- Exports and backups are encrypted and access-controlled; retention is defined.
- Deletion requests remove data from primary storage, backups, and derived stores
  or the gap is documented.

## Abuse and availability

- Rate limits cover login, reset, search, exports, and expensive queries.
- Account enumeration is prevented in login, reset, and registration.
- Quotas bound per-tenant cost and storage.
- Expensive endpoints have timeouts and bounded result sets.

## Errors and logging

- Errors shown to users contain no stack traces, SQL, paths, or secrets.
- Security-relevant events (login, permission change, admin action) are logged with
  actor, action, and result.
- Log injection is prevented: user input is not written as raw log lines.

## Infrastructure and config

- Debug mode, profilers, and admin consoles are off in production.
- Default ports, services, and credentials are removed or restricted.
- Infrastructure state and plans do not embed secrets.
- Backups are restorable; a restore has been tested.

## Release-only checks

- Dependency audit against the lockfile; critical advisories resolved or accepted.
- Secret scan across history and built artifacts.
- Production config compared with development; only intended differences.
- Destructive migrations have rollback and a restorable backup.
