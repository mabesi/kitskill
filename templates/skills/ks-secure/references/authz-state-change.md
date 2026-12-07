# Authorization and state-change review

Load this when the change touches object access, tenant or role boundaries, state
changes, CSRF, webhooks, money, or destructive actions.

## Object authorization

- Every read, update, and delete that takes an id from the request must prove the
  caller owns that object on the server.
- Scope the query by the session subject, not by a value from the body or query.
  A tenant id from the caller is not authorization.
- Admin and internal actions need a role or permission check in addition to tenant
  scoping. A valid tenant session is not an admin session.
- Deny by default: missing claim, unknown role, failed lookup, and cross-tenant id
  all deny.
- Hidden UI routes are not a control; direct API calls must still be checked.
- Prefer an ownership predicate in the query (`id AND owner_id`) over a
  read-then-check if the read itself leaks fields.

## Mass assignment

- Do not merge `req.body` into a model. Allowlist the writable fields.
- Never let a caller set `role`, `owner`, `tenant`, `id`, `price`, `status`, or
  `verified`.
- Schema validation is not enough if the schema accepts extra keys.

## State-changing requests

- GET, HEAD, and prefetchable requests must not mutate state.
- State-changing requests need the right method, a CSRF control when the session is
  a cookie, and an ownership/authorization check.
- A CSRF token must be validated server-side; `SameSite` alone is not the control.
- Money, inventory, and quota operations need idempotency and a transaction or
  compare-and-set; a retry must not double-apply.
- Webhooks need signature verification, a freshness window, replay protection, and
  idempotent handling.
- Race conditions: check the invariant in the same transaction or atomic update,
  not in a separate read.

## Evidence

For each finding: `file:line`, actor, precondition, state change, impact, and the
smallest fix. If a control is documented at a boundary you cannot see, mark
`UNVERIFIED`; do not assume it exists.
