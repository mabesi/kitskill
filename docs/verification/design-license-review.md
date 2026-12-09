# Design references — license and provenance review

Date: 2026-12-09
Scope: the 23 reference files packaged under
`templates/skills/ks-design/references/` (20 Markdown, 3 JSON) and installed with
`ks-design`.

## Source

- The references are an English, condensed derivative of the project owner's
  `specs/references/app-design-options_NEW.md` (version 2.0, 2026-12-07), recorded in
  `templates/skills/ks-design/references/PROVENANCE.md`.
- `specs/` is local and is not in the npm package.
- The owner provided the source for this rebuild; the package claims no upstream
  authorship beyond the owner's document.

## Checks

| Check | Result | Evidence |
|---|---|---|
| Bundled files are text only | pass | `find … -type f` → 20 `.md`, 3 `.json` |
| No embedded images, fonts, or base64 | pass | `grep -rlE "base64\|data:image\|@font-face\|\.woff\|\.ttf\|\.png\|\.jpg"` → no match |
| No external URLs | pass | `grep -rniE "https?://"` → no match |
| No upstream tool names | pass | `grep -rniE "impeccable\|ui-ux-pro\|everything claude\|anthropic\|claude"` → no match |
| Brand names only as generic pattern words | pass | one match, “Linear” as a progress shape, not a brand reference |
| Consulted repositories are not distributed | pass | `examples/` is absent from the tree; `THIRD-PARTY-NOTICES.md` records the MIT/Apache-2.0 snapshots as local-only |
| No third-party code imported | pass | no imports or copied snippets in the references; they are prose, tables, and data |

Reference size: 404 kB, 23 files.

## Conclusion

The packaged design references are cleared for MIT distribution as owner-provided
text. No third-party license obligation attaches to the bundled files because no
third-party code, assets, fonts, images, URLs, or named tool text are included.

Residual risk: this review relies on the owner's attestation that
`app-design-options_NEW.md` is their own document. If a later comparison finds reused
wording from a consulted repository, attribute it and re-check that repository's
license before the next release.

## Reproduce

```sh
find templates/skills/ks-design/references -type f | sed 's/.*\.//' | sort | uniq -c
grep -rlE "base64|data:image|@font-face|\.woff|\.ttf|\.png|\.jpg" templates/skills/ks-design/references/
grep -rniE "https?://" templates/skills/ks-design/references/
grep -rniE "impeccable|ui-ux-pro|everything claude|anthropic|claude" templates/skills/ks-design/references/
```
