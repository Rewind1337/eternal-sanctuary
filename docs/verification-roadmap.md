# Verification roadmap

Execute in dependency order; independent fixes may proceed when blocked. Never mark unexecuted checks passed.

| ID | Verification | Acceptance criteria | Status | Tested revision / evidence | Remaining defects or dependencies |
|---|---|---|---|---|---|
| V01 | Repository health, CI, build and lint | Tests, build and lint pass | Verified at baseline | fa0ba81; Actions 51343534220 passed tests, build, lint | Re-run on latest revision |
| V02 | Formation slot progression and enforcement | Milestones, UI, reducer, saves and battle entry enforce policy | Implemented in state and battle entry; UI pending | fa0ba81 state tests passed; c9c1c22 battle entry pending CI | Visual locks and latest CI |
| V03 | Fresh-account initialization and introductory summoning | Fresh player can summon and deploy F1 | Partial inspection | Not yet verified | Complete applicable earlier gates |
| V04 | Combat engine correctness and determinism | Seeded outcomes and combat rules verified | Pending dedicated verification | Not yet verified | Complete applicable earlier gates |
| V05 | Tutorial accessibility simulation | All introductory heroes, stages 1–5, at most 200 scenarios per batch | Pending | Not yet verified | Complete applicable earlier gates |
| V06 | Tutorial progression, upgrades and rewards | Level after 1-2, equipment after 1-3, manual introduction 1-4 | Pending | Not yet verified | Complete applicable earlier gates |
| V07 | Manual combat and autobattle | Manual and auto share engine | Pending | Not yet verified | Complete applicable earlier gates |
| V08 | Save persistence, compatibility and recovery | Reload, migration and duplicate reward checks | Pending | Not yet verified | Complete applicable earlier gates |
| V09 | Campaign progression and economy simulations | Rebaseline after waves and slot changes | Outdated results | Not yet verified | Prior simulations obsolete |
| V10 | Combat presentation and UI quality | Visual and gameplay checks | Pending | Not yet verified | Complete applicable earlier gates |
| V11 | GitHub Pages deployment compatibility | Subdirectory production smoke test | Partial | Not yet verified | Complete applicable earlier gates |
| V12 | Final regression testing and real-player playtesting | Final CI and independent fresh-account playtests | Pending | Not yet verified | Complete applicable earlier gates |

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
