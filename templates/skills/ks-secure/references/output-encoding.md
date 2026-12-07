# Output encoding and XSS

Load this when the change renders user, stored, or model-generated data into HTML,
attributes, URLs, JavaScript, CSS, or a rich-text field.

## Contexts

- HTML text: escape `& < > " '`.
- Attribute: quote the attribute and escape the same set. Unquoted attributes are a
  finding.
- URL: validate the scheme and host; encode path and query components. A
  `javascript:` or `data:` URL in an `href` is a finding.
- JavaScript: serialize with `JSON.stringify`, not string concatenation.
- CSS: do not interpolate untrusted values.
- Rich text: use a maintained sanitizer with an allowlist, not a blacklist.

## Sinks

- `innerHTML`, `outerHTML`, `document.write`, `insertAdjacentHTML`, and
  `dangerouslySetInnerHTML` are sinks. They are safe only when the value is trusted
  or encoded for HTML.
- A template literal that returns HTML with request, comment, profile, or model data
  is a sink.
- A helper named `sanitize` is not proof. Check whether it encodes, allowlists, or
  just strips a few tags/events.
- Blacklists such as `replace(/<script>/gi, '')` miss `<img onerror>`, `<svg
  onload>`, attribute breakouts, and case/encoding tricks.

## Browser defenses

- CSP restricts script sources; `unsafe-inline` and `unsafe-eval` need justification.
- `X-Content-Type-Options: nosniff`, a frame policy, and a referrer policy limit
  secondary impact.
- Cookies with `HttpOnly` reduce token theft but do not fix XSS.

## Review

- Trace each sink back to its source. A sink with only constants is not a finding.
- Test the context: `<`, `"`, `'`, `javascript:`, and a broken tag.
- Mark `UNVERIFIED` when the sink is in a shared component and the caller's data is
  not visible.
