export const roadmapSections = [
{"id":"visual-testing","title":"VT01–VT10 — Visual testing and UI polish","description":"VT06.1–VT06.13 desktop screenshot review complete; final global UI corrections implemented. Shared ornamental styling extended to reward and progression surfaces. VT02.1 adds 19 targeted visual review screens; all 13 VT06 desktop suites / 88 screens retained. Mobile portrait review adds 38 first-pass captures (145 total).","items":[{"id":"vt1","label":"VT01 — Visual testing infrastructure","done":false},{"id":"vt2","label":"VT02 — Shared UI consistency","done":false},{"id":"vt2-ornaments","label":"VT02.1 — Ornament, texture and gloss review (19 screens · ready for review)","done":false},{"id":"vt3","label":"VT03 — Hero management","done":false},{"id":"vt4","label":"VT04 — Combat presentation","done":false},{"id":"vt5","label":"VT05 — Summoning experience","done":false},{"id":"vt6","label":"VT06 — Sanctuary and buildings (desktop review)","done":true},{"id":"vt6-1","label":"VT06.1 — Hero Hall (9 screens · done)","done":true},{"id":"vt6-2","label":"VT06.2 — Summoning Hall (7 screens · done)","done":true},{"id":"vt6-3","label":"VT06.3 — Forge / Armory (7 screens · done)","done":true},{"id":"vt6-4","label":"VT06.4 — Conservatory (5 screens · done)","done":true},{"id":"vt6-5","label":"VT06.5 — Harbour (8 screens · done)","done":true},{"id":"vt6-6","label":"VT06.6 — Lighthouse (4 screens · done)","done":true},{"id":"vt6-7","label":"VT06.7 — Grand Archive (14 screens · done)","done":true},{"id":"vt6-8","label":"VT06.8 — Alchemical Laboratory (4 screens · done)","done":true},{"id":"vt6-9","label":"VT06.9 — Spirit Sanctuary (4 screens · done)","done":true},{"id":"vt6-10","label":"VT06.10 — Shrine (4 screens · done)","done":true},{"id":"vt6-11","label":"VT06.11 — Trading Post (5 screens · done)","done":true},{"id":"vt6-12","label":"VT06.12 — Profile, inventory, mailbox and settings (10 screens · done)","done":true},{"id":"vt6-13","label":"VT06.13 — Sanctuary, quests and events (7 screens · done)","done":true},{"id":"vt6-responsive","label":"VT06 responsive regression — mobile portrait first pass (38 screens ready); full desktop/tablet/phone regression pending","done":false},{"id":"vt7","label":"VT07 — Economy and inventory","done":false},{"id":"vt8","label":"VT08 — Activities and production","done":false},{"id":"vt9","label":"VT09 — Player experience","done":false},{"id":"vt10","label":"VT10 — Final visual consistency","done":false}]},
{"id":"new-user-experience","title":"New-user experience priorities","description":"Neri B adopted; live retained Neri 20/20 stage 1-5 wins. Mailbox reward grid, single summon and fullscreen combat implemented; browser QA pending. Trading Post artwork integrated and visually verified.","items":[{"id":"ux01","label":"UX01 — Mandatory onboarding reliability (automated tutorial passed; browser QA pending)","done":false},{"id":"ux02","label":"UX02 — Combat satisfaction and presentation","done":false},{"id":"ux03","label":"UX03 — Contextual building introductions","done":false},{"id":"ux04","label":"UX04 — Hero progression clarity","done":false},{"id":"ux05","label":"UX05 — Shared rewards, inventory and item tooltips","done":false},{"id":"ux06","label":"UX06 — Quests and first-hour progression","done":false},{"id":"ux07","label":"UX07 — Idle progression and returning-player experience","done":false},{"id":"ux08","label":"UX08 — Sanctuary atmosphere and visual polish","done":false}]},
{"id":"mandatory-onboarding","title":"Mandatory onboarding","description":"Persistent milestones through 1-5; quality #353 passed. Full reducer sequence and browser verification pending.","items":[{"id":"onboarding-compatibility","label":"Compatible starter crafting, tracked equipping and one-time save recovery","done":true},{"id":"onboarding-full-qa","label":"Verify full reducer sequence, mandatory navigation and playground tools","done":false},{"id":"onboarding-contextual","label":"Contextual introductions: Conservatory, Grand Archive and later buildings","done":false}]},
{"id":"trading-post","title":"F02 — Trading Post","description":"Unlock after 1-5. Fixed daily, weekly and monthly stock, UTC resets, owned-hero shard selection and additional offers through building upgrades. 14 approved offers implemented; weekly material selection implemented; special scrolls developer-grantable; banners deferred.","items":[{"id":"trading-post-design","label":"Approved design and stock helpers","done":true},{"id":"trading-post-ui","label":"Building interface, persistent purchases and reward grants","done":true},{"id":"trading-post-verification","label":"All 14 offers and integration tests passed #294 and #298","done":true}]},
{"id":"one-time-campaign","title":"F00 — Campaign and renewable equipment","description":"Campaign stages are one-time victories; failed attempts may be retried. Crafting unlocks after 1-4; instant random, slot and exact recipes. Forge produces Alloy and Fibre at provisional 6/hour each before workforce modifiers, with 12-hour storage. Expeditions unlock after 2-10; reward pools include materials, Aether, XP, scrolls and Starseals; guaranteed Common gear for C/B and Uncommon for A/S is the approved design. Explicit ranks: C 15–30 min, B 60 min, A 120–240 min, S 480 min. Primary resource guaranteed; each additional resource rolls independently at 35%, followed by one shared bonus roll. Claim reveals deterministic equipment identity and rarity. Values provisional; browser verification pending. Simulator no longer farms cleared stages; simulation workflow manual only. Storage expansion by account level deferred.","items":[{"id":"f00-campaign","label":"One-time campaign clears and early crafting","done":true},{"id":"f00-expeditions","label":"Explicit expedition ranks and mixed rewards","done":true}]},
  {"id":"campaign-timing-recovery","title":"Campaign timing and recovery verification","description":"Run 51361464646 verified: population 174/200 final clears; paired live 87/100, elite 95/100. Active day-one upper median 100, optimizer 125; beginner live paired 4/10, elite 8/10. Favourite-hero population 16,740 repeat wins. Quality run 51361502401 passed 202 tests, build and lint. a33e6f0 separates estimated animation time from initiative and bounds recovery farming; rerun pending. No live balancing changes.","items":[{"id":"population-paired-verified","label":"Verify both 200-scenario batches","done":true},{"id":"timing-recovery-verify","label":"Verify revised timing and bounded recovery","done":false}]},
  {"id":"expanded-campaign-simulation","title":"Expanded campaign simulation","description":"Verified 228c98d: run 51358378059, 200 scenarios, 100 reached 10-15; active and optimizer all completed without progression defeats. Beginner 1-5 live 76%, elite 96%. Quality run 51358378117 passed 202 tests, build and lint. Ten seeded profiles committed in d6ed2aa; expanded 30-day verification pending. No live balancing changes.","items":[{"id":"full-campaign-baseline","label":"Verify 200 full-campaign baseline scenarios","done":true},{"id":"ten-profiles","label":"Implement ten configurable profiles (verification pending)","done":true},{"id":"population-paired","label":"Verify 30-day population and paired batches","done":false}]},
  { id: "tutorial-accessibility-evidence", title: "Tutorial accessibility evidence", description: "Baseline a818004: 202 tests, build and lint passed (run 51344822352). 100 starting scenarios: stages 1–3 100%, stage 4 86%, stage 5 20%; only Pip cleared 1-5. No compatible equipment equipped by 1-3; no XP wisps after 1-2. Guaranteed Common reward and 200-scenario C/B comparison committed; new CI pending.", items: [{ id: "tutorial-baseline", label: "100-scenario baseline executed", done: true }, { id: "tutorial-comparison", label: "Verify Common reward and C/B comparison", done: false }] },
  { id: "verification-sequence", title: "Verification sequence", description: "Ordered verification ledger: docs/verification-roadmap.md", items: [{"id":"verification-1","label":"V01 — Repository health, CI, build and lint","done":false},{"id":"verification-2","label":"V02 — Formation slot progression and enforcement","done":false},{"id":"verification-3","label":"V03 — Fresh-account initialization and introductory summoning","done":false},{"id":"verification-4","label":"V04 — Combat engine correctness and determinism","done":false},{"id":"verification-5","label":"V05 — Tutorial accessibility simulation","done":false},{"id":"verification-6","label":"V06 — Tutorial progression, upgrades and rewards","done":false},{"id":"verification-7","label":"V07 — Manual combat and autobattle","done":false},{"id":"verification-8","label":"V08 — Save persistence, compatibility and recovery","done":false},{"id":"verification-9","label":"V09 — Campaign progression and economy simulations","done":false},{"id":"verification-10","label":"V10 — Combat presentation and UI quality","done":false},{"id":"verification-11","label":"V11 — GitHub Pages deployment compatibility","done":false},{"id":"verification-12","label":"V12 — Final regression testing and real-player playtesting","done":false}] },
  { id: "formation-progression", title: "Formation progression", description: "Campaign milestone slot unlocks", items: [{ id: "formation-state", label: "Formation milestone state restrictions and save normalization (CI pending)", done: true }, { id: "formation-ui", label: "Locked slot indicators and combat entry enforcement", done: false }] },
  { id: "deployment-readiness", title: "Deployment readiness", description: "Prototype playtest and static hosting checks.", items: [
    { id: "campaign-wave-policy", label: "Chapter 1: one wave; chapter 2: two; later chapters: three (implemented; playtest pending)", done: true },
    { id: "pages-relative-base", label: "Relative Vite asset base configured", done: true },
    { id: "pages-smoke-test", label: "Verify deployed build and fresh-account tutorial in browser", done: false }
  ] },
  {
    "id": "foundations",
    "title": "Shared UI foundations",
    "description": "Reusable primitives used across the game.",
    "items": [
      {
        "id": "type-system",
        "label": "Roboto and Trade Winds typography roles",
        "done": true
      },
      {
        "id": "paper",
        "label": "Reusable Paper surface component",
        "done": true
      },
      {
        "id": "button",
        "label": "Reusable Button component and variants",
        "done": true
      },
      {
        "id": "progress-bar",
        "label": "Reusable ProgressBar component",
        "done": true
      },
      {
        "id": "modal",
        "label": "Reusable centered Modal component with standard and near-fullscreen sizes",
        "done": true
      },
      {
        "id": "side-drawer",
        "label": "Reusable left / right SideDrawer component",
        "done": true
      },
      {
        "id": "avatar-orb",
        "label": "Reusable CSS AvatarOrb placeholder",
        "done": true
      },
      {
        "id": "tabs",
        "label": "Reusable tab and segmented-control components",
        "done": true
      },
      {
        "id": "tooltip",
        "label": "Reusable tooltip and popover components",
        "done": true
      },
      {
        "id": "toast",
        "label": "Toast and notification system",
        "done": true
      },
      {
        "id": "empty-states",
        "label": "Loading, empty, locked and error states",
        "done": true
      },
      {
        "id": "segmented-control",
        "label": "Reusable SegmentedControl component",
        "done": true
      },
      {
        "id": "popover",
        "label": "Reusable click-triggered Popover component",
        "done": true
      },
      {
        "id": "sprite-database",
        "label": "Central Lucide sprite database for Aspects, buildings and resources",
        "done": true
      },
      {
        "id": "flex-grid",
        "label": "Reusable Flex and Grid layout primitives",
        "done": true
      },
      {
        "id": "badge",
        "label": "Reusable Badge component",
        "done": true
      },
      {
        "id": "scroll-area",
        "label": "Reusable ScrollArea component",
        "done": true
      },
      {
        "id": "game-state-tests",
        "label": "Node-native regression tests for save normalization and reducer transitions",
        "done": true
      },
      {
        "id": "screen-modal",
        "label": "95%-viewport building modal with independently scrollable content",
        "done": true
      },
      {
        "id": "aspect-theme",
        "label": "Cool slate base theme with shared five-Aspect colour tokens",
        "done": true
      },
      {
        "id": "hero-overview-layout",
        "label": "Reusable hero overview layout with grouped stat, skill and progression sections",
        "done": true
      },
      {
        "id": "hero-art-placeholder",
        "label": "Reusable Aspect-tinted hero artwork placeholder with explicit in-progress state",
        "done": true
      },
      {
        "id": "visual-responsive-audit",
        "label": "Verify responsive layouts, keyboard focus, modal focus return and narrow-screen tabs",
        "status": "partial",
        "done": false
      },
      {
        "id": "menu-theme-refresh",
        "label": "Slate-gradient styling across profile, inventory, quests, mailbox, settings, modals and drawers",
        "done": true
      }
    ]
  },
  {
    "id": "town",
    "title": "Sanctuary Town View",
    "description": "The panorama, navigation and building entry points.",
    "items": [
      {
        "id": "panorama-layout",
        "label": "2,500px-wide panorama world and responsive viewport",
        "done": true
      },
      {
        "id": "town-background",
        "label": "Coastal sanctuary CSS placeholder background",
        "done": true
      },
      {
        "id": "building-markers",
        "label": "Ten fixed-position building markers with Lucide sprite icons",
        "done": true
      },
      {
        "id": "locked-markers",
        "label": "Locked building appearance and unlock labels",
        "done": true
      },
      {
        "id": "quest-orb",
        "label": "Small Quest Board orb marker",
        "done": true
      },
      {
        "id": "drag-pan",
        "label": "Click-and-drag camera movement (only pan method)",
        "done": true
      },
      {
        "id": "building-modal",
        "label": "Large shared building modal shell, approximately 95% of viewport width and height",
        "done": true
      },
      {
        "id": "panorama-art",
        "label": "Replace CSS scenery with one panorama image",
        "done": true
      },
      {
        "id": "building-art",
        "label": "Replace orb placeholders with building sprites",
        "done": true
      },
      {
        "id": "camera-polish",
        "label": "Keep free dragging; smooth building focus and return transitions",
        "done": false
      },
      {
        "id": "harbour-lighthouse-split",
        "label": "Separate Harbour and Lighthouse coastal buildings",
        "done": true
      },
      {
        "id": "building-feature-unlocks",
        "label": "Campaign and tutorial gated building tabs and hero detail features; reducer guards implemented, regression and browser verification pending",
        "status": "partial",
        "done": false
      },
      {
        "id": "building-workspaces",
        "label": "Tabbed first-pass content workspace for all ten buildings, with a Workspaces tab on each building",
        "done": true
      },
      {
        "id": "building-workforce",
        "label": "One saved Level 1 workspace per building, exclusive hero assignments and upgrade-ready extra workspace slots",
        "done": true
      },
      {
        "id": "sanctuary-overview-widget",
        "label": "Sanctuary HUD widget beside Quests with tabbed building, worker and production-focus overview",
        "done": true
      },
      {
        "id": "building-modal-95",
        "label": "Use the near-fullscreen modal for every building workspace",
        "done": true
      },
      {
        "id": "workplace-save-expansion",
        "label": "Preserve future additional numbered workspace slots during save normalization",
        "done": true
      },
      {
        "id": "building-workspace-responsive",
        "label": "Responsive full-screen building layouts and tab navigation on narrow screens",
        "done": false
      },
      {
        "id": "camera-zone-navigation",
        "label": "Keep free dragging; smooth building focus and return transitions",
        "done": false
      },
      {
        "id": "camera-focus-transitions",
        "label": "Keep free dragging; smooth building focus and return transitions",
        "done": false
      },
      {
        "id": "town-mobile-ux",
        "label": "Ensure HUD widgets do not obscure important town locations on small screens",
        "done": false
      },
      {
        "id": "sanctuary-widget-placement",
        "label": "Sanctuary shortcut positioned immediately left of Quests in the bottom-left widget group",
        "done": true
      },
      {
        "id": "workplace-production-taxonomy",
        "label": "Use documented output categories and distinguish resources, harvests, services and undecided outputs",
        "done": true
      }
    ]
  },
  {
    "id": "sanctuary-progression",
    "title": "Sanctuary production and building progression",
    "description": "Persistent workplace staffing, building upgrades and resource output.",
    "items": [
      {
        "id": "building-level-state",
        "label": "Persist building levels and validate upgrade bounds",
        "done": true
      },
      {
        "id": "workspace-slot-state",
        "label": "Persist one initial workspace per building and preserve future additional workspace records",
        "done": true
      },
      {
        "id": "workspace-assignment-ui",
        "label": "Assign owned heroes in each building and move them exclusively between workplaces",
        "done": true
      },
      {
        "id": "workplace-overview",
        "label": "Show all building levels, workers, workspace counts and output / service focus in Sanctuary",
        "done": true
      },
      {
        "id": "building-upgrade-ui",
        "label": "Dedicated building upgrade tab after Workspaces, with cost and next-level benefits",
        "done": true
      },
      {
        "id": "workspace-unlocks",
        "label": "Define how building levels unlock additional workforce slots",
        "done": true
      },
      {
        "id": "workforce-art",
        "label": "Building-specific circular job icons and Building Supplies art, wired into the shared UI",
        "done": true
      },
      {
        "id": "workplace-preference-bonus",
        "label": "Apply ideal-workplace productivity modifier from each hero's current working-roster data",
        "status": "partial",
        "done": false
      },
      {
        "id": "workplace-production-rates",
        "label": "Implement actual output rates for resource-producing buildings",
        "status": "partial",
        "done": false
      },
      {
        "id": "workplace-offline-time",
        "label": "Persist elapsed production time, accumulation caps and output storage",
        "status": "partial",
        "done": false
      },
      {
        "id": "worker-combat-rule",
        "label": "Enforce worker exclusion from expeditions while retaining combat availability",
        "done": true
      },
      {
        "id": "sanctuary-output-collection",
        "label": "Connect collected building output to the shared inventory and resource state",
        "status": "partial",
        "done": false
      }
    ]
  },
  {
    "id": "hud-profile",
    "title": "Player profile and town HUD",
    "description": "Always-visible player, resource and shortcut widgets.",
    "items": [
      {
        "id": "profile-widget",
        "label": "Interactable player profile widget",
        "done": true
      },
      {
        "id": "profile-modal",
        "label": "Profile modal with journey statistics and the selected owned-hero showcase",
        "done": true
      },
      {
        "id": "profile-name",
        "label": "Local display-name editing UI",
        "done": true
      },
      {
        "id": "profile-avatar",
        "label": "Owned hero avatars and matching border choices; mutually exclusive selectors",
        "done": true
      },
      {
        "id": "currency-chips",
        "label": "Separate currency / resource widgets",
        "done": true
      },
      {
        "id": "hud-layout",
        "label": "Corner-based HUD layout and responsive placement",
        "done": true
      },
      {
        "id": "events-widget",
        "label": "Independent town Events overview modal; Harbour Events remains separate",
        "done": true
      },
      {
        "id": "settings-widget",
        "label": "Settings shortcut button",
        "done": true
      },
      {
        "id": "profile-backend",
        "label": "Persist profile identity and account statistics in the versioned local save",
        "done": true
      },
      {
        "id": "resource-bindings",
        "label": "Connect HUD values to player resource data",
        "done": true
      },
      {
        "id": "profile-local-persistence",
        "label": "Persist profile display name and CSS avatar in browser local storage",
        "done": true
      },
      {
        "id": "sanctuary-widget-responsive",
        "label": "Verify Sanctuary and Quests widget grouping across desktop, tablet and narrow screens",
        "done": false
      },
      {
        "id": "hud-notification-states",
        "label": "Claimable quest and mailbox reward indicators; completed activity indicators and browser verification pending",
        "status": "partial",
        "done": false
      }
    ]
  },
  {
    "id": "quests",
    "title": "Quests and achievements",
    "description": "The Quest Board orb and separate Quests modal.",
    "items": [
      {
        "id": "quests-widget",
        "label": "Bottom-left Quests HUD button",
        "done": true
      },
      {
        "id": "quests-modal",
        "label": "Centered Quests modal with daily, weekly and achievement sections",
        "done": true
      },
      {
        "id": "quests-tabs",
        "label": "Daily, weekly and achievement sections",
        "done": true
      },
      {
        "id": "quests-demo",
        "label": "Example quest cards, progress and claim states",
        "done": true
      },
      {
        "id": "quests-rules",
        "label": "Quest objectives, progress tracking and reset rules",
        "done": true
      },
      {
        "id": "quests-rewards",
        "label": "Five daily/weekly completion reward milestones and validated claims",
        "done": true
      },
      {
        "id": "achievements",
        "label": "Infinite achievement milestones with activity-specific increments",
        "done": true
      },
      {
        "id": "quest-progress-preview",
        "label": "Real gameplay counters and validated reward claims",
        "done": true
      }
    ]
  },
  {
    "id": "inventory-mail",
    "title": "Inventory and Mailbox",
    "description": "Resource browsing and incoming gifts / correspondence.",
    "items": [
      {
        "id": "inventory-widget",
        "label": "Inventory shortcut beside Mailbox",
        "done": true
      },
      {
        "id": "inventory-modal",
        "label": "Centered Inventory modal with category filters",
        "done": true
      },
      {
        "id": "inventory-data",
        "label": "Real item stacks, sorting, details and use actions",
        "done": true
      },
      {
        "id": "mail-widget",
        "label": "Interactable Mailbox shortcut",
        "done": true
      },
      {
        "id": "mail-drawer",
        "label": "Right-side Mailbox drawer with example messages",
        "done": true
      },
      {
        "id": "mail-actions",
        "label": "Local read states and reward-claim interactions",
        "done": true
      },
      {
        "id": "mail-expiry",
        "label": "Real mail delivery, attachment claims and expiry rules",
        "done": false
      },
      {
        "id": "inventory-preview",
        "label": "Search, sorting, item details and persistent XP-item consumption",
        "done": true
      },
      {
        "id": "inventory-full-items",
        "label": "Replace sample stacks with the canonical inventory model for equipment and all resource families",
        "done": false
      },
      {
        "id": "inventory-use-rules",
        "label": "Connect experience-item use, Aether costs and hero XP application",
        "done": false
      },
      {
        "id": "mail-persistent-delivery",
        "label": "Connect real mail delivery, attachment validation, expiry and claim rewards",
        "done": false
      }
    ]
  },
  {
    "id": "hero-hall",
    "title": "Hero Hall",
    "description": "Collection, development and team management.",
    "items": [
      {
        "id": "hero-roster",
        "label": "Hero roster grid and portrait cards",
        "done": true
      },
      {
        "id": "hero-filters",
        "label": "Roster sorting, filters and search",
        "done": true
      },
      {
        "id": "hero-overview",
        "label": "Aspect-themed hero overview with placeholder artwork, grouped stats, skills and workplace status",
        "done": true
      },
      {
        "id": "hero-skills",
        "label": "Basic Attack and Ultimate cards plus independent eight-node skill-upgrade previews",
        "done": true
      },
      {
        "id": "hero-training",
        "label": "Experience / level, stat-breakthrough, shared enhancement and Rank Promotion preview sections",
        "done": true
      },
      {
        "id": "hero-equipment",
        "label": "Real four-slot loadout and derived stat bonuses",
        "done": true
      },
      {
        "id": "hero-progression",
        "label": "Local prototype controls for levels, breakthroughs, Rank Promotion and enhancement nodes",
        "done": true
      },
      {
        "id": "hero-level-persistence",
        "label": "Persist owned hero levels in the versioned local save",
        "done": true
      },
      {
        "id": "team-formation",
        "label": "Five-slot drag-and-drop team formation",
        "done": true
      },
      {
        "id": "team-presets",
        "label": "Three five-slot team presets saved and validated against hero ownership",
        "done": true
      },
      {
        "id": "team-battle-connection",
        "label": "Pass the active saved formation into the campaign battle preview",
        "done": true
      },
      {
        "id": "showcase-hero",
        "label": "Owned-hero showcase moved to Profile with shared roster card and upgrade summary",
        "done": true
      },
      {
        "id": "hero-roster-data",
        "label": "Current working roster: all 25 hero definitions represented in the data-driven prototype",
        "done": true
      },
      {
        "id": "hero-exp-persistence",
        "label": "Persist hero experience, item use and level-up overflow / breakthrough blocking rules",
        "done": false
      },
      {
        "id": "hero-stat-recalculation",
        "label": "Derive final hero stats from level, Rank, breakthroughs, enhancement nodes and equipment",
        "done": false
      },
      {
        "id": "hero-breakthrough-state",
        "label": "Persist ten-level breakthroughs and connect costs / stat growth",
        "done": false
      },
      {
        "id": "hero-enhancement-state",
        "label": "Persist shared eight-node hero enhancement path and required materials",
        "done": false
      },
      {
        "id": "hero-promotion-state",
        "label": "Connect Rank Promotion, hero-specific shards, rank materials and stat potential",
        "done": false
      },
      {
        "id": "skill-track-state",
        "label": "Persist Basic Attack and Ultimate node purchases and validate ordered level gates",
        "done": false
      },
      {
        "id": "skill-track-engine",
        "label": "Apply purchased skill-node effects to structured combat skill data",
        "done": false
      },
      {
        "id": "equipment-state",
        "label": "Persist equipped item IDs per hero and validate one item per equipment slot",
        "done": true
      },
      {
        "id": "equipment-derived-stats",
        "label": "Apply equipment main / secondary stats to hero totals and battle units",
        "done": true
      },
      {
        "id": "hero-comparison",
        "label": "Compare two heroes using the same derived-stat and skill presentation",
        "done": false
      },
      {
        "id": "hero-art-integration",
        "label": "Display generated portrait, bust and full-body hero assets when each is ready",
        "done": true
      }
    ]
  },
  {
    "id": "assets",
    "title": "Visual asset integration",
    "description": "Current content roster and gradual user-generated artwork integration.",
    "items": [
      {
        "id": "working-roster-25",
        "label": "Maintain 25 current hero definitions and matching structured skill-effect records",
        "done": true
      },
      {
        "id": "hero-placeholder-ui",
        "label": "Use explicit, consistent Aspect-based placeholders for heroes without final art",
        "done": true
      },
      {
        "id": "hero-portrait-assets",
        "label": "Integrate generated portraits as they are produced for the 25 working-roster heroes",
        "done": true
      },
      {
        "id": "hero-full-body-assets",
        "label": "Integrate full-body hero sprites for the roster and battle screens",
        "done": true
      },
      {
        "id": "hero-art-consistency",
        "label": "Verify portrait, bust and full-body crops match the same character design",
        "done": false
      },
      {
        "id": "building-art-assets",
        "label": "Integrate custom building sprites when building art is available",
        "done": true
      },
      {
        "id": "town-panorama-art",
        "label": "Integrate the final town panorama when the background asset is ready",
        "done": true
      }
    ]
  },
  {
    "id": "summoning",
    "title": "Summoning Hall",
    "description": "Banners, summon interactions and results.",
    "items": [
      {
        "id": "summon-banners",
        "label": "Banner list and featured hero preview",
        "done": true
      },
      {
        "id": "summon-rates",
        "label": "45 / 35 / 19 / 1 base rates, C/B tutorial pulls, rolling A pity 10 and first S by 25, then S pity 100",
        "done": true
      },
      {
        "id": "summon-controls",
        "label": "Single, ten-pull and exact remaining introductory batch controls",
        "done": true
      },
      {
        "id": "summon-results",
        "label": "Summon result presentation",
        "done": true
      },
      {
        "id": "summon-duplicates",
        "label": "Record duplicate summon copies and per-hero duplicate totals",
        "done": true
      },
      {
        "id": "summon-history",
        "label": "Summon history and resource-cost displays",
        "done": true
      },
      {
        "id": "summon-pool-preview",
        "label": "All 25 heroes browsable in the banner’s dedicated hero pool modal",
        "done": true
      },
      {
        "id": "summon-acquisition-persistence",
        "label": "Add first-copy summons to the saved Hero Hall collection",
        "done": true
      },
      {
        "id": "summon-progress-persistence",
        "label": "Persist confirmed rolling A/S pity and legacy-save migration across identical intro/permanent banners",
        "done": true
      },
      {
        "id": "summon-history-persistence",
        "label": "Persist per-hero duplicate totals and the latest 50 summon results",
        "done": true
      },
      {
        "id": "summon-hero-shards",
        "label": "Grant the correct hero-specific Hero Shards for duplicate summons",
        "done": false
      },
      {
        "id": "premium-currency-art",
        "label": "Starseals cosmic premium currency icon and resource catalogue entry",
        "done": true
      },
      {
        "id": "premium-currency-transactions",
        "label": "Implement Starseals acquisition and spending after economy approval",
        "done": false
      },
      {
        "id": "summon-costs",
        "label": "Spend the defined summon resource / ticket cost atomically with each summon",
        "done": false
      },
      {
        "id": "summon-reward-inventory",
        "label": "Deliver first-copy and duplicate rewards through the shared inventory / resource model",
        "done": false
      },
      {
        "id": "summon-featured-pity",
        "label": "Design and implement permanent-banner featured selection and pity rules",
        "done": false
      }
    ]
  },
  {
    "id": "forge",
    "title": "Forge / Armory",
    "description": "Equipment browsing, crafting and improvement.",
    "items": [
      {
        "id": "equipment-inventory",
        "label": "Persistent equipment inventory with item details, search and slot/attribute/family filters",
        "done": true
      },
      {
        "id": "equipment-slots",
        "label": "Four real equipment slots with instance stats, set bonuses and move confirmation",
        "done": true
      },
      {
        "id": "equipment-crafting",
        "label": "Named-definition crafting with independent Forge item-level cap (10–100), validated costs and saved instances",
        "done": true
      },
      {
        "id": "equipment-enhance",
        "label": "Guaranteed +15 enhancement with milestone rolls, main-stat preview and actual resources",
        "done": true
      },
      {
        "id": "equipment-salvage",
        "label": "Dismantle unlocked, unequipped instances with material and partial dust returns",
        "done": true
      },
      {
        "id": "equipment-refinement",
        "label": "Refinement and enhancement transfer (deliberately deferred)",
        "done": false
      },
      {
        "id": "equipment-canonical-catalogue",
        "label": "Canonical 54 equipment definitions: named and starter families; rarity caps and 18 named effect descriptors; isolated catalogue regression tests",
        "done": true
      },
      {
        "id": "equipment-art-export",
        "label": "54 transparent gear sprites and five atlases generated; gear files imported",
        "done": true
      },
      {
        "id": "equipment-art-integration",
        "label": "Import and register all 54 equipment sprites and replace the sample inventory catalogue in existing screens",
        "done": true
      },
      {
        "id": "equipment-rarity-upgrades",
        "label": "Implement separate rarity upgrades preserving rolls and enhancement; Common→Epic starter / Rare→Legendary named",
        "done": true
      },
      {
        "id": "equipment-weapon-procs",
        "label": "Resolve named weapon procs at 50/60/70% base chance and expose combat results; starter gear never procs or joins sets",
        "done": true
      },
      {
        "id": "equipment-aspect-stats",
        "label": "Ten Aspect damage / damage reduction stats, shared rolls and combat calculations with 16 new icons",
        "done": true
      },
      {
        "id": "equipment-dev-tools",
        "label": "Grant specific equipment definition, rarity and item level in Developer Tools; run equipped builds in Combat Lab",
        "done": true
      },
      {
        "id": "equipment-boss-claims",
        "label": "Boss first-clear rewards and limited daily farming connected to inventory",
        "done": true
      },
      {
        "id": "equipment-material-art",
        "label": "Generate and integrate nine material, Life Leech and utility icons (prompts 198–206)",
        "done": true
      },
      {
        "id": "equipment-item-levels",
        "label": "Forge level × 10 item-level cap, selectable item leveling, campaign drops equal chapter",
        "done": true
      },
      {
        "id": "equipment-source-balance",
        "label": "Balance item-level upgrade costs and non-campaign acquisition sources",
        "done": false
      },
      {
        "id": "equipment-browser-balance",
        "label": "Browser QA and numerical tuning; 28 new runtime regression tests pass",
        "done": false
      },
      {
        "id": "equipment-bulk-salvage",
        "label": "Rarity-filtered bulk dismantling, aggregate returns, explicit confirmation and atomic validation",
        "done": true
      },
      {
        "id": "equipment-progression-cap",
        "label": "Campaign 20% gear drop with 90/10 family split; paid Forge upgrade and combined crafting level cap",
        "done": true
      },
      {
        "id": "equipment-runtime-qa",
        "label": "Test rarity purchases, drop families, stat roll preservation, proc events, salvage and save persistence",
        "done": false
      },
      {
        "id": "forge-shared-inventory",
        "label": "Connect Forge equipment inventory, player inventory and equipped hero items",
        "done": true
      },
      {
        "id": "forge-persistent-crafting",
        "label": "Persist crafted, enhanced, rarity-upgraded and dismantled equipment transactions (refinement deferred)",
        "done": true
      },
      {
        "id": "forge-stat-rules",
        "label": "Apply shared rarity, main / secondary stat rules and enhancement scaling for both equipment families",
        "done": true
      },
      {
        "id": "forge-cost-validation",
        "label": "Validate Aether, Tempering Dust and crafting materials before every Forge action",
        "done": true
      }
    ]
  },
  {
    "id": "conservatory",
    "title": "Conservatory",
    "description": "Garden plots, plant growth and the market.",
    "items": [
      {
        "id": "garden-plots",
        "label": "Garden plot layout and plot states",
        "done": true
      },
      {
        "id": "garden-plants",
        "label": "Plant selection and plant detail cards",
        "done": true
      },
      {
        "id": "garden-growth",
        "label": "Timed crop-growth preview with selection, countdown and harvest interaction",
        "done": true
      },
      {
        "id": "garden-stock",
        "label": "Local harvest-stock and inventory display preview",
        "done": true
      },
      {
        "id": "garden-market",
        "label": "Hourly market-price preview and quantity-based selling controls",
        "done": true
      },
      {
        "id": "garden-plant-data",
        "label": "Data-driven sample crop catalogue with reward types and illustrative values",
        "done": true
      },
      {
        "id": "garden-persistent-plots",
        "label": "Persist planted crops, plot state and completion times across reloads",
        "done": false
      },
      {
        "id": "garden-harvest-payout",
        "label": "Deliver harvested stock and sale rewards through shared inventory / resources",
        "done": false
      },
      {
        "id": "garden-market-clock",
        "label": "Persist deterministic market refresh timing and price multipliers",
        "done": false
      },
      {
        "id": "garden-production-rules",
        "label": "Persistent crop growth, stock, market sales and workforce modifiers implemented; finalize crop balance and catalogue",
        "done": false
      }
    ]
  },
  {
    "id": "harbour",
    "title": "Harbour",
    "description": "Campaign, expeditions, Endless Descent, Aspect Towers and events.",
    "items": [
      {
        "id": "expedition-board",
        "label": "Compact destination list and side-by-side team assignment",
        "done": true
      },
      {
        "id": "expedition-assign",
        "label": "Owned-hero expedition assignment and local progress / claim preview",
        "done": true
      },
      {
        "id": "campaign-map",
        "label": "Campaign chapter map",
        "done": true
      },
      {
        "id": "campaign-stage",
        "label": "Three selectable wave previews with actual combat creature sprites and formation slots",
        "done": true
      },
      {
        "id": "endless-descent",
        "label": "The Endless Descent interface",
        "done": true
      },
      {
        "id": "aspect-towers",
        "label": "Five Aspect Tower interfaces",
        "done": true
      },
      {
        "id": "harbour-events",
        "label": "Event preview interface with selectable events and progress",
        "done": true
      },
      {
        "id": "campaign-stage-progression",
        "label": "Ten prototype chapters with sequential stage and chapter unlocks",
        "done": true
      },
      {
        "id": "idle-chapter-selection",
        "label": "Choose a fully cleared Campaign Chapter as the offline idle target and apply its Aether-per-minute rate",
        "done": false
      },
      {
        "id": "idle-accumulation-cap",
        "label": "Decide and enforce the maximum offline accumulation period and overflow behaviour",
        "done": false
      },
      {
        "id": "expedition-state",
        "label": "Persistent expedition teams, timers, bonus packages and atomic resource payouts",
        "done": true
      },
      {
        "id": "campaign-enemy-data",
        "label": "Ten chapters: revised 1/2/3 Chapter 1 wave ramp, increasing formations and Elite milestones",
        "done": true
      },
      {
        "id": "campaign-battle-flow",
        "label": "Launch playable campaign battles with saved team and prototype creature waves",
        "done": true
      },
      {
        "id": "campaign-results",
        "label": "Persist victories, stage rewards, hero experience and campaign progress from resolved combat",
        "done": true
      },
      {
        "id": "endless-descent-rules",
        "label": "Define and connect depth scaling, checkpoints, repeat rewards and best-depth records",
        "done": false
      },
      {
        "id": "aspect-tower-rules",
        "label": "Connect tower schedules, attempt limits, aspect restrictions and material rewards",
        "done": false
      }
    ]
  },
  {
    "id": "archive",
    "title": "Grand Archive",
    "description": "The catalogue of the world and its discoveries.",
    "items": [
      {
        "id": "archive-categories",
        "label": "Catalogue categories and browsing filters",
        "done": true
      },
      {
        "id": "archive-entries",
        "label": "Reference entries for the 25-hero working roster, equipment, companions, resources and game concepts",
        "done": true
      },
      {
        "id": "archive-reference",
        "label": "Aspect, status and material reference entries",
        "done": true
      },
      {
        "id": "archive-details",
        "label": "Entry detail and discovery presentation",
        "done": true
      },
      {
        "id": "archive-reference-data",
        "label": "Data-driven catalogue reference for 25 heroes, equipment, Aspects, statuses and resources",
        "done": true
      },
      {
        "id": "archive-roster-art",
        "label": "Show working-roster heroes with art placeholders until their images are integrated",
        "done": true
      },
      {
        "id": "archive-discovery-state",
        "label": "Persist discovered / undiscovered catalogue entries from actual gameplay",
        "done": false
      },
      {
        "id": "archive-completeness",
        "label": "Validate Archive coverage against the live hero, equipment, companion and resource definitions",
        "done": false
      },
      {
        "id": "bestiary-encounter-persistence",
        "label": "Dedicated Bestiary with persistent first-encounter discovery",
        "done": true
      },
      {
        "id": "prototype-regression-execution",
        "label": "Run regression suite and verify all five tutorial starters",
        "done": false
      },
      {
        "id": "reconciled-regression-suite",
        "label": "Reconcile thirteen stale/failing regressions with current rules; fix fresh save schema and reset resource-discovery leakage (168/168 tests passing)",
        "done": true
      }
    ]
  },
  {
    "id": "alchemy",
    "title": "Alchemical Laboratory",
    "description": "Resource conversion and selected passive production.",
    "items": [
      {
        "id": "alchemy-recipes",
        "label": "Recipe and conversion list",
        "done": true
      },
      {
        "id": "alchemy-detail",
        "label": "Recipe inputs and output preview",
        "done": true
      },
      {
        "id": "alchemy-selector",
        "label": "Single selected passive-output preview with material-specific options",
        "done": true
      },
      {
        "id": "alchemy-rate",
        "label": "Selectable production rates and accumulated output",
        "done": true
      },
      {
        "id": "alchemy-output-data",
        "label": "Data-driven passive-output options and transmutation recipe placeholders",
        "done": true
      },
      {
        "id": "alchemy-production-persistence",
        "label": "Persist selected output, elapsed production time and accumulated amount",
        "done": true
      },
      {
        "id": "alchemy-inventory-delivery",
        "label": "Collect selected Laboratory output into shared resources with storage validation",
        "done": true
      },
      {
        "id": "alchemy-recipes-connected",
        "label": "Define and connect transmutation recipe inputs, costs, outputs and validation",
        "done": false
      },
      {
        "id": "alchemy-unlocks",
        "label": "Connect progressive output unlocks and output-switching rules",
        "done": false
      },
      {
        "id": "persistent-lab-production",
        "label": "Persist Laboratory selection, timer and inventory collection with 12-hour cap",
        "done": true
      },
      {
        "id": "lab-production-qa",
        "label": "Verify Laboratory production, workforce modifiers and overview collection",
        "done": false
      }
    ]
  },
  {
    "id": "spirits",
    "title": "Spirit Sanctuary",
    "description": "Companion discovery and development.",
    "items": [
      {
        "id": "companion-list",
        "label": "Sample companion collection, Aspect identities and companion profile cards",
        "done": true
      },
      {
        "id": "companion-locked-profiles",
        "label": "Locked companion collection without hatching",
        "done": true
      },
      {
        "id": "companion-detail",
        "label": "Companion detail and attributes",
        "done": true
      },
      {
        "id": "companion-growth",
        "label": "Local Companion Feed level-up and ability-slot previews",
        "done": true
      },
      {
        "id": "companion-demo-data",
        "label": "Data-driven sample companion collection with Aspect identities and ability placeholders",
        "done": true
      },
      {
        "id": "companion-persistence",
        "label": "Persist owned companions, levels, selected companion and ability slots",
        "done": false
      },
      {
        "id": "companion-acquisition-rules",
        "label": "Define companion acquisition through future progression, potentially Aspect Towers; no hatching",
        "done": false
      },
      {
        "id": "companion-feed-delivery",
        "label": "Connect Companion Feed consumption and derived companion stats",
        "done": false
      }
    ]
  },
  {
    "id": "shrine",
    "title": "Shrine",
    "description": "Manual Hero Shard exchange and selected-hero shard shop.",
    "items": [
      {
        "id": "shard-quantity",
        "label": "Hero Shard quantity selector",
        "done": true
      },
      {
        "id": "shard-preview",
        "label": "Hero Shard-to-Sigil conversion preview and manual confirmation",
        "done": true
      },
      {
        "id": "sigil-balance",
        "label": "Remembrance Sigil balance",
        "done": true
      },
      {
        "id": "shard-shop",
        "label": "Selected-hero shard shop preview",
        "done": true
      },
      {
        "id": "shrine-resource-connection",
        "label": "Connect Hero Shard consumption and Remembrance Sigil rewards to shared resources",
        "done": false
      },
      {
        "id": "shrine-shop-transactions",
        "label": "Connect selected-hero shard purchases, costs and inventory delivery",
        "done": false
      },
      {
        "id": "shrine-economy-rules",
        "label": "Finalize conversion ratios, shop prices, purchase limits and passive-output decision",
        "done": false
      }
    ]
  },
  {
    "id": "combat",
    "title": "Combat and results",
    "description": "The automated battle presentation.",
    "items": [
      {
        "id": "battlefield",
        "label": "Battlefield layout and five-position formations",
        "done": true
      },
      {
        "id": "battle-units",
        "label": "Hero and enemy battle units",
        "done": true
      },
      {
        "id": "battle-status",
        "label": "Health, Ultimate gauges and status indicators",
        "done": true
      },
      {
        "id": "battle-speed",
        "label": "Live 1× / 2× playback speed controls",
        "done": true
      },
      {
        "id": "battle-results",
        "label": "Resolved victory, defeat, draw and action-limit result screen",
        "done": true
      },
      {
        "id": "battle-stats",
        "label": "Actual damage, healing, shields and reaction contribution summary",
        "done": true
      },
      {
        "id": "battle-engine-core",
        "label": "Pure continuous-action resolver, structured definitions for all 25 heroes and 21 status reactions with regression coverage",
        "done": true
      },
      {
        "id": "battle-engine",
        "label": "Finalize authored enemy data and progression integration (no persistent battle history)",
        "done": false
      },
      {
        "id": "combat-session",
        "label": "Deterministic headless multi-wave session with Health / gauge carryover and terminal outcomes",
        "done": true
      },
      {
        "id": "combat-feedback",
        "label": "Real damage, critical, heal and shield numbers; status durations and event-driven combat artwork",
        "done": true
      },
      {
        "id": "combat-sandbox",
        "label": "Five distinct roster opponents in separate non-progressing sandbox",
        "done": true
      },
      {
        "id": "combat-stage-victory",
        "label": "Require resolved campaign victory before saving a stage clear",
        "done": true
      },
      {
        "id": "combat-ai-priorities",
        "label": "Finalize role-based enemy selection and optional manual target override",
        "done": false
      },
      {
        "id": "combat-skill-presentation",
        "label": "Map all 50 roster skills to explicit visual families and delivery profiles independent of mechanical damage",
        "done": true
      },
      {
        "id": "combat-impact-timeline",
        "label": "Separate deterministic resolver actions from impact-timed Health, shield, damage and hurt presentation",
        "done": true
      },
      {
        "id": "combat-target-choreography",
        "label": "Simultaneous AoE and distinct random hits, sequential bounces and multiple-hit beats",
        "done": true
      },
      {
        "id": "combat-playback-clock",
        "label": "Scale, pause and step presentation clock; remove travel/lunge for reduced motion",
        "done": true
      },
      {
        "id": "combat-playback-tests",
        "label": "Verify skill profiles, impact timing, bounce order, multi-hit, final outcome and seeded speed invariance",
        "done": true
      },
      {
        "id": "ultimate-pose-art",
        "label": "Generate and integrate one dedicated Ultimate pose per hero (25, deferred)",
        "done": false
      },
      {
        "id": "questionnaire-answers",
        "label": "Record approved combat presentation, companion, fragment and reward decisions",
        "done": true
      },
      {
        "id": "expedition-bonus-policy",
        "label": "Single bonus roll per expedition with a configurable bonus package; separate reward preview groups",
        "done": true
      },
      {
        "id": "duplicate-shard-policy",
        "label": "Lookup fragment payout by original canonical C/B/A/S rank; author numeric table later",
        "done": true
      },
      {
        "id": "combat-visual-qa",
        "label": "Visually test attack poses, travel routes, simultaneous and sequential impacts, speed and reduced motion",
        "done": false
      },
      {
        "id": "combat-balance-simulator",
        "label": "Repeatable damage comparison across real skill patterns, enemy formations and party sizes",
        "done": true
      },
      {
        "id": "combat-real-rewards",
        "label": "Grant fixed campaign rewards and hero experience from resolved combat",
        "done": false
      },
      {
        "id": "combat-wave-progression",
        "label": "Finalize authored enemy waves; carryover implemented",
        "done": false
      },
      {
        "id": "combat-autoplay-controls",
        "label": "Live automatic targeting, pause / resume and single-action stepping",
        "done": true
      },
      {
        "id": "combat-team-validity",
        "label": "Validate owned formation at entry; finalize worker / expedition availability and progression stats",
        "done": false
      },
      {
        "id": "ground-area-effects",
        "label": "Ground-anchor all _area combat effect sprites",
        "done": true
      },
      {
        "id": "reaction-vfx-qa",
        "label": "Verify all reaction effects and ground anchors in live combat",
        "done": false
      },
      {
        "id": "wave-carryover",
        "label": "Preserve surviving unit combat state across waves",
        "done": true
      },
      {
        "id": "stage-scroll",
        "label": "Grant one Summoning Scroll per first stage clear",
        "done": true
      },
      {
        "id": "reaction-delay",
        "label": "Show reaction artwork shortly after ordinary impact",
        "done": false
      },
      {
        "id": "enhancement-combat-preview",
        "label": "Apply saved enhancement and breakthrough preview effects in campaign combat",
        "done": true
      },
      {
        "id": "mandatory-tutorial-flow",
        "label": "Guide fresh scenario through C summon, stage 1 and B summon; browser QA pending",
        "done": true
      },
      {
        "id": "approved-xp-curve",
        "label": "Approved XP curve, experience items and automatic leveling with breakthrough gates",
        "done": true
      },
      {
        "id": "derived-hero-stats",
        "label": "Shared level, breakthrough and enhancement derived stats",
        "done": true
      }
    ]
  },
  {
    "id": "account",
    "title": "Account, tutorial and progression",
    "description": "Player-facing systems connecting all activities.",
    "items": [
      {
        "id": "tutorial",
        "label": "First-launch tutorial guide and step presentation preview",
        "done": true
      },
      {
        "id": "account-level",
        "label": "Account XP and Account Level progression",
        "done": false
      },
      {
        "id": "offline-rewards",
        "label": "Persistent idle Aether reward chest with a 15-minute collection threshold",
        "done": true
      },
      {
        "id": "settings-screen",
        "label": "Settings screen and preferences",
        "done": true
      },
      {
        "id": "save-feedback",
        "label": "Save / load feedback and state persistence",
        "done": true
      },
      {
        "id": "versioned-local-game-save",
        "label": "Versioned local save provider with safe loading and persistence feedback",
        "done": true
      },
      {
        "id": "save-backup",
        "label": "Export and import validated versioned local save backups",
        "done": true
      },
      {
        "id": "tutorial-scripted-pulls",
        "label": "Distribute 25 introductory pulls across tutorial steps, fixing A-rank at pulls 10 and 20 and Legendary S-rank at pull 25",
        "done": false
      },
      {
        "id": "tutorial-permanent-actions",
        "label": "Make tutorial steps perform the permanent summon, assignment and campaign actions",
        "done": false
      },
      {
        "id": "account-xp-sources",
        "label": "Define and grant Account XP from campaign, quests, summons and sanctuary progression",
        "done": false
      },
      {
        "id": "account-reward-scaling",
        "label": "Scale Aether and hero-experience quest rewards by Account Level",
        "done": false
      },
      {
        "id": "save-migration-tests",
        "label": "Verify current-version save validation and persistence; obsolete formats unsupported",
        "done": false
      },
      {
        "id": "time-accounting-tests",
        "label": "Add deterministic timer tests for crop growth, expeditions, missions and offline production",
        "done": false
      }
    ]
  },
  {
    "id": "playground-tools",
    "title": "Playground testing tools",
    "description": "Temporary controls that make it easier to inspect and exercise every prototype screen.",
    "items": [
      {
        "id": "combat-lab-formation",
        "label": "Combat lab: independent five-slot teams, empty slots, roster selection and stat modifiers; seeded visual playback available",
        "done": true
      },
      {
        "id": "combat-lab-batches",
        "label": "Combat lab: reproducible 1–250 battle trials in a cancellable background worker",
        "done": true
      },
      {
        "id": "combat-lab-analysis",
        "label": "Combat lab: outcomes, contribution metrics, filtered first-trial event trace, calculation details, baseline comparison and JSON export",
        "done": true
      },
      {
        "id": "combat-lab-tests",
        "label": "Regression coverage for seeded batches, event accounting, terminal outcomes, workspace saves and summon history",
        "done": true
      },
      {
        "id": "combat-lab-browser-qa",
        "label": "Visually verify combat lab layout, worker progress/cancellation and export in browser",
        "done": false
      },
      {
        "id": "developer-tools-modal",
        "label": "Developer Tools from header and open building dialogs, shared state and design tokens",
        "done": true
      },
      {
        "id": "developer-hero-controls",
        "label": "Unlock any canonical roster hero or all 25; set owned hero levels",
        "done": true
      },
      {
        "id": "developer-progression-controls",
        "label": "Set Chapter 1 test progress and building levels without claiming rewards",
        "done": true
      },
      {
        "id": "developer-tools-tests",
        "label": "Regression tests for catalogue grants, clean account, clock, saves, hero unlocks and progression validation",
        "done": true
      },
      {
        "id": "developer-tools-browser-qa",
        "label": "Visually test nested tools dialog, time jumps, item grant and full save reset in browser",
        "done": false
      },
      {
        "id": "developer-preview-persistence",
        "label": "Crop, expedition and Laboratory state persisted; remaining operation and companion persistence to verify",
        "done": false
      },
      {
        "id": "quick-building-access",
        "label": "Quick-open directory for all building workspaces",
        "done": false
      },
      {
        "id": "resource-controls",
        "label": "Grant, set and remove catalogue items; edit account level and view saved balances",
        "done": true
      },
      {
        "id": "idle-time-controls",
        "label": "Persistent forward-only test clock, active building timers and campaign idle reset",
        "done": true
      },
      {
        "id": "save-scenarios",
        "label": "Confirmed fresh-account and stocked-demo reset with backup export and tutorial replay",
        "done": true
      }
    ]
  },
  {
    "id": "lighthouse",
    "title": "Lighthouse",
    "description": "A separate coastal building reserved for future design.",
    "items": [
      {
        "id": "lighthouse-marker",
        "label": "Separate Lighthouse marker beside Harbour",
        "done": true
      },
      {
        "id": "lighthouse-purpose",
        "label": "Define future Lighthouse gameplay system",
        "done": false
      }
    ]
  },
  {
    "id": "online",
    "title": "Future online and social",
    "description": "Deferred until the offline game is established.",
    "items": [
      {
        "id": "public-profile",
        "label": "Online player profile and public showcase",
        "done": false
      },
      {
        "id": "friends",
        "label": "Friends list and friend discovery",
        "done": false
      },
      {
        "id": "gifts",
        "label": "Daily energy gifts and claims",
        "done": false
      },
      {
        "id": "arena",
        "label": "Asynchronous Arena and defensive team setup",
        "done": false
      },
      {
        "id": "leaderboards",
        "label": "Global, seasonal and friends-only leaderboards",
        "done": false
      }
    ]
  },
  {
    "id": "sprite-integration",
    "title": "Artwork and visual polish",
    "description": "Integrate the canonical artwork library and replace prototype placeholders.",
    "items": [
      {
        "id": "shared-sprites",
        "label": "Shared sprite resolver and fallback icons",
        "done": true
      },
      {
        "id": "town-art",
        "label": "Town panorama and building artwork",
        "done": true
      },
      {
        "id": "hero-art",
        "label": "Hero roster and overview artwork",
        "done": true
      },
      {
        "id": "branding",
        "label": "Application icon and favicon",
        "done": true
      },
      {
        "id": "modal-layer",
        "label": "Portal-based modal layering and fantasy frame",
        "done": true
      },
      {
        "id": "summon-art",
        "label": "Existing banner and hero art used for summon reveal; optional unique chamber art tracked separately",
        "done": true
      },
      {
        "id": "combat-art",
        "label": "Combat side sprites, attack / hit poses, battlefield and status artwork integrated",
        "done": true
      },
      {
        "id": "inventory-art",
        "label": "All resource, equipment slot and inventory artwork",
        "done": false
      },
      {
        "id": "visual-qa",
        "label": "Responsive visual QA and asset coverage audit",
        "done": false
      },
      {
        "id": "hero-layout",
        "label": "Bound full hero artwork and improve overview contrast and skill cards",
        "done": true
      },
      {
        "id": "asset-audit",
        "label": "Verify all skill, stat, status and resource mappings against asset filenames",
        "done": false
      },
      {
        "id": "hero-selector",
        "label": "Shared illustrated roster cards in Hero Hall and profile",
        "done": true
      },
      {
        "id": "upgrade-gates",
        "label": "Eight sequential skill upgrade nodes at levels 20–160",
        "done": true
      },
      {
        "id": "battle-regions",
        "label": "Region-selected battlefield backgrounds and floating combat HUD",
        "done": true
      },
      {
        "id": "reaction-visuals",
        "label": "All 21 dedicated reaction sprites mapped to combat events; browser QA separate",
        "done": true
      },
      {
        "id": "inventory-views",
        "label": "Illustrated grid/list inventory with rarity and Aspect accents",
        "done": true
      },
      {
        "id": "summon-reveal",
        "label": "Skippable fullscreen summon reveal and rank-coloured multi-pull summary",
        "done": true
      },
      {
        "id": "building-layouts",
        "label": "Compact headers and content-sized building modals",
        "done": false
      },
      {
        "id": "building-accents",
        "label": "Shared ornate frames, centralized building colors and themed modal headers",
        "done": true
      },
      {
        "id": "town-camera",
        "label": "Manual zoom and smooth building focus",
        "done": false
      },
      {
        "id": "asset-catalogue",
        "label": "Searchable bundled asset catalogue with categories, previews and hero pose coverage",
        "done": true
      },
      {
        "id": "asset-packs-imported",
        "label": "Recover and catalogue 133 existing artwork files",
        "done": true
      },
      {
        "id": "combat-event-art",
        "label": "Animate existing attack / hurt poses and target impact, area and support effects from engine events",
        "done": true
      },
      {
        "id": "combat-travel-art",
        "label": "Connect travelling projectile and short melee lunge playback to resolved skill targets",
        "done": true
      },
      {
        "id": "garden-growth-art",
        "label": "Show four crop growth stages in Conservatory plots and market",
        "done": true
      },
      {
        "id": "avatar-border",
        "label": "Select five illustrated avatar borders and persist cosmetic selection",
        "done": true
      },
      {
        "id": "companion-views",
        "label": "Show all five companion artwork sets in collection / hatch previews and Archive",
        "done": true
      },
      {
        "id": "companion-combat-art",
        "label": "Deferred: connect companion battlefield sprites after companion combat rules are decided",
        "done": false
      },
      {
        "id": "archive-reference-art",
        "label": "Illustrate Archive hero, companion, resource, Aspect and building entries",
        "done": true
      },
      {
        "id": "hud-reward-art",
        "label": "Connect existing chest, lock, event, mail and quest artwork to shared presentation",
        "done": true
      },
      {
        "id": "fragment-art",
        "label": "Approved final fragment composition from hero portraits and matching Aspect layers",
        "done": true
      },
      {
        "id": "responsive-qa",
        "label": "Normal zoom, ultrawide, keyboard and reduced-motion testing",
        "done": false
      },
      {
        "id": "enemy-skill-prompts",
        "label": "Audit and write 45 enemy Basic/Ultimate/Boss passive prompts; five 3x3 Aspect atlases",
        "done": true
      },
      {
        "id": "enemy-ability-icons",
        "label": "Generate, crop and import 45 canonical enemy ability icons; shared presentation in Bestiary, campaign, Boss details and Combat Lab",
        "done": true
      },
      {
        "id": "shared-banner-redesign-prompt",
        "label": "Prepare shared Introduction/Permanent simplified ensemble and Special banner master prompts",
        "done": true
      },
      {
        "id": "shared-banner-redesign",
        "label": "Replace Introduction/Permanent image with shared cel-shaded ensemble of S-rank heroes and smaller A-rank heroes",
        "done": false
      },
      {
        "id": "special-banner-design",
        "label": "Approve first limited banner cast, odds, guarantee, duration and spending; finish individual prompt (no prototype expiry)",
        "done": false
      },
      {
        "id": "special-banner-integration",
        "label": "Special banner artwork and data-driven summoning UI; connect existing Special Scroll currency and approved mechanics",
        "done": false
      },
      {
        "id": "utility-status-art",
        "label": "Resolve three live status icon fallbacks; optional four-icon status and passive sheet",
        "done": false
      },
      {
        "id": "art-usage-qa",
        "label": "Actual asset use and responsive QA of combat poses, VFX, environments, Boss HUD and banner crops",
        "done": false
      },
      {
        "id": "battle-ultimate-cutin",
        "label": "Playback-synchronized hero/Elite/Boss Ultimate cut-in using dedicated pose and ability icon",
        "done": true
      },
      {
        "id": "battle-team-rails",
        "label": "Live player/enemy five-slot portrait rails with shared gauges, ability icons and reserved companion slots",
        "done": true
      },
      {
        "id": "battle-team-cutin-qa",
        "label": "Browser QA of responsive battle rails, companion preview, Ultimate cut-in and tooltip layout",
        "done": false
      }
    ]
  },
  {
    "id": "ui-consolidation",
    "title": "UI consolidation and reward presentation",
    "description": "Shared primitives and remaining integration checks.",
    "items": [
      {
        "id": "design-tokens",
        "label": "Shared Aspect, rank, rarity and surface tokens",
        "done": true
      },
      {
        "id": "token-migration",
        "label": "Migrate remaining legacy styles to shared tokens",
        "done": false
      },
      {
        "id": "resource-catalogue",
        "label": "Shared resource catalogue and tier resolution",
        "done": true
      },
      {
        "id": "item-slot",
        "label": "Reusable illustrated ItemSlot and item tooltip",
        "done": true
      },
      {
        "id": "reward-items",
        "label": "Shared reward groups in campaign, expedition board and duplicate summons",
        "done": true
      },
      {
        "id": "reward-delivery",
        "label": "Finalize reward quantities and connect delivery",
        "done": false
      },
      {
        "id": "panel-migration",
        "label": "Migrate remaining legacy panels to shared surfaces",
        "done": false
      },
      {
        "id": "stylesheet-dedup",
        "label": "Full stylesheet deduplication and cascade audit",
        "done": false
      },
      {
        "id": "decorative-separator",
        "label": "Shared decorative separator",
        "done": true
      },
      {
        "id": "battlefield-alignment",
        "label": "Align Verdant formation anchors and independent combat HUD",
        "done": true
      },
      {
        "id": "battlefield-qa",
        "label": "Verify sprite padding, HUD overlap and all five battlefield layouts",
        "done": false
      },
      {
        "id": "build-regression",
        "label": "Run build, lint and responsive regression checks",
        "done": false
      },
      {
        "id": "combat-screen",
        "label": "Dedicated combat screen and hover HUD",
        "done": true
      },
      {
        "id": "chapter-affinity",
        "label": "Chapter affinity and regional battlefield selection",
        "done": true
      },
      {
        "id": "fixed-stage-rewards",
        "label": "Author fixed increasing stage rewards and boss extras",
        "done": false
      },
      {
        "id": "expedition-bonus",
        "label": "Author expedition bonus probabilities, packages, amounts and persistent payout (single-roll policy implemented)",
        "done": false
      },
      {
        "id": "expedition-popup",
        "label": "Illustrated expedition collection popup (presentation preview)",
        "done": true
      },
      {
        "id": "duplicate-overlay",
        "label": "Hero portrait and fragment overlay for duplicate summons; original rank amount policy (numeric values pending)",
        "done": true
      },
      {
        "id": "compact-quantities",
        "label": "Compact item quantities and exact tooltip values",
        "done": true
      },
      {
        "id": "resource-metadata",
        "label": "Complete resource sources, uses and owned amount integration",
        "done": false
      },
      {
        "id": "facility-decoration",
        "label": "First-pass building-specific decorative accents and existing artwork motifs",
        "done": true
      }
    ]
  },
  {
    "id": "enemy-roster",
    "title": "Non-hero enemies and Boss encounters",
    "description": "25 creature concepts across five Aspects; test-approved kits in the shared combat engine, with art and authored content pending.",
    "items": [
      {
        "id": "enemy-identities",
        "label": "25 established creature identities and confirmed Regular / Elite / Boss skill counts",
        "done": true
      },
      {
        "id": "enemy-roster-draft",
        "label": "Draft enemy-roster.md: stats, targeting, presentation and 45 abilities",
        "done": true
      },
      {
        "id": "enemy-roster-review",
        "label": "Record all 21 confirmed enemy design questionnaire decisions",
        "done": true
      },
      {
        "id": "enemy-balance",
        "label": "Balance the provisional level curve, enemy stat budgets, skills and solo Boss passives",
        "done": false
      },
      {
        "id": "enemy-asset-integration",
        "label": "All 150 creature image files integrated; facing, scaling and browser visual QA tracked separately",
        "done": true
      },
      {
        "id": "enemy-structured-data",
        "label": "Shared structured enemy definitions, Regular gauge omission and five Boss passive triggers with regression tests",
        "done": true
      },
      {
        "id": "enemy-combat-lab",
        "label": "Creature selection, repeat creatures, level controls and standalone Boss presets in Combat Lab",
        "done": true
      },
      {
        "id": "enemy-campaign-waves",
        "label": "Canonical creature waves and final-wave Elites every fifth stage; prototype formations",
        "done": true
      },
      {
        "id": "enemy-boss-mode",
        "label": "Rotating standalone Boss challenges with ten victory-unlocked difficulties",
        "done": true
      },
      {
        "id": "enemy-bestiary",
        "label": "Persist encounter discovery and reveal creatures in Grand Archive Bestiary",
        "done": false
      },
      {
        "id": "boss-hud",
        "label": "Larger standalone Boss sprite and expanded Health / Ultimate HUD (browser QA pending)",
        "done": true
      }
    ]
  },
  {
    "id": "refinement-dec21",
    "title": "Interface refinement and progression connections",
    "description": "Implementation progress; prototypes remain distinct from final rules and visual QA.",
    "items": [
      {
        "id": "compact-quest-rewards",
        "label": "Compact quest rows and fixed-size reward cards",
        "done": true
      },
      {
        "id": "inventory-discovery",
        "label": "Persist resource discovery; hide never-owned items, preserve depleted discovered stacks",
        "done": true
      },
      {
        "id": "hero-xp-storage",
        "label": "Atomic XP item consumption and saved hero XP from Inventory and Hero Hall",
        "done": true
      },
      {
        "id": "hero-usage",
        "label": "Recorded first campaign clears per participating hero; profile uses shared roster cards",
        "done": true
      },
      {
        "id": "sprite-audit-20261221",
        "label": "Repository-wide static asset inventory and remaining-art checklist",
        "done": true
      },
      {
        "id": "aspect-diagram",
        "label": "Reuse existing Aspect advantage diagrams and enemy circle art in Archive",
        "done": true
      },
      {
        "id": "encounter-tuning",
        "label": "Finalize campaign enemy levels, stage 9–10 formations and milestone tuning",
        "done": false
      },
      {
        "id": "hero-xp-curve",
        "label": "Define XP thresholds, level stat gains, breakthrough costs and apply them to combat",
        "done": false
      },
      {
        "id": "saved-upgrade-preview",
        "label": "Persist sequential skill, enhancement and breakthrough preview nodes; show them in Profile",
        "done": true
      },
      {
        "id": "account-age",
        "label": "Derive sanctuary age from a saved creation date and migrate legacy day counts",
        "done": true
      },
      {
        "id": "profile-stat-formula",
        "label": "Derive real account power; configure account XP progression",
        "done": false
      },
      {
        "id": "summon-reveal-qa",
        "label": "Review fullscreen animation, rank colours and reduced-motion behavior in browser",
        "done": false
      },
      {
        "id": "expedition-qa",
        "label": "Define expedition energy, slot limits and payout; browser layout QA",
        "done": false
      },
      {
        "id": "quest-real-tracking",
        "label": "Progression-aware quests, validated snapshots and building eligibility; diversity and new CI pending",
        "done": false
      },
      {
        "id": "events-live",
        "label": "Define actual event schedules, effects, and optional Harbour deep links",
        "done": false
      },
      {
        "id": "summon-results-roster",
        "label": "Responsive ten-pull result grid, sprite icons and shared roster cards in pool/history/Archive",
        "done": true
      },
      {
        "id": "shared-skill-training",
        "label": "Shared Overview skill cards, compact Training and horizontal enhancement nodes",
        "done": true
      },
      {
        "id": "showcase-upgrade-orbs",
        "label": "Showcase skill art and 24 individually tooltip-enabled upgrade orbs",
        "done": true
      },
      {
        "id": "combat-paired-art-import",
        "label": "Import 100 existing paired Ultimate/Defeat poses and 18 existing environments; preserve defeat scale and opacity",
        "done": true
      },
      {
        "id": "combat-pose-geometry",
        "label": "Audit all 150 hero/enemy poses, normalize support anchors and isolate combat HUD layers; regression tests",
        "done": true
      },
      {
        "id": "approved-economy-20261222",
        "label": "Linear building supplies and campaign-level rarity crafting implemented; expedition selectors and fractional scroll collection implemented; Shrine, Archive and Laboratory selectable production wired; CI #111: 196 tests, build and lint passed. Simulation #2 returned 1,000 scenarios; median stages at day 1 active/moderate/balanced/idle: 50/50/20/5; all finished by day 14. Results provisional: attempt budget excludes repeat farming, blocked breakthrough counts are retries, and simulation stops at chapter 5. Simulation comparison: baseline and chapter ramp variants, repeat farming charged against attempt budgets, post-chapter-5 farming, combat clock totals, resource-specific breakthrough shortages and representative traces added; CI #117 verified 196/196 tests, build and lint passed. Comparative run #4 still in progress (391/2000 records observed); baseline day-one median stages 50/50/20/5, active median Aether 243904 and 75 equipment. Comparative #4 cancelled after 800 unique baseline records (days 1, 3, 7, 14 complete); all 200 accounts cleared chapter 5 by day 14. Active median Aether 3943721, gear 999, repeat wins 4990. No ramp results. New workflow limited to 200 three-day scenarios (2 variants, 4 profiles, 5 heroes, 5 seeds). Simulation #5 completed 200 unique records; CI #122 passed 196 tests/build/lint. Baseline/ramp identical progression and economy aggregates, but trace confirms tutorial enemy Power 18 vs 15.3 and damage 19 vs 16. Difficulty affects combat duration; no live balance changes approved. Simulation-only approval: compare baseline against 10% compound enemy level growth replacing 3% linear growth, tutorial offence 85%, repeat resource reward reduction toward 20%, repeat gear thinning toward 10%, idle Aether +25%. Target active day-one median 25 stages; 200 one-day scenarios. No live balance changes; Level curve run 51200714916: 200 unique results; active/moderate/balanced/idle median stages 37/34/20/5 vs baseline 50/50/20/5. Tutorial failures unchanged; active spikes 3-10 and 5-4. CI 196 tests passed. Exact policy run 51201624501 verified 200 unique records; CI 196 passed. Compound median stages 37/34/20/5. Added configurable polynomial comparison, unchanged-team retry avoidance, endpoint idle collection, optional idle XP +25%, and policy isolation regression. Run 51202593369: 200 unique records; CI 197 passed. Three-day compound medians 35/34/34/15 vs polynomial 24/24/23/15; polynomial wall 3-5. Refined coefficients, daily checkpoints, optional basic passive and expedition bonuses, expedition simulation and idle isolation test committed; verification pending. Selectable production/Forge bonuses not covered; no live balance changes.",
        "status": "partial",
        "done": false
      },
      {
        "id": "quality-checks-20261222",
        "label": "Automated quality workflow: previous tests, build and lint passed; new quest checks pending",
        "status": "partial",
        "done": false
      },
      {
        "id": "feedback-browser-qa",
        "label": "Review screenshot feedback layouts, tooltip clipping, and actual pose transitions in browser; tune support points if needed",
        "done": false
      },
      {
        "id": "remaining-art",
        "label": "Generate only approved missing assets listed in prompting.txt",
        "done": false
      }
    ]
  }
]

// Conservatory six level-gated plots, bulk harvest/replant and persistent crop memory implemented; visual review pending.

// Campaign comparison b332c0a: run 51357435443 completed 200/200 through 2-10, zero defeats, both encounter variants 100%; quality run 51357435499 passed 202 tests, build and lint. Equipment assignment after 1-3 verified 200/200. Timing and shared preparation policy limit interpretation; e86e53e adds combat elapsed time, stage/formation records and profile preparation cadence; rerun pending. No live encounter change.

// Neri configuration B approved and adopted after 100/100 experimental victories; minimum HP 30.8 at 1-4 and 581.4 at 1-5. Mailbox grid and single summon sizing implemented. Trading Post artwork absent from building assets. CI/browser verification pending.
