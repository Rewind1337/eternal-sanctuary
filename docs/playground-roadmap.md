# Eternal Sanctuary — UI Playground Roadmap

The UI Playground is the visual development area for reusable React components and game screens. It is intentionally separate from game data and gameplay logic.

## Working conventions

- Every component that needs styling imports its own adjacent `.scss` file. Components without styling do not need an empty stylesheet.
- Shared primitives live in `src/components/`; game- and Playground-specific components live in `src/playground/components/`.
- Prefer composing existing primitives over creating nearly identical components. Review new components for opportunities to generalize them.
- Keep screen data separate from JSX where practical, and keep JSX structure semantic and readable.
- Do not generate or add artwork without an explicit request. Until sprite assets arrive, use CSS shapes, gradients and neutral placeholders.
- Playground changes must be reflected in this document and in the in-app component roadmap.

## Current implementation

### Shared UI primitives

- `Paper`: reusable surface/container with surface, raised, soft and transparent tones.
- `Button`: reusable button with shared variants and sizes.
- `ProgressBar`: semantic progress bar used by the profile and roadmap.
- `Modal`: centered modal shell.
- `SideDrawer`: reusable drawer with left/right placement, header, optional description and optional footer. Mailbox and the roadmap use drawers; Quests and Inventory use centered modals. Side drawers begin 65px below the fixed top bar.
- `AvatarOrb`: reusable CSS-only avatar placeholder.
- `Tabs` and `SegmentedControl`: reusable navigation and mutually exclusive choice controls.
- `Tooltip` and `Popover`: accessible hover/focus hints and click-triggered contextual panels.
- `Sprite` / `sprites`: central Lucide icon registry for Aspects, buildings, resources and actions.
- `Flex`, `Grid`, `Badge` and `ScrollArea`: adapted layout and presentation primitives from idle-omnimancer.
- Roboto is the default interface font. Trade Winds is reserved for hero names, Aspects, status effects, primary attributes, special-effect terms and prominent fantasy headings.

### Sanctuary Town View

- 2,500px-wide town world with fixed marker coordinates.
- At or above 2,500px viewport width, the whole world is visible, centered and cannot pan.
- Below 2,500px, the world is horizontally scrollable and initially opens centered.
- Click-and-drag uses `react-use-draggable-scroll-safe` on the real scroll viewport, with a safe displacement threshold so ordinary clicks still activate markers and widgets.
- Locked building markers use `aria-disabled` rather than native `disabled`, so they cannot be opened but can still be used as drag starting points.
- Edge panning has been removed. Dragging is the only camera movement method.
- Panning is bounded by the world edges. The left edge reveals the left side of the town; the right edge reveals the right side.
- Ten buildings are fixed-position CSS-gradient orb placeholders with Lucide icons with labels beneath them. Locked buildings remain visible and show their broad unlock phase.
- Clicking an unlocked building opens a shared modal shell with a dedicated tabbed workspace. Each building has local demo interactions for its core content; no game-save or authoritative gameplay systems are connected yet.
- The Quest Board is a smaller orb marker near the central plaza. It is an interactable town marker, not a tenth building.

### Player HUD

- Player profile widget opens a modal with a locally editable display name, CSS-only avatar choices, example account statistics and a small most-used-heroes section.
- Resource values are separate individual widgets, not a shared enclosing panel. The main currency is named **Aether**.
- Inventory shortcut opens a centered modal with example resources and category filters.
- Mailbox shortcut opens a right-side drawer with example messages, unread states and local reward-claim interactions.
- Events and Settings remain visual shortcuts/placeholders.
- Quests shortcut lives in the bottom-left corner. It opens a centered modal containing Daily, Weekly and Achievement sections with example tasks, progress bars and local claim states.
- The Quest Board orb and the Quests HUD shortcut lead to the same Quests modal.

### Component roadmap

The in-app roadmap is data-driven by `src/playground/data/roadmap.js`. Each entry has an explicit completion state. The drawer calculates a total completion percentage and counts completed versus remaining entries from this data.

## Planned component areas

- Hero Hall: roster grid, sorting/filters/search, hero Overview / Skills / Training / Equipment tabs, stats, skill descriptions, levelling, breakthroughs, rank promotion, team formation, saved presets and showcase selection.
- Summoning Hall: banner list, featured hero preview, summon rates and guarantees, single/multi summon controls, results, duplicates-to-shards and summon history.
- Forge / Armory: equipment inventory, item details, four equipment slots, comparisons, crafting, enhancement, refinement and dismantling.
- Conservatory: garden plots, plant selection, growth timers, harvest, stock and hourly market selling.
- Harbour: Campaign combat, expeditions, missions / operations, Endless Descent and Aspect Towers. Lighthouse: separate future building beside the Harbour. expeditions, hero assignment, Campaign chapter map, stage previews, The Endless Descent and five Aspect Towers.
- Grand Archive: catalogue categories, hero/enemy/item/equipment/companion entries, Aspect/status/material references and future collection milestones.
- Alchemical Laboratory: recipes, material conversion, selected passive output and production rate.
- Spirit Sanctuary: companion collection, discovery, hatching, details, levelling and abilities.
- Shrine: manual Hero Shard conversion, Remembrance Sigils, selected-hero shard shop and future lifetime milestones.
- Combat: battlefield, formations, battle units, Health, Ultimate gauge, status effects, speed controls, results and combat statistics.
- Account and meta progression: first-launch tutorial, Account Level, offline campaign rewards, save/load feedback and settings.
- Future online features: public profiles, friends, energy gifts, asynchronous Arena and leaderboards.

The town/navigation surface, shared HUD interactions and first-pass tabbed building workspaces are prototypes at this stage. Example quantities, hero roster entries, building rewards, profile statistics, mailbox contents and quest progress are local presentation data, not connected to save data or game systems.
