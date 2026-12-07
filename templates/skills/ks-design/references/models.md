# Complete category models

Starting recipes, not rigid templates. The home answers the dominant intent; layout
may vary by screen while the data model and state stay consistent.

| Model | Home | Navigation | Signature controls / layout | Avoid |
|---|---|---|---|---|
| Corporate portal / services | Header, summary, quick actions, services, notices, support | Home, Services, Benefits, Support, Profile | Service hub, cards, status tracker, stepped form | Banner carousel above essential tasks |
| E-commerce | Search, delivery, categories, campaign, offers, reorder, cart | Home, Categories, Favorites, Cart, Account | Grid/list, drawer filters, visual variants, sticky CTA | Hidden price, hard-to-clear filters, ambiguous variants |
| Banking / wallet | Account, balance, actions, cards, activity | Home, Financial, Cards, Activity, Profile | Keypad, exact money field, review/auth, receipt | Slider for exact money; color-only state |
| Single-purpose tool | Tool ready | Minimal | Single screen, keypad/dial/slider/presets, result + unit | Landing, promo cards, delaying animation |
| Creative editor | Recent, new, templates, import | Workspace | Toolbar, canvas, layers/timeline, inspector, undo/redo | Hidden frequent control; drag without alternative |
| Personal productivity | Today, progress, next task, inbox, add | Today, Lists, Calendar, Stats, Profile | Quick add, chips, date chips, reorder buttons, ring | Dashboard competing with the next task |
| Business management | Role KPIs, pending, alerts, modules | Sidebar, breadcrumb, tabs, command palette | Table, saved filters, inline edit, kanban, bulk, audit | Cards where a table compares better |
| Local marketplace / classifieds | Search/categories, map or local feed, filters, publish | Explore, Saved, Messages, Publish, Profile | Radius chips, map, visual filters, multi-upload, listing wizard | Map without list; location without benefit |
| Health / fitness | Metric, goal, start, history, reminder | Today, Activity, Progress, Plans, Profile | Ring, timer, intensity with value, charts | Clinical look on promotional data; estimate as measurement |
| Booking / scheduling | Next booking or CTA | Tabs + wizard | Service → person/place → date → slot → details → review | Long form before time selection; hidden price |
| Event / festival | Hero/poster, date/place, ticket, program | Home, Agenda, Speakers, Map, Ticket | Timeline, favorites, stage filters, QR check-in | Wrong tone; practical info hidden |
| Personal profile / portfolio | Portrait/cover, name, value, projects, contact | One-page anchors or sections | Hero, project grid, case cards, booking CTA | Giant hero hiding identity/contact |
| Social network / community | Feed, create, activity, recommendations | Feed, Explore, Create, Notifications, Profile | Composer, reactions, poll, tags, fullscreen media | Icon-only non-obvious actions |
| Education | Continue course, next lesson, review, progress | Learn, Courses, Schedule, Activity, Profile | Track, player, quiz, flashcard, confidence, timeline | Gamification that distracts; score-only feedback |
| Streaming | Continue, hero, rows, categories, library | Home, Search, Library, Profile | Hero + rows, player, scrubber, queue | Text-free covers; uncontrolled autoplay |
| Maps / tourism | Map or destinations, search, location, saved | Explore, Map, Saved, Itineraries, Profile | Pins, cards, distance, route, radius, timeline | Map-only access; no list/search |
| Smart home / IoT | Rooms, state, scenes, alerts | Home, Devices, Automations, Activity, Profile | Tiles, dial, brightness, scene presets, automation builder | Small controls, vague state, dangerous action without confirmation |
| Games | Character/scene, play/continue, quests, progress | Thematic menu | Minimal HUD, joystick/radial, hotbar, inventory, skill tree | HUD over action; small critical text |

## Cross-cutting

- Home reflects the dominant session intent, not a wish to show everything.
- Use one primary and at most two secondary categories.
- Every recipe needs empty, loading, error, success, and offline states where relevant.
- Extract principles from market references; do not copy a brand interface.
