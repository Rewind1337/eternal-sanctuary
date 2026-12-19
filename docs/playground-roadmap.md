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
- `ToastProvider` / `useToast`: shared, dismissible success / info / warning notifications with timed dismissal.
- `EmptyState`: reusable empty, no-results and not-yet-populated presentation with optional action.
- Roboto is the default interface font. Trade Winds is reserved for hero names, Aspects, status effects, primary attributes, special-effect terms and prominent fantasy headings.

### Sanctuary Town View

- 2,500px-wide town world with fixed marker coordinates.
- At or above 2,500px viewport width, the whole world is visible, centered and cannot pan.
- Below 2,500px, the world is horizontally scrollable and initially opens centered.
- Click-and-drag uses `react-use-draggable-scroll-safe` on the real scroll viewport, with a safe displacement threshold so ordinary clicks still activate markers and widgets.
- Locked building markers use `aria-disabled` rather than native `disabled`, so they cannot be opened but can still be used as drag starting points.
- Edge panning has been removed. Dragging is the only camera movement method.
- Panning is bounded by the world edges. The left edge reveals the left side of the town; the right edge reveals the right side.
- Ten buildings are fixed-position CSS-gradient orb placeholders with Lucide icons and labels beneath them. All ten are deliberately unlocked in the UI Playground so every workspace can be inspected; this does not change the eventual in-game unlock progression.
- Clicking an unlocked building opens a shared modal shell with a dedicated tabbed workspace. All ten buildings have a first-pass content interface and local demo interactions. A versioned local save persists profile identity, core resources, hero ownership / levels, three five-slot team presets, active team selection, introductory summon progress, campaign stage progress, mailbox read / claim state and quest preview progress; most building-specific progression and live combat results are not yet connected.
- The Quest Board is a smaller orb marker near the central plaza. It is an interactable town marker, not a tenth building.

### Player HUD

- Player profile widget opens a modal with a locally editable display name, CSS-only avatar choices, saved owned-hero showcase selection and persisted account statistics. Stages cleared and heroes collected are derived from saved campaign and roster data; total power and sanctuary days are stored in the versioned browser save. Most-used heroes remain clearly labelled example activity until usage tracking exists.
- Resource values are separate individual widgets, not a shared enclosing panel. The main currency is named **Aether**.
- Inventory shortcut opens a centered modal with searchable example item stacks, category filters, sorting, item details and a local Experience-item use preview. Stack quantities are bound to the shared player resource state; using an Experience item consumes it and records a local XP-use preview, but does not yet change hero progression.
- Mailbox shortcut opens a right-side drawer with example messages, unread states and local reward-claim interactions.
- Events opens the Harbour directly on its Events tab. Settings opens a modal with General, Audio, Gameplay and Data preferences, persisted locally in the browser.
- Quests shortcut lives in the bottom-left corner. It opens a centered modal containing Daily, Weekly and Achievement sections with example tasks, progress bars, locally persisted preview-progress controls and claim state. Reset cadence, real reward delivery and Account Level scaling remain undecided.
- The Quest Board orb and the Quests HUD shortcut lead to the same Quests modal.

### Component roadmap

The in-app roadmap is data-driven by `src/playground/data/roadmap.js`. Each entry has an explicit completion state. The drawer calculates a total completion percentage and counts completed versus remaining entries from this data.

## Planned component areas

- Hero Hall: the roster shows only currently owned heroes, with search, Rank / Aspect filters and sorting; the complete 25-hero catalogue remains available in the Summoning Hall and Archive. Overview stats, workplace information and Basic / Ultimate skill descriptions use the documented roster. Owned hero levels, the three five-slot team presets, active preset selection and profile showcase hero persist in the versioned local save; the showcase is displayed in the player profile and the active saved formation is passed into BattlePreview. Experience-item use, breakthroughs, rank promotion, enhancement nodes, equipment and most other hero development remain local previews.
- Summoning Hall: the Introduction Banner is the only banner for the first 25 pulls. Normal rarity odds are C 45%, B 35%, A 19% and S 1%; pulls 10 and 20 are fixed A-rank results, and pull 25 is a fixed S-rank result regardless of earlier luck. The 25-pull count and guarantee progress persist across reloads before the banner transitions to the permanent pool. First-copy summons add the hero to the saved Hero Hall collection. Per-hero duplicate totals and the latest 50 summon results also persist. Each result batch updates new-hero ownership, duplicate counts, guarantee flags and history atomically; duplicates are recorded but shard quantities are not granted yet. The interface includes single / ten-pull controls, a filterable 25-hero pool preview, results and summon history. Exact rates, pity reset rules, summon currency / costs, featured selection and duplicate shard quantities remain undecided; the demo uses an equal-per-hero illustrative pool and does not claim final probabilities.
- Forge / Armory: filterable equipment inventory with item details and same-slot comparison; sample crafting recipes; local enhancement previews; a refinement placeholder that explicitly defers its rules; and selectable dismantling with illustrative Dust returns. Sample item stats, crafting costs, enhancement costs and salvage yields are placeholders because equipment rarity, stat, crafting and upgrade rules are still deferred in the game design.
- Conservatory: four local demo plots with crop selection, live countdowns, harvest actions, persistent-in-session stock, per-crop market multipliers that refresh hourly within the designed 50–200% range, quantity-based selling and resource payouts. Crop names, plot count, growth durations, base values and yields are illustrative placeholders because those details remain open in the game design.
- Harbour: Chapter 1 campaign map with the documented early enemy-count ramp and three-wave previews for Stages 1–8, boss-stage markers, sequential local stage-unlock previews and clearly marked unknown enemy formations / wave counts for Stages 9–10; timed expedition dispatch with up to five owned heroes, active countdowns and claim states; timed missions / operations; Endless Descent depth preview; Aspect Tower roster restrictions and weekly schedule; and selectable event previews with progress. Expedition / operation durations, rewards, campaign reward values and event schedules are illustrative placeholders. The Harbour does not launch real combat yet. Lighthouse: separate future building beside the Harbour, with its purpose intentionally deferred.
- Grand Archive: searchable catalogue categories for all 25 documented heroes, sample equipment, all five Aspects, seven status effects, resources and buildings; generic undiscovered enemy / companion silhouettes; entry detail panels and discovered / undiscovered filtering. The Archive remains an information-first reference catalogue.
- Alchemical Laboratory: selectable passive output with only one resource accumulating at a time, a local production timer and collection, plus a transmutation recipe browser. Sample output rates are illustrative; actual rates, unlock conditions, storage behaviour and offline accumulation remain undecided. Recipe inputs, outputs and conversion ratios are deliberately left undefined until the resource-conversion rules are designed.
- Spirit Sanctuary: a local sample companion collection with Aspect identities and profile details; deterministic Aspect-aligned hatch previews; Companion Feed level-up previews; and ability-slot placeholders. Companion names, hatch probabilities, duplicate handling, attributes, ability effects and Feed costs remain illustrative or undecided. No hunger or maintenance timer is introduced.
- Shrine: manual Hero Shard quantity selection, conversion preview and confirmation, Remembrance Sigil balance, and a selected-hero shard shop. The conversion ratio and shop prices shown are illustrative placeholders.
- Combat: campaign stages with known formations open the dedicated battle presentation using the active saved five-slot team, but the screen remains a presentation-only preview. A separate pure JavaScript combat core defines the first 25 heroes' Basic / Ultimate effects and resolves a configurable continuous action queue, frontline targeting, damage, healing, shields, gauge gain, six primary statuses and all 21 reactions. Bounce targets are selected sequentially after each hit. Node regression tests cover core mechanics and reactions; a repeatable damage comparison script checks single-target, two-target, adjacent, bounce and all-enemy skills against five enemy formations and 1-, 3- and 5-unit test teams. The remaining battle-engine integration task is to connect the tested core to Harbour / BattlePreview using authored campaign enemy data, wave progression and persistent battle results. The final Speed timing curve and enemy AI priorities also remain open, so the current battle screen stays presentation-only. See [Combat Engine Implementation](combat-engine.md) and [Combat Balance Baseline](combat-balance-baseline.md) for the engine and comparison methodology.
- Account and meta progression: first-launch tutorial preview remembers completion locally; a versioned browser save persists shared player state, hero ownership / levels, five-slot team presets, introductory summon count / guarantees, per-hero duplicate totals, the latest 50 summon results and other supported HUD / campaign state. Settings reports save status and now exports a JSON backup or imports a supported save version after validation and confirmation before replacing the current local game. Save loading normalizes the known schema, filters invalid identifiers, validates numeric values and keeps hero, team and campaign bounds consistent before saved data reaches the UI. Node's built-in test runner covers save normalization and reducer invariants without adding a test dependency. Linting, regression tests, the combat balance comparison and the production build remain available as local npm scripts; no GitHub Actions workflow runs them automatically. Account Level progression remains unfinished. Harbour → Campaign now has a persistent offline Aether reward chest: it shows the current chapter and per-minute rate, and becomes collectible after 15 minutes. Its current Chapter 1 rate is a Playground placeholder. Settings preferences are stored separately from the game save.
- Future online features: public profiles, friends, energy gifts, asynchronous Arena and leaderboards.

The town/navigation surface, shared HUD interactions, reusable notification / empty-state foundations and first-pass tabbed building workspaces are prototypes at this stage. All ten building workspaces are unlocked in the Playground for review. A dedicated testing-tools panel remains planned to speed up resource, progression and timer testing. The pure combat resolver is implemented and covered by Node regression tests, but remains separate from the presentation-only BattlePreview until campaign enemy data and the open queue / AI decisions are ready. Profile identity, account statistics, core resource quantities, hero ownership and levels, profile showcase selection, team presets and 25-pull introductory summon progress, campaign stage clears and offline reward collection time, mailbox claim state and quest preview progress persist in the local save. Most-used-hero analytics, building production, combat outcomes, hero experience / equipment and deeper team / hero progression remain demo data or unconnected systems. The 25 hero definitions and skill descriptions are sourced from the documented hero roster. The combat resolver and its structured skill-effect data are maintained separately from React in `src/game/combat/`.
