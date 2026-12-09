<sub><a href="./index.md">Documentation portal</a> / Plugins</sub>

# Plugins

The rebuild does **not** ship a plugin system. There is no plugin loader, no plugin
manifest, and no runtime integration contract.

## Status

| Item | Status |
|---|---|
| Plugin loader | not implemented |
| Plugin manifest | not implemented |
| Runtime hooks | not implemented |
| External integrations | none bundled |

The previous 0.2.x line had optional integrations and a policy plugin. They were
removed in the rebuild because they did not carry a measured advantage and added
surface area.

## What would qualify

A plugin would be justified only when it depends on an external tool, cannot be a
deterministic script, and has a fixture showing a gain over pure DeepSeek. It would need:

- an explicit install and removal path;
- least-privilege defaults;
- no telemetry and no hidden network calls;
- a recorded evaluation;
- documentation that states what is implemented and what is unverified.

Until then, the package stays a router, three skills, and deterministic scripts.
---

<p align="center">
  <a href="./faq.md">← FAQ</a> · <a href="./index.md">Documentation portal</a> · <a href="./index.md">Start again →</a>
</p>
