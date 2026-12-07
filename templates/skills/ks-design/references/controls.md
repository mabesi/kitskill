# Controls and interaction patterns

Choose the control from the data and task, not the aesthetic. The conventional
control remains correct when an expressive alternative only decorates.

## Decision matrix

| Need | First option | Expressive alternative | Deciding criterion |
|---|---|---|---|
| Exact value | Numeric field | Keypad, stepper + field, presets + free | Precision and range |
| Continuous value | Slider | Dial, preview slider, radial | Approximate vs exact |
| Small discrete range | Segmented control | Chips, numbered buttons, cards | Few options, quick comparison |
| Small quantity | Stepper | Quantity cards/icons, wheel | Frequency and range |
| One of a short list | Radio group | Cards, chips, visual picker | Value of description/image |
| One of a long list | Searchable select | Autocomplete, command palette | Volume and discovery |
| Several items | Checkbox | Multi-select chips, card grid | Independence |
| Filter catalog | Chips + facets | Drawer, bottom sheet, side panel | Space and filter count |
| Color | Swatches | Color picker | Fixed palette vs free choice |
| Whole theme | Preview cards | Visual gallery | Evaluate the whole system |
| Date | Date picker/presets | Inline calendar | Horizon and familiarity |
| Period | Range picker | Start/end + presets | Precision and duration |
| Time | Slots | Wheel, dial, timeline | Availability vs arbitrary time |
| Location | Autocomplete + map | Pin map, place cards | Known address vs exploration |
| Radius | Slider + value | Presets, map ring | Spatial intuition |
| File | File picker | Dropzone, camera, gallery | Platform and media |
| Image | Canvas + handles | Presets, crop, sliders | Control and preview |
| Satisfaction | Labeled scale | Stars, emoji, thumbs | Evaluation type |
| Progress | Bar/stepper | Ring, timeline, gauge | Linear, goal, or state |
| Compare data | Table | Comparison cards, chart | Volume and relationships |
| Primary action | Labeled button | FAB, large CTA, sticky CTA | Frequency and context |
| Secondary options | Context menu | Popover, bottom sheet, drawer | Quantity and space |
| Many actions | Sidebar/command palette | Hub, universal search | Complexity and frequency |

## By precision

- **High:** numeric/text field, keypad, explicit calendar value, slot list, Min/Max.
- **Medium:** stepper, segmented, chips, wheel, card selector.
- **Approximate/exploratory:** slider, dial, map, intensity, presets.
- **Discovery:** search, autocomplete, map, catalog, examples.

Never make someone drag a slider to an exact amount. Offer an exact field or presets.

## By option count

- 2: switch only for persistent state; segmented/radio for a choice.
- 3–5: segmented, chips, radio, cards.
- 6–10: list, card grid, select, grouped chips.
- >10: search/autocomplete, filterable list, categories, tree.
- Hundreds/thousands: search, filters, virtualization, favorites, history.

## By platform

| Context | Prefer | Careful with |
|---|---|---|
| Mobile touch | Large targets, chips, cards, sheets, native pickers | Small menus, hover, required drag |
| Desktop web | Fields, tables, menus, command palette, hover as complement | Hover-only or shortcut-only |
| Tablet | Rail, split view, adaptive panels | Enlarged phone layout |
| Professional desktop | Shortcuts, sidebar, dense grid, inspector, inline edit | Hidden actions, no keyboard |
| Wearable | Single action, voice, haptics | Long forms, deep navigation |
| TV/remote | Visible focus, large buttons, directional navigation | Pointer precision |
| Field/offline | Large controls, local save, explicit state | Network-dependent workflow |

## Non-conventional control test

Does it make the action easier, faster, or clearer? Is the value exact or approximate?
Is the current state visible? Does it work with touch, mouse, and keyboard? Is there an
accessible alternative to gesture/drag/color? Is it recognizable? Does it fit the
visual direction and density? Is the maintenance cost justified?

If the answer is "only prettier", keep the simple control.
