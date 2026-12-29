# Eternal Sanctuary — UI Playground Roadmap

The UI Playground is the visual development area for reusable React components and game screens. It is intentionally separate from the final game presentation, but it uses the shared prototype game state where that makes the UI more realistic. A completed Playground item means the exact prototype scope described by that item exists; it does **not** automatically mean the underlying economy, progression rules, persistence or final game logic are complete.

## Working conventions

- Every component that needs styling imports its own adjacent `.scss` file. Components without styling do not need an empty stylesheet.
- Shared primitives live in `src/components/`; game- and Playground-specific components live in `src/playground/components/`.
- Prefer composing existing primitives over creating nearly identical components. Review new components for opportunities to generalize them.
- Keep screen data separate from JSX where practical, and keep JSX structure semantic and readable.
- Do not generate new artwork without an explicit request. Prefer approved existing sprites via the shared resolver; use CSS shapes and neutral placeholders only when matching artwork is unavailable.
- Playground changes must be reflected in this document and in the in-app component roadmap.

## Current implementation

### Shared UI primitives

- `Paper`: reusable surface/container with surface, raised, soft and transparent tones.
- `Button`: reusable button with shared variants and sizes.
- `ProgressBar`: semantic progress bar used by the profile and roadmap.
- `Modal`: centered modal shell with standard sizes and a near-fullscreen `screen` size for building workspaces. Building modals target 95% of the viewport in both dimensions.
- `SideDrawer`: reusable drawer with left/right placement, header, optional description and optional footer. Mailbox and the roadmap use drawers; Quests and Inventory use centered modals. Side drawers begin 65px below the fixed top bar.
- `AvatarOrb`: reusable avatar orb with five optional illustrated borders.
- `Tabs` and `SegmentedControl`: reusable navigation and mutually exclusive choice controls.
- `Tooltip` and `Popover`: accessible hover/focus hints and click-triggered contextual panels.
- `Sprite` / `sprites`: central image asset resolver and Lucide fallback registry for Aspects, buildings, resources and actions.
- `Flex`, `Grid`, `Badge` and `ScrollArea`: adapted layout and presentation primitives from idle-omnimancer.
- `ToastProvider` / `useToast`: shared, dismissible success / info / warning notifications with timed dismissal.
- `EmptyState`: reusable empty, no-results and not-yet-populated presentation with optional action.
- Roboto is the default interface font. Trade Winds is reserved for hero names, Aspects, status effects, primary attributes, special-effect terms and prominent fantasy headings.
- The slate / blue-grey gradient theme also extends through profile, inventory, quests, mailbox, settings, shared modals, drawers, tooltips and popovers. Gold remains a restrained rarity / action highlight; each Aspect keeps its own accent identity.
- The current presentation uses a cool dark-slate foundation, layered blue-grey gradients, crisp borders and controlled Aspect colours. Warm gold is a secondary highlight for rarity and important actions. Hero overview screens use a large placeholder illustration area and grouped information panels.

### Sanctuary Town View

- 2,500px-wide town world with fixed marker coordinates.
- At or above 2,500px viewport width, the whole world is visible, centered and cannot pan.
- Below 2,500px, the world is horizontally scrollable and initially opens centered.
- Click-and-drag uses `react-use-draggable-scroll-safe` on the real scroll viewport, with a safe displacement threshold so ordinary clicks still activate markers and widgets.
- Locked building markers use `aria-disabled` rather than native `disabled`, so they cannot be opened but can still be used as drag starting points.
- Edge panning has been removed. Dragging is the only camera movement method.
- Panning is bounded by the world edges. The left edge reveals the left side of the town; the right edge reveals the right side. This remains a free-drag prototype; the predefined camera-zone navigation described in the game document is not implemented yet.
- Ten buildings are fixed-position CSS-gradient orb placeholders with Lucide icons and labels beneath them. All ten are deliberately unlocked in the UI Playground so every workspace can be inspected; this does not change the eventual in-game unlock progression.
- Clicking an unlocked building opens a shared modal shell with a dedicated tabbed workspace. All ten buildings have a first-pass content interface, including a dedicated Workspaces tab. Every building starts at Level 1 with one persistent workspace; the data model supports additional slots as buildings are upgraded later. Owned heroes can be assigned to a single workspace at a time, and moving a hero to another workspace clears the previous assignment. Preferred workplaces are recommendations, not restrictions. A versioned local save persists profile identity, core resources, hero ownership / levels, building levels and workforce assignments, three five-slot team presets, active team selection, introductory summon progress, campaign stage progress, mailbox read / claim state and quest preview progress; most building-specific progression and permanent combat rewards are not yet connected.
- The Quest Board is a smaller orb marker near the central plaza. It is an interactable town marker, not a tenth building.
- The Sanctuary HUD widget sits immediately left of Quests. Its modal has an Overview tab for all ten buildings, showing their Level, workspace role, assigned worker and production focus, plus one tab per building for direct hero assignment. Output labels follow the building roles in `game-design.md` (Aether, Tempering Dust, Expedition Energy, Experience Wisps, Companion Feed, harvestable stock, selected Laboratory output, manual Shrine exchange, Summoning service and the deferred Lighthouse role). They are descriptive only; actual timed output, rates, productivity modifiers, storage and collection are not connected. A hero can occupy one workplace at a time; the current prototype still allows that hero to remain in a combat team.

### Recovered artwork and shared theme

- Integrated 133 previously generated images without generating new art: 50 hero attack / hurt poses, 22 reusable effects, 20 companion views across five companions, 10 Aspect fragment layers, five avatar borders, 10 interface / reward icons and 16 crop growth sprites. Files were converted from existing crops to WebP; original artwork is unchanged.
- Asset catalogue and shared Sprite lookup point to the same bundled files. Artifact coverage tests verify all hero pose paths and the recovered UI art.
- Shared Aspect, rank, building, text and semantic color tokens drive building modal accents, workspace headers and tabs, Sanctuary overview, skill effect labels and Combat Lab accents. Buildings retain dark shared surfaces with existing building illustrations as decorative motifs. Full stylesheet deduplication remains open.
- Plant stage illustrations map to current preview crops and timer progress; this mapping is provisional. Avatar borders are cosmetic, all five available in the Playground, with persistent selection. Companion previews use the five approved artwork identities from game-design.md: Leaf-Eared Mossbound Fox, Otter Spirit, Brass Clockwork Beetle, Spectral Veilwing Moth and Golden Winged Griffin. No invented companion names or abilities are shown.
- Reward / quest / mail / calendar / chest artwork, hero fragment portrait layers, Archive reference illustrations and the existing hero worker portraits replace generic placeholders. Expedition collection and duplicate fragment quantities remain presentation previews until reward rules are agreed.
- Environment backgrounds: all 18 generated and dimension-verified as individual opaque 1024 × 512 PNG exports (three activity/world backgrounds, five coordinated Aspect towers, ten building interiors). Machine decoration corrections applied to Hero Hall, Summoning Hall and Shrine; Lighthouse reflects expedition-energy management; Spirit Sanctuary contains no hatching imagery. Runtime WebP conversion/import as appropriate, asset catalogue and UI wiring, responsive overlay contrast and browser visual QA remain open. See [prompting.txt](prompting.txt).
- Hero Ultimate + Defeat source sheets: all 25 generated (50 poses), 1774 × 887 RGBA, matching prior paired combat sheets. WebP export, sprite geometry and runtime integration complete; browser visual verification remains open. All 15 Elite/Boss Ultimate + Defeat paired source sheets are now generated (30 poses, matching 1774 × 887 RGBA); their Ultimates emphasize unique silhouettes and body configurations different from Basic Attacks. All 10 Regular enemy optional Ultimate + Defeat paired sheets are also generated (20 poses, matching 1774 × 887 RGBA and clear center splits). All 50 combat-pose source sheets are complete: 90 required poses plus 10 optional Regular Ultimate poses. Regular enemies remain Basic-only; their spare Ultimate artwork is not wired into gameplay. Crop, opacity, scale metadata and runtime import now complete; browser visual QA remains pending. See [prompting.txt](prompting.txt).
- Open: dedicated Ultimate + Defeat runtime artwork exports and integration (25 heroes and 15 Elite/Boss enemies; plus 10 Regular Defeat sprites), reaction-effect browser QA (all 21 named sprites integrated), companion combat rules and side art integration, full asset mapping and browser visual QA. Melee/projectile playback is implemented; layered hero fragments are the approved final presentation. No new artwork or numerical economy values were introduced.

### Player HUD

- Player profile widget opens a modal with a locally editable display name, avatar choices, five optional illustrated borders, saved owned-hero showcase selection and persisted account statistics. Stages cleared and heroes collected are derived from saved campaign and roster data; total power is a preview and sanctuary age is derived from the saved account creation date. Most-used heroes now reflect saved participation in confirmed first campaign clears (no fabricated past usage).
- Resource values are separate individual widgets, not a shared enclosing panel. The main currency is named **Aether**.
- Inventory shortcut opens a centered modal with searchable example item stacks, category filters, sorting, item details and a local Experience-item use preview. Stack quantities are bound to the shared player resource state; using an Experience item atomically consumes it and stores XP on the selected owned hero; automatic XP-to-level conversion remains unconfigured.
- Mailbox shortcut opens a right-side drawer with example messages, unread states and local reward-claim interactions.
- Events opens an independent town overview modal; Harbour Events remains a separate activity tab. Settings opens a modal with General, Audio, Gameplay and Data preferences, persisted locally in the browser.
- Sanctuary sits immediately left of Quests in the bottom-left widget group. It opens a tabbed overview of all buildings, current workers, workspace counts and output / service focus, with one tab per building for direct assignment.
- Quests shortcut opens a centered modal containing Daily, Weekly and Achievement sections with example tasks, progress bars, locally persisted preview-progress controls and claim state. Reset cadence, real reward delivery and Account Level scaling remain undecided.
- The Quest Board orb and the Quests HUD shortcut lead to the same Quests modal.

### Project roadmap

The in-app roadmap is data-driven by `src/playground/data/roadmap.js`. Each entry has an explicit completion state. The drawer calculates a total completion percentage and counts completed versus remaining entries from this data. Roadmap labels distinguish screens that exist as local previews from systems that still need persistent state or final rules; do not infer that a preview is a finished gameplay system.

### Current working hero roster

- The [First Hero Roster](hero-roster.md) is the authoritative current working roster for this prototype: 25 entries, five per Aspect, one each at C and B rank and two each at A and S rank.
- All 25 heroes are represented in `src/playground/data/demoHeroes.js`, and all 25 IDs have structured skill-effect definitions in `src/game/combat/heroSkillData.js`.
- The roster is actively being refined. Portrait and full-body artwork is being created and integrated gradually. Until each asset is ready, use the Aspect-coloured portrait / silhouette placeholders and keep the hero visible in collection, summon-pool and archive interfaces.
- Do not mark the roster itself as incomplete because its images are not finished. Track art integration separately from hero definitions, skills and balance.

### End-to-end UI flow check

| Flow | Current prototype path | Remaining connection / design work |
|---|---|---|
| First launch | Tutorial guide, town HUD, starter heroes and introductory summons are present as previews. | The actual step-by-step tutorial must grant permanent rewards and trigger the fixed 25-pull milestones at the intended steps. |
| Town navigation | Drag-pan panorama, ten building markers, Quest Board and floating widgets. | Replace free drag with the intended camera zones and focus transitions; add final town and building art when requested assets are ready. |
| Building entry | Select an unlocked marker, open a 95%-viewport modal, choose a building tab, close via backdrop / close button / Escape. | Add focus restoration and verify all internal screens remain usable at narrow viewport sizes. |
| Workforce | Sanctuary overview → building tab → workspace → owned-hero assignment; assignment changes are saved. | Connect building-level upgrades that unlock additional slots, ideal-workplace modifiers, real production and the final combat-availability rule. |
| Hero management | Roster → Overview → Skills / Training / Equipment / Teams / Workspaces; Showcase in Profile. | Persist experience, promotion, breakthroughs, enhancement nodes, skill-node purchases and equipment; recalculate final stats from all sources. |
| Summoning | Introduction Banner → single / ten-pull → results → ownership, duplicate counts and history. | Connect summon currency costs and duplicate Hero Shard awards; make the tutorial distribute its pulls; add final presentation assets as they become available. |
| Inventory and resources | HUD widgets and category-filtered item list are connected to core resource balances; some item actions are preview-only. | Unify every resource and equipment item with the same inventory model; connect all spending / reward transactions and quantities. |
| Building activities | Forge, Conservatory, Harbour, Archive, Laboratory, Spirit Sanctuary and Shrine screens have first-pass interactions. | Persist their inventories, timers, selected outputs, harvest stock, companions and exchange results; connect them to the shared resource economy. |
| Campaign and combat | Chapter map, active formation, deterministic automatic battles with multiple waves, live damage / status feedback, real result breakdown and saved victory clears; separate five-enemy sandbox. | Balance the implemented enemy test kits, author creature encounters, integrate progression stats, final wave rules, persistent battle history, hero experience and fixed rewards. |
| Recurring activities | Quest, mission, expedition, event, mailbox and offline reward previews exist. | Add authoritative objectives, resets, reward delivery, claims, expiry rules and time-cap behaviour. |
| Save and testing | Versioned local save, normalization, import / export and reducer tests. | Developer scenario controls are implemented; extend timer and save regression tests as additional systems become persistent. |

## Planned component areas

- Hero Hall: the 25-hero working roster is the current content baseline; only currently owned heroes appear in the owned roster, while all 25 remain discoverable in the Summoning Hall and Archive. The new Overview uses a large Aspect-tinted art placeholder, hero identity, grouped primary / secondary stats, Basic Attack and Ultimate cards, workplace preference / assignment and an improvement-track summary. Skills now shows independent eight-node Basic Attack and Ultimate preview tracks, with the shared level gates and automatic combat behaviour. Training has separate sections for experience / levels, ten-level breakthroughs, the shared eight-node hero enhancement path and Rank Promotion. Roster search, Rank / Aspect filters and team presets remain in Hero Hall; showcase is now in Profile. Owned levels, the three five-slot team presets, active preset selection and profile showcase hero persist. XP balances and enhancement, skill-node and breakthrough previews persist; promotion and equipment remain session-local and upgrade costs/combat effects are not connected. Equipment now uses the shared sample equipment catalogue to show slot-specific item rarity, main / secondary stats and projected bonuses; those selections and bonuses are still local previews, not saved or applied to combat. Portraits use the bundled hero artwork with fallback placeholders.
- Summoning Hall: Introduction Banner for the first 25 pulls; original C on pull 1, original B on pull 2; rolling A pity of 10 (8 remaining after pull 2), first S by pull 25 and normal S pity of 100 immediately after any S. No fixed A at 10/20 or second S at 25 after an early S. Base odds 45/35/19/1; one Scroll per pull. First-copy ownership, original-rank duplicate fragments and 50-result history persist atomically. The banner has a dedicated, filterable shared-card hero pool preview. Rates show base and actual next-pull probabilities. Confirmed interaction: S resets both counters, wins ties, and A is exact when due. Final intro batches offer the exact remaining count; permanent shares banner artwork, pool and rates. Premium exchange/featured selection remain undecided.
- Forge / Armory: filterable equipment inventory with item details and same-slot comparison; sample crafting recipes; local enhancement previews; a refinement placeholder that explicitly defers its rules; and selectable dismantling with illustrative Dust returns. Sample item stats, crafting costs, enhancement costs and salvage yields are placeholders because equipment rarity, stat, crafting and upgrade rules are still deferred in the game design.
- Conservatory: six persistent plots with level gates at 1/2/4/6/8/10, bulk harvest and replant, 5–30 minute base growth, hourly market and atomic resource sales.
- Harbour: Chapter 1 includes ten stages with three selectable wave formations, real canonical creature sprites and final-wave Elite milestones at stages 5 and 10; stages 1–3 have one opponent per wave, 4–7 have two, 8–10 have three. Stage unlocks persist. Expedition dispatch assigns up to five owned heroes, saves return timestamps, and prevents duplicate assignment to another expedition. Claim presentation, Endless Descent, Aspect Towers and Harbour Events remain sample mechanics. Mission / operation tab removed. Real combat launches from each stage; a separate five-enemy sandbox never advances campaign. Expedition and campaign reward values remain illustrative. Lighthouse remains a separate future building.
- Grand Archive: searchable catalogue categories for all 25 documented heroes, sample equipment, all five Aspects, seven status effects, resources and buildings; undiscovered enemy silhouettes and companion artwork with undiscovered identities masked; entry detail panels and discovered / undiscovered filtering. The Archive remains an information-first reference catalogue.
- Alchemical Laboratory: selectable passive output with only one resource accumulating at a time, a local production timer and collection, plus a transmutation recipe browser. Sample output rates are illustrative; actual rates, unlock conditions, storage behaviour and offline accumulation remain undecided. Recipe inputs, outputs and conversion ratios are deliberately left undefined until the resource-conversion rules are designed.
- Spirit Sanctuary: a local sample companion collection with Aspect identities and profile details; locked companion profiles with no hatching; Companion Feed level-up previews; and ability-slot placeholders. Companion names, acquisition criteria, duplicate handling, attributes, ability effects and Feed costs remain illustrative or undecided. No hunger or maintenance timer is introduced.
- Shrine: manual Hero Shard quantity selection, conversion preview and confirmation, Remembrance Sigil balance, and a selected-hero shard shop. The conversion ratio and shop prices shown are illustrative placeholders.
- Combat: known stages launch the existing pure resolver using the active owned formation and base roster stats. The headless session automatically targets enemies, advances the continuous action queue, carries surviving Health and Ultimate gauge into each next wave, and stops on victory, defeat, draw or action limit. Live feedback is driven by damage, healing, shield and status events, including available attack / hurt poses and impact / support effect illustrations; the result screen aggregates actual hero contribution across waves. Pause / resume, single-step and 1× / 2× controls are connected. Only a confirmed final campaign victory advances local stage progress; the sandbox never advances it. Opponents are temporary roster heroes, including boss slots. The 25-creature [enemy roster](enemy-roster.md) now defines 45 test-approved abilities wired into Combat Lab; [the questionnaire](enemy-roster-questionnaire.md) is answered. Final wave carryover, AI priorities, Speed curve, finalized enemy kits, progression stats and reward amounts remain open. See [Combat Engine Implementation](combat-engine.md) and [Combat Balance Baseline](combat-balance-baseline.md).
- Combat playback: approved presentation questionnaire implemented with a separate pure visual timeline, explicit visual profiles for all 50 skills, short melee lunge, moving projectiles, per-target simultaneous AoE, successive bounce travel and separate multi-hit impacts / Health deltas. Pause and phase-step preserve resolved action data; 2× and reduced-motion playback do not affect seeded results. Final authoritative state is synchronized on the final impact. Generic reaction effects and labels remain until the 21 dedicated assets are supplied; Ultimate now uses dedicated art; defeat has dedicated art and partial opacity. Regression tests cover visual profiles, true resolver event timing and outcomes; browser review remains open.
- Reward policies: one shared expedition bonus roll and original-rank duplicate shard lookup are wired into the reward previews. No probabilities, bonus packages or rank shard amounts were invented; persistent reward grants remain pending.
- Combat lab: dedicated header tool for independent five-slot teams and temporary per-side stat modifiers, seeded 1–250-trial background simulations, win/loss/draw/timeout rates, contribution averages, filtered first-trial event and damage calculation trace, pinned win-rate comparison and JSON export. It does not modify the save. Browser visual QA remains open.
- Developer Tools: shared-save item granting / setting / removal for the entire resource catalogue, individual or all-25 canonical hero unlocks, owned hero levels, account and building levels, Chapter 1 test progression, persistent forward-only virtual time (custom minutes and shortcuts through a week), idle-chest countdown reset, and confirmed clean-account or stocked-demo scenarios. The clean fixture starts with zero owned heroes, zero inventory, empty teams, no cleared stages, no summons, Level 1 buildings and a replayed tutorial; actual starting resources / roster and building unlock triggers remain undecided. Export a save backup before resetting; settings preferences remain separate. The clock advances saved campaign idle rewards, expeditions and the currently mounted Conservatory and Laboratory timers without automatically collecting rewards, changing combat mechanics or running unimplemented production. Unconnected session-local previews reset when closing their buildings; training XP, hero preview nodes and expedition timers persist. Forge, Shrine and companion preview spending remains session-local. All buildings remain open for testing. Covered by regression tests; nested modal and browser QA remain pending.
- Asset catalogue: the header opens a searchable, paginated inventory of bundled images, grouped by directory, with path, count, full-size preview links and roster idle / attack / hit pose coverage. The catalogue and Sprite share one asset index; absent poses use idle-art animation fallbacks. All 25 heroes now have an idle, attack and hit pose. Impact, area, support and projectile effects are connected to actual combat events. All 50 skills have explicit visual families and delivery; browser visual QA and deferred unique Ultimate/reaction art remain pending.
- Account and meta progression: first-launch tutorial preview remembers completion locally; a versioned browser save persists shared player state, hero ownership / levels, five-slot team presets, introductory summon count / guarantees, per-hero duplicate totals, the latest 50 summon results and other supported HUD / campaign state. Settings reports save status and now exports a JSON backup or imports a supported save version after validation and confirmation before replacing the current local game. Save loading normalizes the known schema, filters invalid identifiers, validates numeric values and keeps hero, team and campaign bounds consistent before saved data reaches the UI. Node's built-in test runner covers save normalization, reducer invariants, headless combat and seeded lab batches without adding a test dependency. Fixed extra workspace ID normalization and chronological newest-50 summon history retention; regression coverage verifies both. Linting, regression tests, the combat balance comparison and the production build remain available as local npm scripts; no GitHub Actions workflow runs them automatically. Account Level progression remains unfinished. Harbour → Campaign now has a persistent offline Aether reward chest: it shows the current chapter and per-minute rate, and becomes collectible after 15 minutes. Its current Chapter 1 rate is a Playground placeholder. Settings preferences are stored separately from the game save.
- Future online features: public profiles, friends, energy gifts, asynchronous Arena and leaderboards.

The town/navigation surface, 95%-viewport building modals, refreshed slate / Aspect theme, structured hero overview, skill-node preview tracks, shared HUD interactions, reusable notification / empty-state foundations, first-pass tabbed building workspaces and persistent hero workforce assignments are prototypes at this stage. All ten building workspaces are unlocked in the Playground for review. The Combat Lab and Developer Tools are available in the header. Developer Tools also opens from a building modal to preserve active local timers. The pure combat resolver and headless session are integrated with BattlePreview and covered by Node regression tests. The 25-creature test roster and all five Boss passives are wired into the shared resolver and Combat Lab; final tuning, campaign and Boss-mode encounters, and browser visual QA remain open. Profile identity, account statistics, core resource quantities, hero ownership and levels, profile showcase selection, team presets and 25-pull introductory summon progress, campaign stage clears and offline reward collection time, mailbox claim state and quest preview progress persist in the local save. Campaign participation, XP balances, hero upgrade previews and expedition timers now persist. Timed building output, persistent combat history and rewards, equipment, actual upgrades, rank promotion, and deeper team progression remain unconnected. The Sanctuary overview currently reports each staffed workspace’s production focus, but it does not yet generate resource quantities over time. The 25 hero definitions and skill descriptions are sourced from the documented hero roster. The combat resolver and its structured skill-effect data are maintained separately from React in `src/game/combat/`.

## Non-hero enemy roster and Boss encounters

- [x] Establish 25 creature identities: two Regular, two Elite and one Boss for each Aspect.
- [x] Confirm skill counts by classification (Basic only / Basic + Ultimate / Basic + Ultimate + passive).
- [x] Draft stats, targeting, status effects, animation delivery and 45 individual abilities in [enemy-roster.md](enemy-roster.md); preserve the hero roster.
- [x] Record all 21 confirmed [enemy design decisions](enemy-roster-questionnaire.md).
- [ ] Balance enemy levels, coefficients, stats and Boss passives using Combat Lab.
- [x] Import all 150 supplied creature images (six views each). Facing, scale and pose visual QA remains open.
- [x] Implement structured enemy definitions, shared targeting/statuses, Regular gauge omission and the five Boss passive triggers with regression tests.
- [x] Wire creature selection, mixed-aspect squads, repeat creatures, level control and standalone Boss tests into Combat Lab.
- [x] Prototype campaign uses canonical creature waves and a final-wave Elite at every fifth stage. Final authored encounter modifiers and mixed rosters remain open.
- [ ] Implement rotating Aspect Boss challenge mode, fixed tiers unlocked by victories and Aspect/material rewards.
- [ ] Implement encounter-revealed Grand Archive Bestiary and dedicated larger Boss HUD; verify all enemy assets and animations.

## Refinement pass — 2026-12-21

Completed prototype work:
- Profile shares the Hero Hall roster art, owned hero avatars, matched border size and mutually exclusive selection panels; showcase remains in Profile. Most-used heroes now track confirmed campaign clears.
- Inventory tracks discovery across saves, shows previously owned depleted stacks, orders All/Currency/Summoning first, and uses fixed-sized grid cards. XP uses the same atomic reducer from Inventory and Hero Hall; the XP balance persists even without a defined XP curve.
- Quests use compressed rows and smaller shared reward tiles. Quest goals, actual claim delivery and reset cadence remain previews.
- Separate town Events modal with Wisdom Week experience-bonus concept and other sample events; actual scheduling and bonuses are not enabled. Harbour Events is independent; Missions is removed.
- Fullscreen summon reveal uses existing building and hero art, CSS pulse, rank tokens, skip, and individual new/duplicate results. No new art or summon costs were introduced.
- Chapter 1 always has three selectable waves using the same pure creature formation generator as the battle session. Stages 1–3 use one, 4–7 use two, and 8–10 use three enemies per wave, and the final wave of stages 5/10 features an Elite (not a rotating-mode Boss). Final level/strength tuning remains pending.
- Expedition board: destinations and assignment side by side, compact rewards, responsive single column. Expedition teams and return timestamps are now persisted, including offline elapsed time; busy heroes cannot be dispatched twice. Energy, slot limits and item delivery are unfinished.
- Companion hatch removed; locked views use circle art; acquisition may eventually connect to Aspect Towers. Companion gameplay remains undecided.
- Archive now displays existing Aspect-advantage diagram in small and full sizes, and creature circle artwork for list entries.
- Static sprite audit: see [sprite-audit.md](sprite-audit.md), and updated [prompting.txt](prompting.txt). Browser visual QA remains separate.
- Added regression coverage for persistent XP, campaign participation, three-wave encounter layouts and saved sequential upgrade previews.
- Basic and Ultimate skill tracks, hero enhancements and breakthrough previews now persist, and Profile shows the same saved preview nodes. Actual upgrades, materials, stat gains and combat effects remain unconnected. Profile sanctuary age now derives from a saved account creation date; old accounts approximate it from their previous stored day count. Total power is explicitly labelled preview until a formula is agreed.

Next: configure hero XP thresholds, explicit per-level gains, breakthrough formulas, real account power/age/XP, permanent upgrade purchase rules and combat effects, actual quest progress and rewards, expedition energy and rewards, companion acquisition, authored stage scaling, Boss challenges, and browser layout QA. Do not mark the remaining mechanics complete simply because their UI is present.

## Eight-screenshot UI and combat presentation follow-up

- [x] Reuse one summon-result component for the fullscreen reveal and latest results: ten cards across at wide desktop sizes, responsive five/two columns, existing full art, Aspect/attribute/rank sprites, rank glow and new/duplicate indicators.
- [x] Use the shared Hero Hall roster card in summoning pool, history and discovered Archive entries; retain unknown silhouettes and history metadata.
- [x] Share Overview skill cards with Skills, tint hero headers subtly, compress Training and show all eight enhancement nodes horizontally on wide screens.
- [x] Profile showcase displays both skill artworks and three eight-orb paths; individual focusable tooltips describe the saved preview, level requirement and effect.
- [x] Measure all 150 existing hero/creature combat poses; normalize visible height and lower-silhouette anchoring, mirror the anchor for opponents, and separate HUD layers from moving art.
- [x] Add geometry regression tests for all canonical units, both rows and facing directions; see [sprite audit](sprite-audit.md).
- [ ] Browser QA: desktop and narrow ten-pull layout, training, shared roster surfaces and showcase tooltips; compare all pose transitions and HUD overlap in live combat, including broad creatures and bosses.
- [ ] Tune manual support-point overrides if needed after visual review. Future Ultimate poses require regenerating metadata; do not generate artwork in this pass.

All upgrade effects, resource costs, summon rates, combat mechanics and unlock rules remain unchanged.

## Roadmap reconciliation — 2026-12-21

The in-app checklist now records 236 of 352 prototype tasks complete. All 21 reaction effect filenames match the combat engine reaction names; the renderer resolves the dedicated artwork on the reaction event target. All `_area` combat effects have ground anchoring. Browser visual verification remains open. Hero portraits, full-body art, building art, town panorama, regional battlefields and sequential skill upgrade UI are implemented. Chapter 1 prototype creature encounters and campaign launch are implemented; authored levels, strengthened Elite modifiers and final reward delivery remain open.

### Next implementation order

1. Encounter discovery and Bestiary persistence; dedicated standalone Boss presentation.
2. Rotating Boss challenge entry, tier progression, scheduling and rewards after rules approval.
3. Authored campaign difficulty and fixed rewards; derived hero stats, XP, breakthroughs and skill progression.
4. Atomic summoning costs, hero-specific fragments, inventory and reward transactions.
5. Persistent timed building production, expeditions, crops and offline collection; real quests and tutorial.
6. Responsive/browser QA, build/lint regression, shared styles and remaining approved art. Deferred equipment, companion combat and online systems remain separate.

## Gameplay integration pass

Scroll-funded summons, first two guaranteed ranks, permanent pity persistence and fresh-scenario tutorial navigation are implemented. Campaign combat uses saved breakthrough and enhancement preview effects; paid upgrades, XP thresholds and level growth await approved numerical tables. Laboratory production selection and timer persist, collection credits inventory, and accumulation is capped at twelve hours. Existing example rates remain provisional. Workforce modifiers and overview collection are open. Campaign economy beyond first-clear Scrolls remains open. Automated regression, build and browser verification remain required; do not treat these implementations as fully validated.

## Approved numerical progression values

XP to next level = round(100 × 1.05^(level−1)). Wisp/Tome/Codex grant 100/2500/62500 XP. Automatic leveling stops at breakthrough gates and discards excess item XP at the gate. Linear per-level growth: Power/Magic/Focus 2%, Health 3%, Defence 2%, Speed 0%; each breakthrough multiplies accumulated growing stats and future gains by 1.1. Shared derived stats are connected to Hero Hall and campaign combat. Repeat campaign reward multiplier 0.25 and unstaffed productivity 0.5 are approved configuration values; reward tables and workforce production integration remain pending. Prototype cap 100. Paid breakthrough and enhancement costs remain undefined. Regression/build/browser QA pending.

Upgrade unlocks now occur individually every 20 levels through 160 on all three tracks. Prototype hero ceiling 180; save validation and Developer Tools updated. Existing effects unchanged; regression QA pending.

## Prototype regression pass

Dedicated Bestiary now records canonical enemy IDs on actual wave entry, persists discoveries and excludes sandbox fights. Tutorial waits for summon reveal dismissal and restricts building tabs. Updated initial pity and Laboratory state and obsolete XP/Scroll test expectations. Added progression and Bestiary regression tests; execution and browser verification remain outstanding.

## Equipment catalogue, rarity families and unique weapon effects — 2026-12-22

- [x] Define 54 canonical equipment items, primary-attribute eligibility, four slots, two rarity ranges, shared rarity/stat/enhancement model and six named-only sets in [item-roster.md](item-roster.md); numerical balance remains provisional except approved rarity paths and named weapon base proc rates.
- [x] Generate and export all 54 256x256 transparent gear sprites: 36 named in three 4x4 atlases and 18 starter in two 3x3 atlases; individual WebP files and saved manifests. All 54 prompts and both master stylesheets in [prompting.txt](prompting.txt); nine retired prototype prompts.
- [x] Specify one unique automatic effect for each of the 18 named weapons, 50/60/70% base chance at Rare/Epic/Legendary; all nine starter weapons have no effect or roll. Define trigger, hit-count limits, targeting, status/reaction integration in item roster and [game design](game-design.md).
- [x] Add static canonical data in src/game/data/equipmentRoster.js: 54 definitions, six sets, 18 named effect descriptors, rarity factors and family eligibility/cap/chance helpers. Four catalogue regression tests executed successfully in isolation.
- [x] Import both equipment art packs (54 items), stat and rarity icon sheet (16 icons); connect Hero Hall, Forge, Inventory and Archive to the canonical definitions.
- [x] Implement owned instances, strict equip/move/slot/lock rules, set bonuses, family-aware crafting and campaign drops, enhancement, rarity upgrades, salvage, save normalization and combat snapshots.
- [x] Implement all 18 named weapon procs with one roll per damaging action, rarity-specific chance, shared reaction resolver and event playback; starter gear never procs.
- [x] Forge timed Tier 1 Dust collection, fractional preservation and previous-rate accrual on staffing changes; campaign clears provide progression-tier Dust.
- [x] Add ten Aspect damage/reduction attributes, secondary rolls, UI, matching imagery and combat formula.
- [x] Replace preview Forge layout with a persistent workbench, filters, item details, enhancement nodes, resource costs and rarity upgrades; add equipment grants to Developer Tools.
- [x] Add 28 runtime tests including all 18 proc success/failure scenarios, costs, caps, roll preservation, saves, set bonuses, shield refresh, Aspect damage/reduction and adjusted status chance. Combat Lab supports saved gear snapshots and proc counts.
- [x] Rotating standalone Boss challenge mode with saved first-clear tiers and daily repeat reward claims.
- [ ] Complete exhaustive edge-case proc tests, starter/endgame balance, numeric questionnaire and actual browser/build verification.
- [x] Generate Equipment Alloy, Enchanted Fibre and Life Leech artwork, then replace generic icons.
- [x] Import 90 required Ultimate/Defeat sprites, 10 optional Regular Ultimate sprites and 18 environments; no regeneration. Preserve relative defeat height.

Full local suite: 146 tests, 134 pass, 12 baseline failures also reproduced before the change (11 existing save/summoning/idle/repeat/normalization cases and one local art-coverage case); dependency installation unavailable offline. No new failing tests. See [equipment-questionnaire.md](equipment-questionnaire.md) for all remaining choices.


## Approved follow-up
- [x] Campaign gear drop chance 20%, conditional starter/named 90/10; base rarity only.
- [x] Paid Forge upgrade and an independent 10–100 item-level cap; chapter determines campaign drop level.
- [x] Bulk dismantling with rarity filters, protected items, aggregate rewards and confirmation.
- [x] Rotating Boss challenges and first-clear/daily limits, with provisional three shared farming claims/day. Ten fixed tiers; first clear triples reward.
- [x] 118 recovered assets imported (100 combat poses and 18 backgrounds), geometry and coverage tested.
- [ ] Browser visual QA, especially Boss HUD, collapsed sprite anchoring and new Forge interactions.
- [ ] Confirm provisional cap curve, Boss daily allowance, reward amounts and difficulty balance.
- [x] Generate and integrate all nine material, stat and utility icons from prompts 198–206.
- [x] Forge item-level caps 10–100, item leveling with cost preview, and campaign item levels equal to chapter.
- [ ] Balance item-level upgrade costs and non-campaign acquisition levels; browser/economic QA.
- Local tests: 152 total, 140 passing, 12 baseline failures; no new failures. New clarified mechanics, artwork coverage and relative geometry have six new tests.


### Current campaign and workforce follow-up — 2026-12-22
- [x] Chapter 1 revised 1/2/3-enemy progression; all ten chapters and rotation have regression coverage.
- [x] First clears retain 10 Account XP and five Building Supplies.
- [x] Ten round workplace icons, Building Supplies, team, item level, enhancement, crafting and skill-upgrade icons generated and integrated (16 × 256×256 WebP).
- [x] Additional workspace cards use their building role rather than a generic placeholder; locked workplaces cannot be staffed.
- [x] Shared building upgrade panel shows actual requirements and benefits; workers excluded from expeditions in both directions.
- [x] Forge preferred workplace detection uses canonical roster names and accrual stops while locked.
- [ ] Other production systems, Lighthouse energy management, expedition rewards and final encounter balance still require implementation/verification.
- [ ] Browser visual QA and complete fresh-account playthrough.


### Premium currency and workforce design follow-up
- [x] Generate and register Starseals (formerly Aethermarks): distinct cosmic icon, 256×256 transparent WebP.
- [ ] Implement premium currency acquisition and spending once approved.
- [ ] Review the proposed workforce production revision in game-design.md before implementing those outputs and caps.

## Sprite and summoning backlog — 2026-12-22

- [x] Audit the 802 bundled images on main against current enemy, equipment,
  resource, combat and summon presentations; separate implementation from art.
- [x] Write the five 3x3 enemy ability atlas prompts (45 individual icons,
  25 Basic / 15 Ultimate / 5 Boss passive), the shared banner replacement
  and optional status/passive prompts in [prompting.txt](prompting.txt).
- [x] Generate and integrate the 45 enemy ability icons with reusable skill
  presentation in Bestiary, campaign, Boss details and Combat Lab; test paths.
- [ ] Replace the Introduction/Permanent image with a shared simplified
  cel-shaded hero ensemble (five S-rank focal characters, five smaller
  proposed A-rank supporting characters). Keep UI text and frames separate.
- [ ] Share data-driven art and controls across banners; correct permanent
  display of introductory milestones; keep current summon rules intact.
- [ ] Finalize special banner cast, odds, currency, guarantee and carryover;
  then complete its individual artwork prompt and implementation. No
  expiration in the prototype.
- [ ] Resolve the three new status icon fallbacks with existing stat icons
  first; optionally generate the compact four-icon utility sheet.
- [ ] Verify asset coverage and actual usage, plus browser visual QA:
  poses, VFX, Boss HUD, environments, reward art, responsive banners.
- [ ] Wire already-generated workforce, economy, special scroll, Starseals,
  and companion/branding assets when the associated systems are ready.
- [ ] Review future artwork only when new mechanics require it, rather than
  generating duplicate assets.

See [sprite-audit.md](sprite-audit.md) for counts, reuse candidates and
deferred work. No images generated in this pass.

## Enemy abilities and battle HUD — 2026-12-22

- [x] Generate five 3×3 enemy ability sheets (nine per Aspect); crop and
  export 45 individual transparent 256×256 WebP icons. Keep compact source
  atlas exports and the row-major filename manifest in docs/artwork.
- [x] Extend the shared skill artwork resolver and ability strip to canonical
  creatures and normalized combat instances. Show the icons in Bestiary,
  campaign enemy wave preview, Boss details, Combat Lab, and battle rails.
- [x] Add left allied and right enemy roster panels with fixed formation
  slots, portrait, live Health/Ultimate meters, Basic/Ultimate/passive icons,
  acting highlight, and defeated appearance. Regular enemies have no gauge.
  The sixth slot is reserved for companions on each side; stocked demo shows
  a non-combat preview companion, new accounts and enemy side remain empty.
- [x] Add an Aspect-accented Ultimate pose cut-in inside the battlefield;
  use the active playback plan across all attack beats (including multi-hit
  and bounce); no additional simulation delay, removed at action end.
  Reduced motion keeps a static cut-in; speed and pause remain synchronized.
- [x] Regression coverage for canonical icon paths, slot ordering, defeated
  units, enemy Ultimate identity, action timing and reduced motion.
- [ ] Browser visual QA on desktop/mobile, all five Aspects, large bosses,
  responsive rails, cut-in art crop, and skill tooltip visibility.
- [ ] Companion combat assignment/stats remain deferred until designed.

## Regression reconciliation — 2026-12-22

- [x] Reconcile the thirteen pre-existing failing tests with current prototype rules. Keep all tests: valid Forge prerequisites, cumulative leveling cost and material investment, configurable hero ceiling, fresh profile migration, pity and canonical tutorial summons, and first-clear versus repeat campaign rewards.
- [x] Initialize canonical save fields for hero ranks/fragments, chapter progress and manual building unlocks; prevent resource-discovery leakage when resetting to a fresh scenario.
- [x] Verify save round trips, purchase rejection, canonical summon identities and first-clear-only account rewards. No balance or artwork changes.

### Quest runtime and account HUD
- Connected five daily and ten weekly objectives to successful gameplay actions, with UTC daily/Monday resets, 100 Starseals per claim and permanent repeatable achievement tiers. Legacy preview claims are not carried forward. Existing summons and unique stage clears seed lifetime counters.
- Account XP HUD now displays actual progress; repeat campaign clears grant 2 XP. Starseals replace Wisps in the currency HUD, with 32px icons.
- Manual and automated regression verification pending; quest targets and reward economy provisional.

- Revised recurring quests: automatic completion contributes to five 20% reward milestones; daily final reward 100 Starseals, weekly 500. Achievements use revised uncapped increments, actual hero/equipment level gains and capped collected idle minutes. Welcome gift becomes available after 1-2, with mailbox hint and one-time 500 Aether + 3 Scrolls claim. Verification pending.

## Pose calibration follow-up
Pip Ultimate and paired defeat use a provisional 0.75 runtime scale correction based on playtest screenshots. Audit script supports --contact-sheets and --corrections JSON; all other anatomical calibrations and browser verification remain pending. No source artwork changed.

- Combat Lab: seeded visual playback via the shared battle screen, selectable battlefield, preserved setup/results, no campaign rewards or discovery writes. Browser and regression verification pending.

- Visual audit of 125 uploaded hero combat poses: 50 new explicit calibration entries across 19 heroes; existing six ultimate corrections retained. Estimates based on contact sheets, not automated landmark detection. Enemy artwork audit and browser verification pending.

- Battle roster rails overlay battlefield edges on wide screens; training prototype heading removed; shared building upgrade panel moved to dedicated final tab after Workspaces. Browser verification pending.

- HUD: claimable daily/weekly reward and achievement-entry counts, mailbox unclaimed gift indicator independent of unread state, empty mailbox state and disabled locked Quests shortcut. Completed activity indicators and browser verification remain pending.

- Shared passive production: Hero Hall 120 Aether/h and Archive 6 Wisps/h (provisional), Spirit Sanctuary 15 Feed/h; saved fractional storage, 12h cap, workforce modifiers, manual collection. Sanctuary overview shows live rates and stored quantities including Forge. Expedition Energy regenerates every 30 minutes at baseline, dispatch costs one (provisional), Lighthouse adds 20% rate per effective workspace (provisional). Regression/build/browser checks pending; other workforce services and expedition rewards remain incomplete.

- Resource catalogue acquisition/use metadata refreshed; deterministic workforce/energy regression tests added (execution pending); minor redundant arena CSS removed. Feature/tab unlock rules awaiting player questionnaire; basic functionality and building upgrade tabs available on building unlock, Expeditions proposed after 4-10.

## Feature unlock progression
Basic tabs and building upgrades open with their building. Tutorial gift claim unlocks Summoning History and Workspaces, Forge Salvage and Harbour Workspaces. Clear 1-5: Hero Equipment; 1-10: Hero Skills and Forge Crafting; 2-10: Forge Enhancement (including item leveling); 3-10: Archive Reference; 4-10: Expeditions; 5-10: Boss Challenges and Forge Rarity Upgrade. Endless Descent, Aspect Towers, Harbour Events and Laboratory Conversion remain locked in fresh saves. Demo bypass retained. Shared featureAccess gates navigation and reducer actions; existing expedition claims remain accessible at reducer level to preserve earned rewards. Regression tests added; execution and browser QA pending.

- Quality checks workflow added (npm ci, test, build, lint). Initial run: 160/174 tests passed, build passed, 9 lint errors. Follow-up run 51171616238: tests and build passed; final lint verification pending. Fixed feature guards, energy mutation on unrelated actions, save normalization and outdated assertions. Browser QA and progression-aware quests remain pending.

- Previous quality run 51171787842 passed tests, build and lint. Progression-aware daily/weekly objectives use feature gates and persist the selected objectives once progress is recorded; locked objectives become cumulative campaign wins. New regression checks pending CI; browser QA pending.

- Quality run 51172317557 passed. Quest snapshots now validate canonical slots, goals and claim IDs; building eligibility checks all unlocked buildings and account gates. Added malformed-save and UTC reset tests. Economy audit: crafting ignores rarity; expedition claims remove dispatch without paying rewards; prototype expedition durations 45–90 seconds; Laboratory ignores workforce; Summoning Hall and Shrine outputs undecided. Crafting multipliers and expedition reward quantities require approval. Further quest diversity and affordability review pending.

- Approved economy: linear building supplies 10×current level; Rare crafting ×10 Aether ×5 materials, crafting level highest cleared chapter (implemented, CI pending). Pending: six expedition durations 15m–8h all cost 1 energy, approved reward tables and bonus 10% +10pp extra hero +5pp effective Harbour workspace capped 75%, bonus 50%; scrolls 1/24h no daily ceiling; Shrine C/B/A/S 2/1/.5/.25 fragments/h capped 100/day; Archive selectable manuals; Laboratory approved pool; Conservatory +20% growth speed per effective workspace.

- Expedition durations and selectable reward packages, dispatch hero limits, persisted bonus and atomic claims implemented; legacy destinations mapped to new packages. Summoning Hall passive scroll output added; UI and CI verification pending.

- Run 51179177192: 185/187 tests, build/lint passed. Updated legacy expedition timer assertion, separate duration/resource selectors, fractional passive collection carry and no-op guard, Sanctuary fractional collection display and scroll regression. Shrine, Archive and Laboratory redesign pending; follow-up CI pending.

- Shared selectable production ledger, Shrine fragments, Archive manuals and Laboratory pool connected to Sanctuary and building workspaces. Legacy Laboratory timer migration, full rate-table confirmation and regression verification pending.

- Conservatory persistent plots, stock, hourly market and atomic resource sales implemented; workforce growth +20% per effective workspace, settling progress before rate changes. Current-save validation retained; obsolete profile migration removed. CI and broader legacy cleanup pending.

- CI #84: 191 tests passed, build and lint passed. Removed obsolete expedition aliases, Laboratory reducer and save field; updated current expedition test IDs and crop descriptions. Added midnight and settled crop growth tests. Follow-up CI pending; full repository compatibility and economy audit not complete.

- Quality checks run #84 passed. Current expedition identifiers and selectable Laboratory reducer replace obsolete compatibility paths. Current-version saves remain validated. Production collection rejects unsafe balances and backwards timestamps; visible Laboratory persistence/delivery tasks marked complete. Economy QA remains ongoing.

- CI #94 verified: 193/193 tests, build and lint passed. Reviewed ten workforce definitions and production/reducer paths; corrected stale descriptions, guarded passive balance overflow, added actual assignment reducer crop regression. Follow-up CI and full browser/economy audit remain open.

- CI #104: 196 tests passed. Added seeded fresh-account campaign simulation for four activity profiles and all C-rank starters; first execution and full economy coverage pending.

- CI #111: 196 tests, build and lint passed. Simulation #2 returned 1,000 scenarios; median stages at day 1 active/moderate/balanced/idle: 50/50/20/5; all finished by day 14. Results provisional: attempt budget excludes repeat farming, blocked breakthrough counts are retries, and simulation stops at chapter 5. Validate simulation fidelity before balance changes.

- Simulation comparison: baseline and chapter ramp variants, repeat farming charged against attempt budgets, post-chapter-5 farming, combat clock totals, resource-specific breakthrough shortages and representative traces added; comparative CI pending. No live balance changes.

- CI #117 verified 196/196 tests, build and lint passed. Comparative run #4 still in progress (391/2000 records observed); baseline day-one median stages 50/50/20/5, active median Aether 243904 and 75 equipment. No experimental results verified; no live balance changes.

- Comparative run #4: 591 unique records observed, still running without reported errors. Baseline day-seven active median Aether 1874219, equipment 504, repeat victories 2470; ramp results not available. Retain live balance pending complete comparison and real playtests.

- Comparative #4 cancelled after 800 unique baseline records (days 1, 3, 7, 14 complete); all 200 accounts cleared chapter 5 by day 14. Active median Aether 3943721, gear 999, repeat wins 4990. No ramp results. New workflow limited to 200 three-day scenarios (2 variants, 4 profiles, 5 heroes, 5 seeds). Live balance unchanged.

- Simulation #5 completed 200 unique records; CI #122 passed 196 tests/build/lint. Baseline/ramp identical progression and economy aggregates, but trace confirms tutorial enemy Power 18 vs 15.3 and damage 19 vs 16. Difficulty affects combat duration; no live balance changes approved. Retain 200-scenario batches.

- Simulation-only approval: compare baseline against 10% compound enemy level growth replacing 3% linear growth, tutorial offence 85%, repeat resource reward reduction toward 20%, repeat gear thinning toward 10%, idle Aether +25%. Target active day-one median 25 stages; 200 one-day scenarios. No live balance changes; experimental reward adjustments approximate and pending verification.

- Level curve run 51200714916: 200 unique results; active/moderate/balanced/idle median stages 37/34/20/5 vs baseline 50/50/20/5. Tutorial failures unchanged; active spikes 3-10 and 5-4. CI 196 tests passed. Exact optional simulation reward policy replaces post-hoc adjustments; rerun pending. Live defaults unchanged.

- Exact policy run 51201624501 verified 200 unique records; CI 196 passed. Compound median stages 37/34/20/5. Added configurable polynomial comparison, unchanged-team retry avoidance, endpoint idle collection, optional idle XP +25%, and policy isolation regression. New 200 three-day comparison pending; passive building/expedition bonuses and day-one checkpoint still pending. Live defaults unchanged.

- Run 51202593369: 200 unique records; CI 197 passed. Three-day compound medians 35/34/34/15 vs polynomial 24/24/23/15; polynomial wall 3-5. Refined coefficients, daily checkpoints, optional basic passive and expedition bonuses, expedition simulation and idle isolation test committed; verification pending. Selectable production/Forge bonuses not covered; no live balance changes.

### Pre-deployment playtest correction

- Implemented chapter wave policy: chapter 1 has one wave, chapter 2 has two, and chapters 3 onward have three. Enemy counts per wave, stats and reward definitions are unchanged. Regression coverage added; CI and fresh-account playtesting must verify the correction.
- Vite relative base configured for GitHub Pages subdirectory hosting; deployed browser smoke test remains pending.

- Formation progression: F1 initially, F2 after 1-5, B1 after 1-10, B2 after 4-10, B3 after 7-15. State assignment and save normalization implemented; visual locks, combat entry enforcement and CI verification pending. Demo scenario exempt.

## Verification sequence

See [verification roadmap](verification-roadmap.md) for V01–V12 acceptance criteria, evidence and dependencies. Previous campaign simulations are outdated after wave and formation changes.

### Tutorial accessibility evidence

Baseline a818004: 202 tests, build and lint passed (run 51344822352). 100 starting scenarios: stages 1–3 100%, stage 4 86%, stage 5 20%; only Pip cleared 1-5. No compatible equipment equipped by 1-3; no XP wisps after 1-2. Guaranteed Common reward and 200-scenario C/B comparison committed; new CI pending.


### Campaign comparison verification

Campaign comparison b332c0a: run 51357435443 completed 200/200 through 2-10, zero defeats, both encounter variants 100%; quality run 51357435499 passed 202 tests, build and lint. Equipment assignment after 1-3 verified 200/200. Timing and shared preparation policy limit interpretation; e86e53e adds combat elapsed time, stage/formation records and profile preparation cadence; rerun pending. No live encounter change.


## Expanded campaign simulation

Verified 228c98d: run 51358378059, 200 scenarios, 100 reached 10-15; active and optimizer all completed without progression defeats. Beginner 1-5 live 76%, elite 96%. Quality run 51358378117 passed 202 tests, build and lint. Ten seeded profiles committed in d6ed2aa; expanded 30-day verification pending. No live balancing changes.


## Thirty-day simulation verification

Run 51361464646 verified: population 174/200 final clears; paired live 87/100, elite 95/100. Active day-one upper median 100, optimizer 125; beginner live paired 4/10, elite 8/10. Favourite-hero population 16,740 repeat wins. Quality run 51361502401 passed 202 tests, build and lint. a33e6f0 separates estimated animation time from initiative and bounds recovery farming; rerun pending. No live balancing changes.


## F00 — Campaign and renewable equipment

Campaign stages are one-time victories; failed attempts may be retried. Crafting unlocks after 1-4; instant random, slot and exact recipes. Forge produces Alloy and Fibre at provisional 6/hour each before workforce modifiers, with 12-hour storage. Expeditions unlock after 2-10; reward pools include materials, Aether, XP, scrolls and Starseals; guaranteed Common gear for C/B and Uncommon for A/S is the approved design. Explicit ranks: C 15–30 min, B 60 min, A 120–240 min, S 480 min. Primary resource guaranteed; each additional resource rolls independently at 35%, followed by one shared bonus roll. Claim reveals deterministic equipment identity and rarity. Values provisional; browser verification pending. Simulator no longer farms cleared stages; simulation workflow manual only. Storage expansion by account level deferred.


## F02 — Trading Post

A new Sanctuary building, Trading Post, provides gameplay-only spending of Aether and Starseals. Daily limited stock: basic resources and consumables. Weekly limited stock: basic and progression materials. Monthly limited stock: important rewards such as hero shards and special summoning scrolls. Approved: unlock after 1-5; fixed recurring catalogue; resets at 00:00 UTC (Monday weekly, first day monthly); monthly shards target a selected owned hero; building upgrades unlock additional offers. The 14 implemented offers have approved prices, quantities and level gates; special scroll mechanics remain unresolved. Persist purchases by offer and period; validate currency, stock and grants atomically in the reducer. Reuse shared resource icons, tooltips, reward displays and building modal components. No real-money purchases. Building placement and artwork pending.


Trading Post catalogue approved at 100% prices: daily wisps 5/500 Aether (5 purchases), alloy and fibre 5/400 each (3 each), dust 10/600 (3), feed 10/500 (3, level 3). Weekly supplies 10/2500 (3), tomes 2/3000 (3, level 2), scroll 1/100 Starseals (5). Monthly 10 shards per purchase, C/B/A/S prices 100/150/250/400 Starseals, five shared purchases per original rank, building levels 1/2/3/4. Weekly breakthrough materials and manuals implemented at approved prices (100/75 Starseals), quantities (5/3), shared limits (3 each), gates (2/3). Special Summoning Scrolls are developer-grantable; special banners and normal acquisition deferred. Reducer, save normalization, town marker and stock tabs implemented; cumulative CI #281 passed.


### Conservatory, Trading Post and Forge — implementation checkpoint

Conservatory: six persistent plots, unlocked at building levels 1/2/4/6/8/10. Base growth: Moonleaf 5m, Glass Orchid 10m, Tide Reed 15m, Sunroot 30m. Collect All harvests mature crops; Replant All restores remembered crops in empty unlocked plots. Legacy planted crops remain harvestable. Existing yields and market values unchanged.

Trading Post: 14 approved offers implemented; monthly full stock costs 4,500 Starseals. Responsive reward cards and original-rank owned hero selection implemented. Weekly selection implemented: five tier-I Aspect materials for 100 Starseals (3/week, level 2), or three Volume I attribute manuals for 75 Starseals (3/week, level 3), shared stock per offer. Weekly Starseal maximum 1,025. Special Summoning Scrolls are developer-grantable; special banners and normal acquisition deferred. Unlock/upgrade/save integration tests committed in b0a6478; their CI result and final visual review pending.

Forge: Alloy/Fibre production sprites, shared equipment identity, rich effect descriptions and crafting resource tooltips implemented. Forge detail workflow #275 and cumulative workflow #281 passed; remaining navigation and control styling pending. F03 remains gated on Trading Post verification.

F02 approved catalogue verification passed workflows #294 and #298. F03 started: Lighthouse storage and regeneration countdown implemented; energy and developer scroll regression tests pending CI.

## Mandatory onboarding — December 24 update

The fresh-account sequence is first summon, 1-1, second summon, 1-2, Keeper's Gift, 1-3, compatible starter weapon crafting and equipping, 1-4, experience-item leveling, 1-5 and second Campaign slot assignment. Persistent tutorial milestones govern guidance and default combat mode; explicit combat preferences are preserved. Weapon crafting requires an owned hero of the matching attribute. During crafting onboarding only exact compatible starter weapons are offered; named recipes require 5-10 and discovery. Stranded crafting saves receive a one-time affordability top-up during normalization. Playground header tools remain accessible during tutorial guidance.

Verification: workflow #353 passed compatibility, recovery and milestone tests. Full reducer playthrough test added in 49e5afa; CI and browser interaction verification pending. Mandatory onboarding is not signed off.

Next phase (deferred until verification): optional persistent contextual building introductions, starting with planting/harvesting in the Conservatory and manual production in the Grand Archive, then other buildings at existing unlock milestones. These should not impose additional mandatory navigation restrictions.

## New-user experience development priorities

Prioritize the first hour and independent playtesting. Existing unfinished tasks remain in the backlog.

- **UX01: Mandatory onboarding reliability.**
- **UX02: Combat satisfaction and presentation.**
- **UX03: Contextual building introductions.**
- **UX04: Hero progression clarity.**
- **UX05: Shared rewards, inventory and item tooltips.**
- **UX06: Quests and first-hour progression.**
- **UX07: Idle progression and returning-player experience.**
- **UX08: Sanctuary atmosphere and visual polish.**

UX01: Experience guarantee and recovery passed workflow #361; dedicated regression tests added in 92ba16e. Browser navigation and playground tool sign-off remain pending. UX02 follows with existing assets: attack impact, Ultimate anticipation, reaction feedback, viewport fit and victory presentation. Preserve gameplay values.

UX01 automated quality workflows #362 and #366 passed, including experience recovery regressions. Browser sign-off remains outstanding. UX02 presentation batch 1bb7b53 / 09a8d77 adds playback-driven hit flashes, recoil, reaction readability, target markers, cut-in entrance, manual panel sizing and victory reward spacing. CI and visual QA pending; no combat mechanics changed.

UX02 deterministic feedback checks passed #375. Final viewport and simultaneous feedback polish remain open. UX03 optional contextual introductions now persist Conservatory planting/harvesting and Grand Archive selectable production/collection, with dismissal and migration. They appear on visiting unlocked buildings after mandatory onboarding; no navigation gates. CI and browser checks pending.

December 24: #383 showed all five C starters lost 1-5 in 20/20 retained-starter trials each. Candidate 1-5 stat multiplier 0.4 instead of 2/3; other stages unchanged. Campaign Hollow/Radiant restricted to chapter 4/5 elites at stages 5/10. Team introduction after Keeper's Gift added. UX03 initialization mismatch fixed. CI and browser QA pending; turn order, mailbox and summon polish outstanding.

Stage 1-4 scaling restored to 2/3; 1-5 remains 0.4. #401 failed strict tutorial accessibility. Isolated A/B/C/D comparison added in 686e925 (200 focused cases); results pending. Five projected combat order portraits integrated; visual QA pending.

A/B/C/D tutorial comparison #409: 45/50, 50/50, 45/50, 45/50 respectively. Neri B wins 5/5 at 1-4 and 1-5; mean remaining HP at 1-4 is 126.2. No live adoption approved. 100-seed validation added in 2b8ad6f. Desktop viewport overlay layout in 8e16645 requires browser QA.

Neri configuration B approved and adopted after 100/100 experimental victories; minimum HP 30.8 at 1-4 and 581.4 at 1-5. Mailbox grid and single summon sizing implemented. Trading Post artwork absent from building assets. CI/browser verification pending.

Live Neri #419: 20/20 retained starter victories at 1-5. #424 and #428 fail only stale AoE fixture expectations: 110 × 100/150 rounds to 73 per target, 365 per five-target action. Historical Neri test inputs pinned; browser QA pending. Required artwork: src/assets/buildings/trading-post.webp.

Combat screenshot follow-up: forecast uses resolved pending action state; floating header, centered roster rails, wave/turn counter, SVG target marker, vertical manual skills and neutral queue panel. Footer removed; results remain reopenable. Browser recheck pending.

First combat guide: fresh stage 1-1 pauses before playback until the player acknowledges formation, targeting, Aspect chart, Speed, action forecast, Ultimate gauge, shields, statuses and controls. Acknowledgement persists in tutorial state; previously cleared accounts skip it. Compact Ultimate banner and stronger control contrast; regression and browser verification tracked separately.

UX05 batch 1: shared portal tooltips with viewport positioning; hero-specific inventory shards project heroes.fragments; duplicate display uses existing economy C/B/A/S 10/25/50/100. No balance or save schema changes. Browser verification pending.

UX04 batch 2: visual compatible equipment selector reuses Forge item cards and equipment details, previews full loadout stats and set bonuses, confirms transfers and unequips through existing reducer. Batch 1 CI #432 passed; batch 2 browser verification pending.

### Artwork integration checkpoint — 2026-12-26
Uploaded Trading Post, expedition, progression, result, quest and summoning art connected to existing interfaces; dedicated boss challenge arenas use central rear B2. Generic expedition art assigned deterministically by primary resource for presentation only. Returning-player reward emblem reserved until that feature exists. No reward or stat changes. Visual alignment and ritual layering require browser QA.

### Developer visual testing
Latest requested feedback sequence: six artwork screens, isolated demo context with no persistent dispatch, held ritual and paused boss encounter. Compact controller and F7/F8/F9 shortcuts. Browser screenshot verification pending.

### Visual testing phase — 2026-12-27
- VT01 — Visual testing infrastructure
- VT02 — Shared UI consistency
- VT03 — Hero management
- VT04 — Combat presentation
- VT05 — Summoning experience
- VT06 — Sanctuary and buildings
- VT07 — Economy and inventory
- VT08 — Activities and production
- VT09 — Player experience
- VT10 — Final visual consistency
Six user screenshots confirm navigation, Trading Post art, expedition art, enhancement icons, ritual layering and Verdant B2 boss placement. Named archived and latest suites, fixed demo clock, preview fixtures and fully hidden controller implemented. First density/contrast pass, ritual sizing and boss HUD adjustments implemented. Friendly HUD overlap, expedition reward definitions, developer-control gating and per-arena alignment remain open. No balance changes. Browser verification pending; equipment replacement fixture requires further validation.

### VT02/03 follow-up
Ten screenshot review: reward display now adapts expedition quantity to amount; skill gate text derives from upgradeLevels. Desktop shop grid, overview surface and ritual skip contrast adjusted. Persistent expedition board is not connected to the reducer yet; equipment fixture, isolation and combat HUD remain open. Browser verification pending.

### VT04 preview implementation
Registered sixteen steps and archived VT02/03. Extracted deterministic fixture factory and bounded real playback frame search; unavailable frames are explicitly reported. Fixed fresh locked-Harbour save normalization regression. Browser validation, full Harbour integration, targeting fixture and boss support layout remain open.

VT04 screenshot review (16/16 reached): normal formation, projectile, Ultimate and Soulbloom presentation verified. All five boss environments and boss anchors visible; support occupancy and overlapping HUDs remain unverified/unresolved. Harbour still uses legacy selectors; equipment selector did not open; progression disabled reasons missing; victory lacks rewards. Manual fixture now seeks a friendly decision; melee fixture seeks near end of approach. Both require visual recheck. Result fixtures need representative combat statistics.


### VT05.1 — screenshot review follow-up
- Trading Post: separate artwork and quantity from labels, responsive cards, compact balances; verify all tabs and purchase states visually. Reset countdown and dedicated material selectors remain open.
- Expeditions: verify persistent offer board integration rather than legacy dropdowns.
- Equipment: compact inventory, equipped markers, rarity and attribute icons.
- Training: compact breakthrough tiers, gate explanations, material counts, promotion preview, formatted quantities; reconcile canonical level gates.
- Skills: compact eight-node tracks; no invented coefficients or costs.
- Summoning: capture ritual phases, rarity, single/ten pulls and duplicates.
- Combat: resolve sprite overlap, hover nameplates, ground anchors, truncated names and developer controls; verify targeting and melee impact.
- Sanctuary: preserve artwork; distinguish unavailable fixtures from successful captures.
- Hollow supports and victory fixtures unavailable; defeat renders but contribution data needs representative validation. Do not mark these verified.
- Dedicated trading-post suite registered; visual confirmation and regression checks pending.


### VT04.1 fixture follow-up
User confirmed all eight VT05.1 steps open. VT04.1 #9 and #12 previously unavailable: registered preview-only boss support formation and enabled engine-driven victory; defeat fixture also adjusted. Pending CI and screenshot confirmation; support composition and weakened result encounters are synthetic preview choices, not live balance or representative contribution validation. Other visual findings remain open.


### VT05.1.1 combined screenshot review
User supplied VT04.1 #1–13 and VT05.1 #1–7; upgrade #8 pending. All VT04.1 fixtures render. CI #458 failed stale suite-count assertion; build and lint passed. Test corrected in 7210157; new CI pending. Priority next: compact weekly material selector modal and UTC reset countdown, preserve all 14 offers. Monthly selector is inline and single-hero fixture; improve modal and multi-hero coverage. Daily locked/poor/sold-out states visually present. Workspace dropdown/contrast deferred. Expedition fixture shows legacy dropdowns; investigate live vs fixture integration. Equipment missing Magic icons; training needs gate explanations, formatted quantities and promotion preview. Canonical design confirms prototype cap 180, 18 breakthroughs and 20-level node gates; do not revert. Skill tracks preview-only; coefficients unapproved. Ritual animation/results unverified. Combat overlaps, nameplate visibility, clipped boss sidebar, manual cards and melee impact fixture deferred. Victory five damage/no rewards and defeat zero contribution are synthetic and not representative; improve isolated engine-driven fixtures. No live balance changes. Browser and purchase behavior verification pending.


### VT05.1.2 — Weekly selectors and reset countdown
Baseline 4164b0d CI passed (52134758172). Reviewed final upgrade fixture: level 1→2, sufficient Aether, missing supplies and account level; defer shared upgrade benefit/requirement presentation. Weekly material choices now use existing Modal; selection remains separate from purchase. UTC countdown uses existing playground clock and next daily/Monday/month boundary. All 14 offer definitions and transaction logic unchanged. Added reset and shared selection stock tests; Trading Post suite expanded to 10 fixtures (new #9 breakthrough and #10 manual dialogs). CI verified on ffdb795: run 52135110284, quality job 161210742780; 258/258 tests passed, zero failures or skips, production build and lint passed. Both new shop regression tests and expanded fixture registration passed. Visual approval remains pending screenshots #1, #2, #3, #9 and #10; no screenshots attached to verification request. Do not advance to VT05.1.3. Monthly selector and unrelated systems deferred.


### VT05.1.2 — Material selector visual correction
Five screenshots received: Daily, Weekly and Monthly stock layouts and countdowns accepted for this batch; both material dialogs exhibit overflowing labels. Commit 80d4671 replaces roster grid with responsive auto-fit material grid and vertically stacked wrapping labels. No economy or transaction changes. Baseline 221fff7 CI passed (52135477987). Fresh CI and corrected dialog screenshots #9/#10 required before closing VT05.1.2. Monthly shard icon polish remains deferred; do not advance to VT05.1.3.


### VT05.1.2 closure / VT06 building layout consistency
VT05.1.2 closed: corrected screenshots #9/#10 show readable centered choices without overlap; CI 52141459153 on 00e9531 passed. Economy unchanged. VT06 redefined per user feedback: shared intro banner for every building, interior artwork scoped to banner rather than workspace, preserve functional tabs and gameplay. Implementation 3d6295e; active visual suite replaced with eleven building layout fixtures in 4685d3e. Historical fixtures retained for regression coverage; outstanding VT04 combat/progression and VT05 monthly/workspace polish remain deferred, not resolved. New CI and visual confirmation pending.


### VT06 closure and detailed building verification
VT06 shared layout closed: CI 52142274628 passed on 61fef49; all eleven supplied screenshots show distinct interior banners and clean workspaces. Feature-specific summoning and expedition artwork retained. Detailed suites replace completed overview in active registry (d9d5a1c). For every tab below verify correct navigation, readable layout, controls, empty/locked states and gameplay preservation; capture screenshots and resolve defects before closing each suite.
- [x] VT06.1 Hero Hall — **done** (9 screens). Roster, Teams, Workspaces, Upgrade, Overview, Skills, Training, Equipment and mailbox regression.
- [x] VT06.2 Summoning Hall — **done** (7 screens). Banners, History, Rates, Workspaces, Upgrade, final intro batch and permanent banner.
- [x] VT06.3 Forge / Armory — **done** (7 screens). All seven Forge tabs, common requirements and compact enhancement/salvage interactions.
- [x] VT06.4 Conservatory — **done** (5 screens). Garden, Market, Stock, Workspaces, Upgrade; review crop states, timers and prices.
- [x] VT06.5 Harbour — **done** (8 screens). Expedition board, dispatch, active/ready rewards, bosses and workforce/upgrade fixtures.
- [x] VT06.6 Lighthouse — **done** (4 screens). Beacon, Records, Workspaces, Upgrade; distinct current-state screens.
- [x] VT06.7 Grand Archive — **done** (14 screens). Explicit user approval; Catalogue categories, Bestiary, Discoveries, Reference including Reactions, Workspaces and Upgrade.
- [x] VT06.8 Alchemical Laboratory — **done** (4 screens). Four updated screenshots reviewed: honest planned Conversion, paused outputs, mixed workspaces, output and upgrade benefits.
- [x] VT06.9 Spirit Sanctuary — **done** (4 screens). Companion cards/details and level-up preview compacted; acquisition/abilities/persistent development still deferred.
- [x] VT06.10 Shrine — **done** (4 screens). Identity-specific shard art, clear spend/receive quantities, cap-safe rate display, workspaces and upgrade.
- [x] VT06.11 Trading Post — **done** (5 screens). Selected hero shard art, explicit buy buttons, aligned balances, merchant icon fallback; unchanged stock and prices.
- [x] VT06.12 Profile, inventory, mailbox and settings — **desktop review done** (10 screens). Profile, inventory grid/shards/equipment list, unread/claimed mailbox, all four settings tabs.
- [x] VT06.13 Sanctuary, quests and events — **desktop review done** (7 screens). Town HUD, Sanctuary overview and Shrine target, daily/weekly/achievements, Events.
Desktop screenshot review closed (VT06.1–VT06.13); global UI corrections implemented. Responsive review remains separate. No gameplay changes.


#### VT06.1 Hero Hall — implementation review
- Baseline 4191436 quality checks run 52142903216 passed; all eight screenshot navigation steps confirmed visually.
- Roster: larger bounded cards, collection heading, grouped controls, current-rank filter and no misleading initial selection.
- Teams: two-front/three-back formation with portraits; existing drag/drop, selectors and preset dispatch retained.
- Workspaces and Upgrade: bounded content width; explicit resource affordability.
- Overview: canonical level cap, accurate manual/auto and enhancement wording.
- Skills: explicit preview-only limitation; existing preview behavior retained.
- Training: next breakthrough gate and rank transition displayed; enhancement costs and gates unchanged.
- Equipment: equipped slot count and informative empty state.
- Post-change CI: PASS at 934adeb (Quality checks #490, run 52143826217).
- Pending: fresh screenshots and interaction checks (including promoted rank filtering, drag/drop, staffed workspace, funded upgrade, skill preview and equipment assignment). Do not close VT06.1 or advance to VT06.2 until verified. No intended gameplay or economy changes.

#### VT06.1 — Nine-screen visual refinement (2026-12-27)
- Baseline main ac2da99 quality run 52144010653 and source 934adeb run 52143826217 succeeded.
- Reviewed eight Hero Hall screenshots and mailbox regression. Formation now reuses RosterHeroCard beside the filterable roster, with slot selection, assignment/removal and original preset dispatch/order; roster card presentation retained.
- Overview: five damage bonuses followed by five corresponding resistances. Skills: compact connected eight-node tracks and detailed tooltips; previews remain non-gameplay. Training and building upgrades: shared sprite/name/owned-required resource renderer. Workspace: compact production summary, shared staffed hero presentation and four-slot unlock display. Equipment: 2×2 loadout beside bonuses and sets.
- Mailbox: no dedicated backdrop in asset inventory. Existing Grand Archive interior reused for the header, lighter town dimming scoped to mailbox, original claim/read mechanics retained. Proposed reusable UI decorations and mailbox banner documented in docs/prompting.txt; no newly generated artwork.
- Active VT06.1 suite: retain original eight Hero Hall screens, add ninth mailbox regression. Teams full roster, workspaces mixed states, Skills mixed nodes and Equipment populated fixture are isolated review-only states. VT06.2 remains queued, not active.
- Gate: run CI on implementation commit; user visual review and live interactions required (including drag/drop, selector, staffed and vacant workspaces, insufficient/funded/max-level upgrades, previews, equipment transfer and mailbox claim). Do not close VT06.1 or advance to VT06.2 until approved. No gameplay, resource costs, progression, rates or save schema changes intended.

- Implementation commit 92ac924: Quality checks run 52147187122 succeeded (automated tests, production build and lint). Local focused regression run: 83 passed, including formation unlock/swap and ownership validation, equipment runtime, progression/economy, exclusive workforce and passive production, idempotent mailbox claims, and isolated visual fixtures. Follow-up hardens the locked formation UI using the authoritative milestone helper, fixes a specificity conflict in the 2×2 equipment layout, clarifies current-rate production previews, and prevents icon overflow. Re-run CI for the follow-up; screenshots and live interaction acceptance remain pending.

- Follow-up 08c2926: Quality checks run 52147509727, job 161250506671, PASS — 260/260 tests, zero failures or skips, production build and lint successful. Local focused suite 83/83 PASS. GitHub compare against ac2da99 confirms 24 changed UI, fixture, test and documentation files and no src/game changes. Existing bundle-size and runner deprecation warnings are non-blocking. VT06.1 remains OPEN: await the new nine screenshots and live interaction acceptance. VT06.2 remains queued.

#### VT06.1 — Final screenshot feedback pass (2026-12-27)
- Reviewed all nine screenshots from main 9b1c4a3; quality checks run 52147625008 succeeded. Aspect grid and mixed skill preview states visually confirmed. Remaining findings: mailbox scrim did not cover HUD and reused unrelated Archive art; sparse tabs occupied a full-screen dialog, formation controls were cut off, locked fourth workspace fell to a separate row, and breakthrough action was isolated from requirements.
- Implemented an opt-in viewport-level drawer scrim while retaining the 65px drawer clearance; mailbox uses existing read/unread mail sprite and neutral themed header (dedicated artwork still proposed, no generation). Tutorial guard accepts drawer backdrop clicks. Claim/read dispatch and rewards unchanged.
- Hero Hall sparse roster, upgrade, workforce and equipment dialogs now fit content on desktop, with overflow retained for narrow screens. Full rosters remain wide; team roster scrolls independently, shared cards retain slot mapping and selectors, removal is grouped with the existing confirm action. Four workspace cards fit side by side at large widths; breakthrough costs and action are aligned, and upgrade benefits identify unchanged workforce capacity.
- Local focused regression: 83/83 passed. No changes to gameplay engine, balancing, reducers, save schema or asset files. CI on the refinement commit and a final rendered visual/interaction check are required. VT06.1 remains open, nine screens retained; VT06.2 five-screen Summoning Hall suite remains queued.

- Refinement commit badaf4c: GitHub Quality checks run 52149629715, job 161257265795, PASS (260/260 tests, zero failures or skips; production build and lint successful). Expanded local gameplay/tutorial/fixture tests: 104/104 PASS. GitHub compare against 9b1c4a3 confirms 12 changed UI/documentation files only. New rendered screenshots and mailbox claim/read/close, team replacement/removal, workspace collection/assignment and equipment changes have not been checked in a live browser. Keep VT06.1 open and its nine-screen suite active until this final visual/interaction gate passes; VT06.2 remains queued. Existing bundle-size warning is non-blocking.

#### VT06.1 closure / VT06.2 activation (2026-12-27)
- Reviewed the final nine screenshots from main 7d69c48 (Quality checks run 52149769228 passed). Compact roster/upgrade/workspaces sizing, full team roster beside the five-slot formation with removal and confirmation controls visible, exact two-by-five Aspect attributes, independent skill tracks and aligned training requirements are visually confirmed. Mailbox now uses a neutral icon header and viewport-wide scrim (including HUD), while rewards remain readable. The dedicated mailbox artwork remains a future asset proposal, not a blocking defect.
- Final user-requested correction: 8c4300c removes the Equipment-only outer-dialog width/height override. All four hero detail tabs now use the same shared screen modal dimensions; the internal 2×2 loadout and adjacent bonus panel are unchanged. GitHub compare against 7d69c48 confirms only three CSS lines removed, no gameplay or save changes.
- Quality checks run 52156581997, job 161279548312: PASS (260/260 tests, zero failures or skips; production build and lint successful). Expanded local gameplay/fixture regression: 106/106 PASS after suite activation. Automated gameplay tests cover formation, assignment, production, upgrade affordability, preview progression, mailbox read/claim and equipment compatibility/transfer. Live interactive clickthrough and browser-measured final Equipment dimensions were not possible in this environment (Chromium binary unavailable); visual closure is based on the submitted screenshots, shared sizing source and passing automated regression checks. Manual interaction spot checks remain useful, not represented as executed.
- VT06.1 visual review is closed. Retain all nine screenshot definitions as an archived regression suite; remove them from the active developer-tool menu. VT06.2 — Summoning Hall is the first active suite with five screens: Banners, History, Rates, Workspaces, Upgrade. Banners/History/Rates use an isolated deterministic ten-pull review history with new/duplicate heroes, intro milestones and enough scrolls to exercise summon controls; normal gameplay and saves remain unchanged. Review this suite next; do not generate assets or change summon balancing.


#### VT06.2 refinement — rolling pity and Summoning Hall (2026-12-27)

- Review baseline `fa60dac`: Quality checks run 52156868395 succeeded (262 tests, build, lint). The submitted screenshots showed a stretched banner/inline pool, excessive empty space on history and upgrade, obsolete fixed 10/20 A milestones, and fractional scroll production rounded to zero.
- UI: compact tab-specific dialog sizes; dedicated banner Hero pool modal with shared RosterHeroCard and Aspect filter; clearer scroll balance, guarantees, actual next-pull probabilities, base odds, history labels and rank sprites; shared workspace/upgrade formatting exposes real fractional rates and permits banking fractional production without granting early whole scrolls.
- Gameplay: C1/B2 preserved; A countdown eight after B, rolling 10-pull A pity, first S by 25 unless earlier S, regular 100-pull S reset immediately on S. Both counters persist and carry across banners. Generator, reducer, simulator, fixture and Rates use the same rules. Existing scroll costs, rarity rates, within-rank selection, duplicate fragment quantities, tutorial gating, passive rates and 12-hour cap retained. Legacy saves migrate counters from history and known old guarantees without rerolling results. Provisional: S resets both, wins simultaneous guarantees, A guaranteed exact if S not due; preserve singles at end of intro. Confirm these and any unfinished summon requirements with user.
- Verification: focused local 51/51 passed. Full partial-checkout run: 257/267 passed; ten failures from unavailable sprite files and missing inventory presentation module; complete repository CI required. No assets generated or modified. Keep VT06.2 OPEN; retain all five screenshots. Request revised Banners, History, Rates, Workspaces, Upgrade, plus optional opened pool for visual/interaction review. Do not advance to VT06.3 pending visual approval.

- Implementation commit `304c8f7`: GitHub Quality checks run 52178273540, job 161349399627, PASS — 269/269 tests, zero failures or skips, production build and lint successful. Existing bundle-size and runner deprecation warnings are non-blocking. Complete CI supersedes the incomplete local-checkout failures. Visual/interaction approval remains pending; keep the five VT06.2 screenshots active.

#### VT06.2 confirmed rules / VT06.3 review preparation (2026-12-27)

- Baseline `4f2e670` Quality checks run 52178416136 passed. The user confirmed S resets A/S pity, A is exact when due, S wins ties; no remaining unspecified summoning requirement. Final intro pulls must offer a batch of the exact remaining amount (2–9, or the existing single button if one remains). Share a canonical batch limit in the generator UI and reducer; prohibit crossing the banner boundary and preserve tutorial singles, one Scroll per result, and atomic affordability validation.
- Both banners share the same art, title, pool, controls, rates and ordinary rules; only intro progress/onboarding and initial S guarantee differ. An early S still resets to 100 immediately; no artificial second reset at pull 25. Partial reveal results center/wrap without reserving ten tracks. Existing ten-pull layout unchanged.
- VT06.2 remains OPEN: retain original five screens and append two deterministic banner checks at 21/25 (four pulls remaining) and 25/25 (permanent, S pity 100). Visual walkthrough not yet supplied. Screenshot preview is isolated/read-only; test live summons separately.
- VT06.3 — Forge / Armory prepared for concurrent screenshot collection, not closed or visually accepted. Its existing seven steps now use deterministic review data: partially upgraded gear, equipped/locked and salvageable items, affordable Forge level-3 upgrade to 4, and level-7 staffed/vacant/locked workforce view. No new sprites or changes to Forge economy.
- Focused tests: 55/55 passed (including exact batch cost, boundary rejection, save roundtrip, permanent pulls, and fixture validity). Full repository CI required before delivery; no user screenshots yet; do not close VT06.2 or VT06.3 pending visual approval.

- Implementation commit `a9a729a`: GitHub Quality checks run 52179401682, job 161352977863, PASS — 273/273 tests, zero failures or skips, production build and lint successful. Expanded local tutorial/equipment/summoning/fixture/workforce regressions: 114/114 passed. Existing runner deprecation and bundle-size warnings are non-blocking. Both seven-screen suites are ready for user screenshots; VT06.2 remains open and VT06.3 prepared, not accepted. No assets generated or modified.


#### VT06.2 / VT06.3 screenshot review and shared production refinement (2026-12-28)

- Reviewed all fourteen user-supplied screenshots from main `7783593`. Summoning Hall shows the dedicated pool button, history using shared hero cards, live base/next-pull rates, fractional Scroll banking, compact upgrade, remaining four-pull button and permanent 100-S pity. Improve banner status contrast and distinguish new-hero badges. Keep both seven-screen suites active; no explicit visual acceptance yet.
- Forge screenshots expose oversized separate production rows, ambiguous filters, recipe selection outside the visible list, controls below the fold, an empty bulk-salvage fixture, incomplete production summaries and excessive upgrade dialog space.
- Use one shared responsive production summary in Forge, normal workforce panels and selectable production panels (Shrine, Archive, Laboratory). Display stored output and hourly/12-hour production; keep existing Dust and Alloy/Fibre collection actions separate and preserve fractional progress. Show all three Forge outputs in workspace and upgrade previews. Consolidate repeated workspace focus text and use compact common workspace/upgrade shells.
- Forge: labelled filters, starter recipes first, clear exact/random/slot crafting and costs, shared item/requirement display, side-by-side level/enhancement controls where space permits, compact bulk salvage with a populated review-only selection and existing eligibility/confirmation rules.
- Focused local regression: 56/56 passed (52 existing + four production presentation tests). The complete GitHub checkout is required for build, lint and full tests; the recovered partial local checkout lacks assets and contains older unrelated files. No gameplay engine, balance, save-schema or asset changes. Both milestones remain OPEN pending a fresh rendered review and live interactions; keep all fourteen screenshot definitions.

- Implementation commit `1750df2`: GitHub Quality checks run 52306778035, job 161767040641, PASS — 277/277 tests, zero failures or skips, production build and lint successful. Complete CI supersedes unrelated partial-checkout failures. Existing bundle-size and runner deprecation warnings are non-blocking. GitHub comparison against `7783593` confirms 17 changed UI/presentation/test/roadmap files and no engine or asset files. New rendering and player interaction acceptance remain pending.


#### VT06.2 / VT06.3 closure and VT06.4 preparation (2026-12-28)

- Reviewed all fourteen updated screenshots from main `2910a71`. VT06.2 explicitly approved by the user: banner status contrast, rolling pity/rates, exact four-pull boundary, permanent banner, new/duplicate history, fractional Scroll banking and upgrade benefits are visually satisfactory. Preserve the approved game rules and archive all seven regression screens.
- VT06.3 accepted under the user's conditional approval: the shared single-row production summary makes Dust, Alloy and Fibre readable without the previous vertical waste; labelled filters, selected recipes, shared costs/returns, workforce assignment and upgrade previews are satisfactory. Minor final polish keeps bulk-salvage returns and actions together and reduces enhancement/detail padding; narrow layouts still wrap. No changes to equipment eligibility, costs, yields, confirmation or collection rules. Retain all seven screens as an archived regression suite; optional post-change visual recheck of Enhancement and Salvage.
- VT06.4 is the first active suite. Use five deterministic review-only screenshots: Garden with mature/sprout/growing/seed, empty replantable and locked plots; populated Market with varied price multipliers and timer; Stock with mixed counts; Workspaces with preferred, general, vacant and locked slots; funded level-9-to-10 upgrade with six-plot unlock and calculated growth-speed preview. Freeze only Conservatory screenshot clock so crops and market do not age during capture. Normal clock, saved state and gameplay unchanged.
- Shared production, workspace, upgrade and requirement components retained. No sprite generation or asset changes needed; existing crop-stage artwork suffices. No new entries in prompting.txt.
- Focused verification: 62/62 passed (visual fixtures, Conservatory, production summaries, equipment and workforce). Full CI and final post-refinement rendering to be checked; the recovered local directory is a partial checkout and lacks the full frontend assets/dependencies. Historical screenshots are the visual evidence; live interaction acceptance and new Conservatory screenshots remain pending.

- Implementation commit `b1c2511`: GitHub Quality checks run 52309188302, job 161775177861, PASS — 280/280 tests, zero failures or skips; production build and lint successful. Existing bundle-size, dependency and runner deprecation warnings are non-blocking. The two approved suites are archived; VT06.4 is active. The new compact Forge action layout and Conservatory fixture screenshots have not yet been rendered by the user.

#### VT06.4 / VT06.5 screenshot review and VT06.6 preparation (2026-12-28)

- Reviewed the five Conservatory and eight Harbour screenshots supplied against main `154ac51`. Conservatory prioritizes plots, retains a compact crop catalogue, improves market quantity/total feedback and stock resource sprites, displays workforce growth, and retains existing crop timings, capacities, yields, prices and bulk rules. Empty plots prefer the saved last crop, otherwise the selected catalogue crop.
- Harbour uses content-sized activity tabs instead of full-width empty panels; campaign header uses actual wave counts, safely clamps selected wave, and displays the actual idle payout formula and rate. Boss card groups existing art and abilities; towers show only owned matching heroes and current UTC rotation; Endless Descent, towers and Events remain explicitly preview-only, without invented combat/reward rules. Shared tabs support keyboard arrows/Home/End.
- The expedition catalog already had all 108 approved packages and rank durations. Reconnected existing offer generation, persistence and reroll (50 Starseals) to the live reducer/UI: duplicate offers permitted, consume one indexed offer on valid dispatch, enforce level + 2 total slots, replenish on claim or capacity upgrade, leave active expeditions unchanged on reroll. Fresh accounts get offers when Expeditions unlock; demo starts with a fixed sample board. Existing saved expedition IDs, rewards, one-energy cost, bonus roll, timing, rank weights and gear rewards preserved. Simulation chooses from actual offers.
- Archived the five and eight reviewed screenshot definitions and prepared populated deterministic Harbour/Lighthouse fixtures. VT06.6 is active, with distinct current-state Beacon and Records panels (no fictitious historical log), partial recharge, mixed workspaces, affordable level 6→7 upgrade and rate preview. No sprites generated or required; prompting.txt unchanged.
- Completion refers to the supplied screenshot review and implementation pass, not unobserved post-change browser acceptance. Recheck Garden/Market actions, active expedition dispatch/claim/reroll and refreshed layouts on a local running build. CI verification of the implementation commit completed (see below).

- Implementation commit `d66ea76`: [Quality checks #508](https://github.com/Rewind1337/eternal-sanctuary/actions/runs/52314306540) passed, job 161792495851; 286/286 tests passed, zero failures or skips, production build and lint succeeded. Local focused suite 46/46 passed. Existing bundle-size, dependency and runner-deprecation warnings are non-blocking. The incomplete scratch checkout could not validate the asset-dependent tests; full repository CI supersedes that limitation. Follow-up retains a valid Market quantity after partial sales; verify its CI separately.


#### VT06.6 follow-up and VT06.7 preliminary review (2026-12-28)

- Reviewed all four Lighthouse and six Grand Archive screenshots from `70bb961` (Quality checks #509 passed). Lighthouse now distinguishes stored Energy, next recharge and time to full; Records shows actual base interval, workforce-adjusted multiplier and current rate without inventing historical records. Workspace cards display actual slot productivity and unlock levels; the upgrade previews exact recharge duration, speed improvement and unchanged storage capacity.
- Settle elapsed Energy at the previous regeneration rate before carrying fractional progress into a changed interval. Preserve automatic offline recharge, capped storage, one Energy per dispatch and all approved rates. No Lighthouse-specific preferred hero role exists in the canonical roster; no new preference was invented.
- Grand Archive uses shared roster cards for known and concealed heroes, a compact independently scrolling list, larger canonical full hero art, base-stat tiles, shared ability cards/icons, a compact Aspect reference and clearer recorded counts. The category/search/filter controls no longer carry a stale selection between tabs. The Bleed reference uses the actual 3% combat value; Hemorrhage text describes the existing reapplication behaviour.
- Populated deterministic Bestiary and manual-production fixtures, including known and concealed creatures, preferred/general/vacant/locked Archive slots and a level 3→4 manual-volume upgrade. Selected production reports the actual collectible/bankable state, and the upgrade previews real recipe unlocks and output rate. No live progression rules or sprite assets added.
- VT06.6 must remain unchecked and first active until the user explicitly approves the four refreshed screenshots. VT06.7 remains unchecked and active for its six refreshed screenshots; do not advance to VT06.8 yet. No new sprites required; prompting.txt unchanged. CI and browser-review status reported separately.

- Implementation commit `d42367b`: [Quality checks #510](https://github.com/Rewind1337/eternal-sanctuary/actions/runs/52346008810) passed (job 161901176146), 291/291 tests, zero failures, production build and lint successful. Focused local suite 39/39 passed. Scratch checkout lacks bundled assets and a presentation module; full CI validates them. Actual refreshed browser screenshots remain pending user approval. Energy ticks once per second now; full storage ticks are no-ops to avoid repeated saves.


#### VT06.7 Catalogue follow-up and VT06.8 / VT06.9 preparation (2026-12-28)

- User explicitly approved VT06.6. Archived Lighthouse without changing its Energy rules. The eight new screenshots were all Grand Archive Catalogue categories, in order Heroes, Enemies, Equipment, Companions, Aspects, Buildings, Materials, Statuses; they do not constitute fresh approval of Bestiary, Discoveries, Reference, Workspaces or Upgrade.
- Correct shared skill artwork sizing, provide full canonical enemy ability descriptions, keep desktop Catalogue navigation and independent list/detail panes stable, consolidate indistinguishable unknown list entries without leaking their identity, retain hero roster cards, and add equipment slot/material category filters. Equipment uses Forge's actual effect descriptions and rarity proc rates. Materials separate sources and uses; the building catalogue uses live unlock access and canonical gates. Companion art uses existing full sprites and preview ownership is clearly labeled.
- VT06.7 has 13 reproducible screens, retaining the existing six core step IDs and adding seven Catalogue category captures. VT06.8 and VT06.9 now have four deterministic screens each with appropriate preferred/general/vacant/locked staff, actual production banks, and funded upgrades. Laboratory Conversion is an honest unavailable-feature panel rather than a duplicate Production panel; selected output projection uses the same canonical rates as the Archive. Spirit Sanctuary reuses companion cards and fixes empty Development and selected-owned companion fallback; all existing preview-only progression limits remain.
- No new sprites or gameplay balancing changes; prompting.txt unchanged. Focused fixture and privacy tests run locally; GitHub CI and actual fresh screenshot review tracked separately.

- Implementation commit `b431ef1`: [Quality checks #512](https://github.com/Rewind1337/eternal-sanctuary/actions/runs/52368731596) passed (job 161979100343): 293/293 automated tests, zero failures, production build and lint successful. Focused local regression checks: 73/73. Fresh browser renders and screenshot approval for VT06.7–VT06.9 are still pending.


#### VT06.7 / VT06.8 screenshot follow-up and VT06.10 / VT06.11 preparation (2026-12-28)

- Reviewed all 13 Archive captures and four Laboratory captures. Archive hero/enemy illustrations and shared ability cards, discovery concealment, aspect diagram, filters, staffing and recipe/rate upgrade previews are visibly present. Added Reference → Reactions using the exact Statuses list/detail layout, canonical combat trigger pairs and the 21 existing status-icon sprites; no new sprites or combat values. Hero details and dropdowns compacted while retaining independent scrolling.
- Laboratory: confirmed honest unavailable Conversion, selected production and real upgrade benefits. Corrected banner wording, shared four-column workspace layout and productivity labels, and expose paused outputs with stored amounts in Production. Spirit Sanctuary inherits workspace polishing; no VT06.9 screenshots received yet.
- Shrine: prepare actual held fragments and Sigils, shared resource presentation, reset confirmation when changing tabs/quantity/hero, maximum affordable quantity, daily generation and collection counters, selected-hero rate projection. Trading Post: deterministic mixed stock including sold-out/partially purchased/locked offers, owned original-rank choices, mixed workforce, next-level offer unlocks and unchanged purchase validation.
- Review fixtures remain isolated and non-persistent; gameplay, prices, caps, combat calculations and progression unchanged. VT06.6 remains approved; VT06.7–VT06.11 remain open pending targeted screenshot review. CI verification follows implementation.

- Implementation commit `eeecc12`: [Quality checks #514](https://github.com/Rewind1337/eternal-sanctuary/actions/runs/52377728713) passed (job 162009989370): 295/295 automated tests, zero failures, production build and lint successful. Focused local regression checks: 63/63. All 21 reaction icon files verified at the base commit. Updated visual captures remain pending.


#### VT06.7–VT06.13 consolidated desktop closeout (2026-12-28)

Baseline main `442b77a`. Reviewed 17 supplied screenshots (four Laboratory, four Spirit Sanctuary, four Shrine, five Trading Post); explicit user approval for VT06.7. VT06.8 closed by screenshot review at the user's discretion. VT06.9–VT06.11 are implemented, awaiting final user visual/interaction confirmation. VT06.12–VT06.13 are prepared, not approved. The completed shared desktop reviews are not reopened merely because responsive QA is still due.

**Current authoritative VT06 status / fixture ledger (supersedes historical status text):**

- [x] VT06.1 Hero Hall — **done** (9 screens). Roster, Teams, Workspaces, Upgrade, Overview, Skills, Training, Equipment and mailbox regression.
- [x] VT06.2 Summoning Hall — **done** (7 screens). Banners, History, Rates, Workspaces, Upgrade, final intro batch and permanent banner.
- [x] VT06.3 Forge / Armory — **done** (7 screens). All seven Forge tabs, common requirements and compact enhancement/salvage interactions.
- [x] VT06.4 Conservatory — **done** (5 screens). Garden, Market, Stock, Workspaces, Upgrade; review crop states, timers and prices.
- [x] VT06.5 Harbour — **done** (8 screens). Expedition board, dispatch, active/ready rewards, bosses and workforce/upgrade fixtures.
- [x] VT06.6 Lighthouse — **done** (4 screens). Beacon, Records, Workspaces, Upgrade; distinct current-state screens.
- [x] VT06.7 Grand Archive — **done** (14 screens). Explicit user approval; Catalogue categories, Bestiary, Discoveries, Reference including Reactions, Workspaces and Upgrade.
- [x] VT06.8 Alchemical Laboratory — **done** (4 screens). Four updated screenshots reviewed: honest planned Conversion, paused outputs, mixed workspaces, output and upgrade benefits.
- [x] VT06.9 Spirit Sanctuary — **done** (4 screens). Companion cards/details and level-up preview compacted; acquisition/abilities/persistent development still deferred.
- [x] VT06.10 Shrine — **done** (4 screens). Identity-specific shard art, clear spend/receive quantities, cap-safe rate display, workspaces and upgrade.
- [x] VT06.11 Trading Post — **done** (5 screens). Selected hero shard art, explicit buy buttons, aligned balances, merchant icon fallback; unchanged stock and prices.
- [x] VT06.12 Profile, inventory, mailbox and settings — **desktop review done** (10 screens). Profile, inventory grid/shards/equipment list, unread/claimed mailbox, all four settings tabs.
- [x] VT06.13 Sanctuary, quests and events — **desktop review done** (7 screens). Town HUD, Sanctuary overview and Shrine target, daily/weekly/achievements, Events.

All 13 suites / 88 individually named capture steps remain available under Developer Tools → Visual, organized pending first and completed second with status, expandable step list and start button. All 71 previous steps retain their IDs. New global fixtures are deterministic, use real components, and do not persist game or settings changes. Preview actions are not a substitute for live interactions.

**Reviewed defects and decisions**
- Laboratory: paused Fibre and Alloy, honest unavailable conversion, workspace productivity and level-7 output unlock look correct. No conversion recipes or prices invented.
- Spirit Sanctuary: overly tall profile presentation, duplicated portrait and full art, over-wide two-choice grid, and feed/action below fold. Compact shared companion selection and full art, retain ownership and preview-only development semantics. 
- Shrine: generic diamond obscured selected hero identity and singular grammar. Reuse HeroFragment throughout selected balances, exchange, passive production and upgrade. Shared ResourceExchangePreview separates spend and receive; invalid quantity displays zero rather than impossible expenditure. Nominal rate remains visible but replace misleading 12-hour output projection with shared 100/day UTC cap (storage spanning reset is still possible). No cap, rate, eligibility or conversion changes.
- Trading Post: selected hero's fragment art replaces generic diamond when a target exists; compact choice labels, inline balances and explicit Buy action, preserve 14 offer definitions and atomic purchases. Missing merchant job icon uses existing building art; staffing does not alter stock/prices. Retain all other shared workspace/upgrade rules.
- Global Sanctuary: previously used separate raw production rows; omitted shared Forge Alloy/Fibre group and selectable output controls in individual building detail. Reuse ProductionSummary, SelectableProductionPanel and WorkspaceRoleIcon. Profile stage count includes other chapters. Settings preview is isolated from local preferences and disables destructive/export actions. Settings copy no longer claims combat is unimplemented.
- No sprites generated or modified, no gameplay or save-schema changes. Focused local regression: 65/65 passed; supplementary fixture/quest/workforce checks: 36/36 passed. Full CI required.

**VT06.12 / VT06.13 component consistency audit and remaining checkup**

| Presentation | Reason / decision |
| --- | --- |
| ItemSlot grid/list/compact and RewardItems | Same underlying slot + tooltip; distinct inventory browsing vs earned rewards. Expected. |
| ResourceRequirements | Shows owned/required, readiness and spending eligibility, not earned quantity. Expected; retain. |
| HeroFragment vs generic hero-shard Sprite | Identity-specific fragments require hero aspect + portrait; generic fallback only for unspecified target. Fixed Shrine and Trading Post. |
| StatCard, ProductionSummary, resource icon/buttons | Different semantic roles: balances/stat values, rates/storage/collection, and action cost. Global Sanctuary now shares production presentation. |
| Trading Post offer cards vs ItemSlot | Price, recurring stock, lock and target selector are offer-specific; reuse art, not inventory control. Tooltip parity on offers still to review. |
| EquipmentDetail / inventory ItemSlot / Forge or Archive equipment presentation | Owned gear instance (level/enhancement/equipped) versus item grid and static catalogue definition. Shared EquipmentDetail in Inventory and Forge. Verify tooltip and rarity consistency. |
| RosterHeroCard / CompactHero / CompanionPreviewCard | Grid identity vs inline assigned hero vs companion-only preview. Companion card has no hero primary/rank/skill progression; purposeful variant, review shared art sizing. |
| Tabs vs SegmentedControl | Main navigation vs small category/layout filters. Expected; inspect on mobile. |
| Paper/Badge vs bespoke workspace status and offer state text | Role-specific text/status styles; reason for remaining visual differences unsure, inspect before consolidation. |
| Profile stats vs StatCard; event rows vs shared rewards | Reason unsure; inspect live screenshots before changing. |
| Mailbox SideDrawer vs most global Modal surfaces | Historical mailbox drawer (not inventory/quests). Review tap/scroll/close and reward presentation before deciding consolidation. |

VT06.12: verify Profile name/avatar/border/showcase and total-power preview labeling; inventory filters, search, grid/list, item details, resource/gear/fragment art and experience use; mailbox unread/claimed and reward states; Settings General/Audio/Gameplay/Data, verify preference effects versus preview-only controls (actual 1×/2×/3× battle controls, confirmation, reduced motion, audio, save import/export/replay). Do not wire unapproved mechanics. Profile and settings interactions require live playtest.
VT06.13: verify global HUD shortcuts, currency/energy labels, workforce list/assignment/collection parity, no duplicate staff/production; quest daily/weekly reset and completion milestones, achievements, ready badges and claim state; Events remain explicitly future-only. Check any remaining panels revealed in walkthrough. 
Responsive pass deferred until desktop closeout: rerun every VT06 suite at original wide viewport and representative 1440×900, 1024×768, 768×1024, 390×844, 360×800 (or real phone), portrait/landscape, touch scrolling, tab wrapping, readable card widths, modal close, tooltip tap, safe areas and no horizontal overflow. Keep F7/F8/F9 PC shortcuts and touch-capable controls; touch can restore a hidden navigation strip. No mobile visual approval claimed.


- Implementation commit `4b98316`: [Quality checks #516](https://github.com/Rewind1337/eternal-sanctuary/actions/runs/52388571151) passed (job 162046997436): 297/297 tests, zero failures or skips, production build and lint successful. Compare with `442b77a` shows 26 changed UI, fixture, test and roadmap files only; no gameplay or asset changes. Existing bundle-size, dependency and runner warnings are non-blocking. Final user screenshots and responsive/live interaction checks remain pending.


#### VT06.9–VT06.11 user-approved desktop closeout / VT06.12–VT06.13 capture readiness (2026-12-28)

Baseline main `83e5233`; 13 final building screenshots plus Forge reference reviewed. User explicitly approved closing Spirit Sanctuary, Shrine and Trading Post after the requested corrections. The screenshots display pre-`4b98316` renderers: the current baseline already uses HeroFragment for the selected hero in Shrine transaction, targeted production and upgrade previews and Trading Post monthly offers, plus compact companion details and fixed shop actions. Retained those corrections; offers with no eligible hero now show the rank mark instead of a generic diamond.

- Shared BuildingResourceStrip directly below building tabs: Forge's existing seven balances, Shrine Remembrance Sigils, Spirit Sanctuary Companion Feed and Trading Post Aether/Starseals. Removed duplicated inline balances; Shrine shows held hero-specific fragments beside the selected identity. Spirit Feed still uses the local preview balance when developing and is labelled after preview spending. Storage, rates and upgrade requirements remain separate from inventory; Summoning Hall's approved banner balance is intentionally coupled to the pity and pull controls.
- VT06.12 (10) and VT06.13 (7) are actual selectable screenshot suites with isolated fixture state. Confirmed HUD routing for profile, inventory, mail, settings, sanctuary, quests, events and town. Inventory shards and equipment captures now select Tessa's shard and the Militia Greatsword respectively; both completed archives and new suites use the same resolver. Start in Developer Tools → Visual; F7/F8/F9 or on-screen controls. No replacement or removal of any capture ID.
- Current ledger: VT06.1–VT06.11 done (71 captures); VT06.12–VT06.13 prepared for user review (17 captures), **all 88 retained** for the separate responsive pass. VT06 parent stays open until global desktop review; no gameplay, save, sprite or asset changes. Old screenshots are not proof of the new rendered layout. CI verifies implementation and fixture data; fresh visual captures remain the user's next step.

#### VT06.12–VT06.13 desktop closeout (2026-12-29)

Baseline main `080d835`. Reviewed all 17 supplied global interface screenshots. Keeper Profile clarifies unrecorded hero usage and removes duplicate labels; shared summary stats are reused by Sanctuary. Inventory list rows are compact, selection is clearer and shared equipment metadata wraps in semantic groups. Mailbox and quests share explicit ready/claimed/waiting reward presentation; quest milestone rewards are centered, and achievement counts identify ready milestones. Settings uses the shared segmented control for 1×/2×/3×, labels inputs and identifies preview-only data operations; existing saved preferences and integration boundaries are unchanged. Sanctuary wraps building navigation, labels stored production by building, presents workforce alongside production at desktop sizes, uses existing targeted resource balances and reuses the assignment panel in a two-column layout. Events uses a balanced two-column desktop grid; the town HUD needed no change.

**Current status:** VT06.1–VT06.13 desktop screenshot review complete (13 suites, all 88 distinct fixture IDs preserved and selectable). VT06 parent desktop review done. Responsive review remains open and is next; recheck corrected desktop panels while running the same fixtures at tablet and phone sizes. No new sprites, gameplay changes, save migrations, or claimed post-fix visual approval. Live settings integration and other deferred functional audits remain separate; CI covers automated checks, not fresh screenshots.

#### UI ornament integration (2026-12-29)

Integrated the supplied UI artwork from main `bb2571d`: mirrored corner ornaments and low-opacity panel texture on large/wide/screen dialogs, texture on opt-in ornate paper, centered dividers at existing building section breaks, hero showcase/skill/training/Forge enhancement connector paths (silver pending, gold between completed nodes), Forge milestone ornaments, and a restrained hover/focus gloss on revealed hero cards. Compact prompts and ordinary cards remain plain. Progression controls, gameplay, assets and all 88 fixtures remain unchanged. Review sizing, density and contrast on the existing VT06 desktop captures before the responsive pass; no fresh visual sign-off claimed.

#### UI ornament refinement — five user screenshots (2026-12-29)

Reviewed Hero Hall roster hover, Training and Skills, Forge Enhancement and Keeper Profile on main `c164060`. Aligned the inner frame to the native 256px corner's horizontal/vertical strokes; sharpened the outer frame radius, enlarged mirrored ornaments and kept scroll content clear of the inner border. Large building dividers now use the 1024px asset; modal headers and secondary sections use the 512px asset. Hero training/skill/showcase paths have wider, more legible links; Forge's 15-node path follows a continuous serpentine layout with vertical links and clearer milestone artwork. The 9s hover/focus gloss alternates seamlessly and pauses off-hover; system and saved game reduced-motion preferences disable the animation. Extended the restrained treatment to the mailbox and summon result surface; compact confirmation dialogs and ordinary cards remain plain. No new sprites, gameplay, save schema or fixture changes. Verify these rendered desktop details and motion, then proceed with the existing 88-fixture responsive regression.

#### VT02.1 — Extended ornament coverage and review suite (2026-12-29)

Following approval of the aligned corners, dividers and gloss on main `19850c1`, applied the shared header filigree to large building dialogs, textured building upgrade and sanctuary production surfaces, daily/weekly reward milestones and battle results. Victory receives an ornate result panel; defeat and other non-victory outcomes use muted decoration. Summoning result art reuses the roster's hover gloss; no animation on undiscovered cards or compact prompts. Added a 19-screen **VT02.1 — Ornament, texture and gloss review** suite in Developer Tools → Visual Testing. Includes idle and two deterministic gloss endpoints on Corin, mixed skill/training/profile links, pending and partially completed Forge row turns, Archive locked/revealed cards, upgrade and production panels, both mailbox states, both quest milestone states, single and ten-pull reveals and victory/defeat. Use the first roster or batch reveal to manually hover and observe actual motion; static gloss endpoints are not motion verification. All 88 original VT06 fixtures remain unchanged and selectable (107 total in 14 suites). New visual review is pending; responsive review still deferred. No gameplay, save schema or sprite changes.

#### VT06 responsive — Real-phone portrait capture preparation (2026-12-29)

Prepared **VT06 — Mobile portrait review** as the first active screenshot suite (38 representative screens). Uses the existing isolated deterministic renderers and fixtures across all 11 buildings, town HUD, hero detail and team management, summoning results, Forge progression, Keeper Profile, inventory, mailbox, settings, Sanctuary production/workforce, quests, events and manual combat/results. All 88 desktop and 19 ornament captures remain selectable and unchanged (145 distinct IDs across 15 suites). The portrait suite is an initial high-risk layout sweep, not a claim that every tab has passed mobile QA.

Capture protocol: build/deploy locally to GitHub Pages; on Xiaomi Note 13 Pro use the normal mobile browser at its default zoom in portrait, without desktop-site mode. Open Developer Tools → Visual Testing → VT06 — Mobile portrait review. Take one ordinary screenshot per step, with controls and live viewport metadata visible; use Next or the step selector to resume. Move the controls to the opposite edge (⇅) only when they obscure important content. The readout reports the browser layout viewport in CSS pixels, actual visual viewport if different, and DPR; it updates on resize/rotation/browser viewport changes. Do not equate CSS viewport with physical screenshot resolution. No landscape, simulated device sizes, extra captures per step or ornament-only repeat required for this initial user review. Capture the initial state; if content is clipped/scrollable, the screenshot is enough for triage. Full per-tab, desktop/tablet/landscape, touch/scroll and live interaction regressions remain separately open; do not mark responsive visual approval until reviewing actual screenshots. Gameplay, saves and sprites unchanged.
