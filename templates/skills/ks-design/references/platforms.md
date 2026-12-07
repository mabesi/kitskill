# Platforms and adaptation

Mobile-first is not a shrunken desktop. Reorganize information, navigation, density,
and input for the device and context.

| Platform | Priorities | Avoid |
|---|---|---|
| Android | Familiar patterns, system gestures, safe areas, correct keyboard, permission at use, densities, meaningful haptics | Copying iOS without consistency |
| iOS | Navigation/sheet conventions, safe areas/notch, Dynamic Type, VoiceOver, back gesture, moderate haptics, contextual permission | Literal native copy that breaks behavior |
| Responsive web | Reading max-width, content-driven breakpoints, keyboard/focus, hover as complement, URL/history/deep link, labels/errors/autocomplete, loading/empty/error/offline | Hover-only; stretched layout |
| Professional desktop | Sidebar/rail/resizable panels, multiple columns, command palette, shortcuts, dense table, bulk, inline edit, drag with alternative, zoom/focus | Hidden actions; no keyboard |
| Tablet/hybrid | Two columns, collapsible rail/sidebar, list + detail, touch targets, rotation, used space without stretching | Enlarged phone layout |
| Wearable | Single task, glanceable, voice, haptics | Long forms, deep navigation |
| TV/remote | Visible focus, large buttons, directional navigation, distance reading | Pointer precision |
| Vehicle/embedded | Essential information, predictable operation, low distraction, safe/regulatory controls | Dense or complex interaction |

## Rules

- Define what moves, not only what shrinks.
- Preserve data model and state across representations.
- On mobile, prioritize touch, context, and one task at a time.
- On desktop, use width, keyboard, hover, and multiple panels.
- On tablet, combine navigation and detail when space allows.
- Set breakpoints from content needs, not generic device names.
- Test orientation, zoom, system font size, keyboard, and screen reader.
- Do not hide essential destinations in a mobile drawer.
- Every gesture needs a button/menu/keyboard alternative.
- Respect notch, Dynamic Island, system bars, and safe areas.
- Ask permission at the moment of use and explain the benefit.
