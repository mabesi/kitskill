# Layouts and navigation

## Navigation

| Pattern | Use | Avoid |
|---|---|---|
| Bottom tab bar | 3–5 primary mobile destinations | More tabs than fit; ambiguous labels |
| Navigation rail | Tablet/compact desktop with several destinations | Icon without label/tooltip |
| Sidebar | Complex systems, workspaces, admin, hierarchy | Deep tree without search |
| Drawer | Secondary destinations on mobile | Hiding essential destinations |
| Stack/pages | Parent-child detail flows | Losing filters/position on back |
| Wizard/stepper | Checkout, setup, multi-step forms | Artificial steps for a short form |
| Command palette | Many pages/commands on desktop | Sole path to basic functions |
| Contextual/object | Editor, file, project, map | Important action hidden in overflow |
| Gestures | Media, maps, frequent mobile action | Gesture as the only method |
| Content anchors | Landing, profile, documentation | No active section or return-to-top |

## Layouts

| Layout | Use | Careful with |
|---|---|---|
| Single column | Form, reading, settings, simple tool, mobile | Stretching related blocks |
| Split screen | Login, onboarding, editor | Stack on mobile |
| Bento grid | Dashboard, profile, home | Size must express hierarchy |
| Card layout | Grouped independent content | Cardifying everything |
| Catalog grid | Products, media, listings | Comparison and metadata |
| Masonry | Inspiration, photos | Comparison and reading order |
| Editorial grid | News, magazine, portfolio | Type/image consistency |
| Sidebar + content | SaaS, ERP, admin | Collapse on mobile |
| Metrics dashboard | Analytics, finance, operations | Metric without definition/unit/period |
| Kanban | Projects, pipelines | Drag without alternative |
| Timeline | History, health, travel | Scale and dates |
| Calendar-first | Booking, schedule | Overloaded cells |
| Map-first | Navigation, local | Always offer list/search |
| Full-bleed hero | Event, destination, campaign | Text contrast |
| Full-screen media | Player, media | Finding navigation |
| Canvas | Editor, game, 3D | Discoverable controls |
| Chat/conversation | Messaging, support, assistant | Composer and history |
| Inbox/queue | Tickets, support, moderation | State and next action |
| Data table | Operations, finance, admin | Density, keyboard, comparison |
| Service/icon hub | Services, categories, devices | Ambiguous icon without label |
| Device dashboard | IoT, smart home | State and dangerous action |
| Master-detail | Email, CRM, files | Two screens on mobile |
| Floating action | Primary mobile action | Covering content/gesture |
| Asymmetric composition | Portfolio, editorial, campaign | Hierarchy and legibility |
| Guided onboarding | Activation, setup | Skip, back, resume |

## Rule

Choose layout per screen. One app can use dashboard on home, table in admin, wizard in
signup, and bottom sheet for filters. Preserve data/state across representations.
