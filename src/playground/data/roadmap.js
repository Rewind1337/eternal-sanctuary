export const roadmapSections = [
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
        "label": "Reusable centered Modal component",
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
        "label": "Reusable building entry modal shell",
        "done": true
      },
      {
        "id": "panorama-art",
        "label": "Replace CSS scenery with one panorama image",
        "done": false
      },
      {
        "id": "building-art",
        "label": "Replace orb placeholders with building sprites",
        "done": false
      },
      {
        "id": "camera-polish",
        "label": "Final camera zones, easing and small-screen tuning",
        "done": false
      },
      {
        "id": "harbour-lighthouse-split",
        "label": "Separate Harbour and Lighthouse coastal buildings",
        "done": true
      },
      {
        "id": "building-workspaces",
        "label": "Tabbed first-pass content workspace for all ten buildings",
        "done": true
      },
      {
        "id": "building-workforce",
        "label": "One persistent Level 1 workspace per building, with exclusive hero assignments and upgrade-ready workspace records",
        "done": true
      },
      {
        "id": "sanctuary-overview-widget",
        "label": "Sanctuary HUD widget beside Quests with tabbed building, worker and production-focus overview",
        "done": true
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
        "label": "CSS avatar choices and change-avatar UI",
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
        "label": "Events shortcut button",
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
        "done": false
      },
      {
        "id": "quests-rewards",
        "label": "Real rewards, claiming and Account Level scaling",
        "done": false
      },
      {
        "id": "achievements",
        "label": "Achievement milestones and permanent rewards",
        "done": false
      },
      {
        "id": "quest-progress-preview",
        "label": "Local quest progress controls and example reward claim feedback",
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
        "label": "Searchable sample inventory with sorting, item details and XP-use preview",
        "done": true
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
        "label": "Hero Overview tab and combat statistics",
        "done": true
      },
      {
        "id": "hero-skills",
        "label": "Skills tab and styled skill descriptions",
        "done": true
      },
      {
        "id": "hero-training",
        "label": "Training tab and shared enhancement track",
        "done": true
      },
      {
        "id": "hero-equipment",
        "label": "Equipment tab and equipment slots",
        "done": true
      },
      {
        "id": "hero-progression",
        "label": "Levelling, breakthroughs and rank promotion UI",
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
        "label": "Showcase hero selection",
        "done": true
      },
      {
        "id": "hero-roster-data",
        "label": "All 25 documented heroes represented in data-driven demo roster",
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
        "label": "45 / 35 / 19 / 1 rarity rates and fixed 25-pull A / A / S introduction guarantees",
        "done": true
      },
      {
        "id": "summon-controls",
        "label": "Single and multi-summon controls",
        "done": true
      },
      {
        "id": "summon-results",
        "label": "Summon result presentation",
        "done": true
      },
      {
        "id": "summon-duplicates",
        "label": "First-copy hero and duplicate-shard results",
        "done": true
      },
      {
        "id": "summon-history",
        "label": "Summon history and resource-cost displays",
        "done": true
      },
      {
        "id": "summon-pool-preview",
        "label": "All 25 documented heroes browsable in the summon pool preview",
        "done": true
      },
      {
        "id": "summon-acquisition-persistence",
        "label": "Add first-copy summons to the saved Hero Hall collection",
        "done": true
      },
      {
        "id": "summon-progress-persistence",
        "label": "Persist the 25-pull Introduction Banner progress and its fixed A-rank / S-rank guarantees",
        "done": true
      },
      {
        "id": "summon-history-persistence",
        "label": "Persist per-hero duplicate totals and the latest 50 summon results",
        "done": true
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
        "label": "Equipment inventory and item detail panel",
        "done": true
      },
      {
        "id": "equipment-slots",
        "label": "Four equipment slots and comparison view",
        "done": true
      },
      {
        "id": "equipment-crafting",
        "label": "Crafting interface",
        "done": true
      },
      {
        "id": "equipment-enhance",
        "label": "Equipment enhancement and refinement",
        "done": true
      },
      {
        "id": "equipment-salvage",
        "label": "Equipment dismantling and material rewards",
        "done": true
      },
      {
        "id": "equipment-refinement",
        "label": "Equipment refinement placeholder with unresolved rules clearly deferred",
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
        "label": "Growth timers and harvest interaction",
        "done": true
      },
      {
        "id": "garden-stock",
        "label": "Harvest stock and inventory display",
        "done": true
      },
      {
        "id": "garden-market",
        "label": "Hourly market prices and sell-quantity controls",
        "done": true
      },
      {
        "id": "garden-plant-data",
        "label": "Data-driven sample crop catalogue with reward types and illustrative values",
        "done": true
      }
    ]
  },
  {
    "id": "harbour",
    "title": "Harbour",
    "description": "The main adventure hub: Campaign, expeditions, missions and events.",
    "items": [
      {
        "id": "expedition-board",
        "label": "Expedition board, details and reward previews",
        "done": true
      },
      {
        "id": "expedition-assign",
        "label": "Owned-hero expedition assignment and local progress timers",
        "done": true
      },
      {
        "id": "campaign-map",
        "label": "Campaign chapter map",
        "done": true
      },
      {
        "id": "campaign-stage",
        "label": "Stage selection and enemy formation preview",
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
        "id": "harbour-missions",
        "label": "Harbour missions / operations interface",
        "done": true
      },
      {
        "id": "harbour-events",
        "label": "Event preview interface with selectable events and progress",
        "done": true
      },
      {
        "id": "campaign-stage-progression",
        "label": "Chapter 1 stage unlocks and local clear-preview progression",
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
        "label": "Hero, enemy, item, equipment and companion entries",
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
        "label": "Passive production output selector",
        "done": true
      },
      {
        "id": "alchemy-rate",
        "label": "Production rate and accumulated output display",
        "done": true
      },
      {
        "id": "alchemy-output-data",
        "label": "Data-driven passive-output options and transmutation recipe placeholders",
        "done": true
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
        "label": "Companion collection and cards",
        "done": true
      },
      {
        "id": "companion-hatch",
        "label": "Discovery and hatching interface",
        "done": true
      },
      {
        "id": "companion-detail",
        "label": "Companion detail and attributes",
        "done": true
      },
      {
        "id": "companion-growth",
        "label": "Companion levelling and ability management",
        "done": true
      },
      {
        "id": "companion-demo-data",
        "label": "Data-driven sample companion collection with Aspect identities and ability placeholders",
        "done": true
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
        "label": "Conversion preview and confirmation",
        "done": true
      },
      {
        "id": "sigil-balance",
        "label": "Remembrance Sigil balance",
        "done": true
      },
      {
        "id": "shard-shop",
        "label": "Selected-hero shard shop",
        "done": true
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
        "label": "Battle speed controls",
        "done": true
      },
      {
        "id": "battle-results",
        "label": "Battle result screen and reward summary",
        "done": true
      },
      {
        "id": "battle-stats",
        "label": "Combat statistics and damage / healing breakdown",
        "done": true
      },
      {
        "id": "battle-engine-core",
        "label": "Pure continuous-action resolver, structured definitions for all 25 heroes and 21 status reactions with regression coverage",
        "done": true
      },
      {
        "id": "battle-engine",
        "label": "Connect the tested combat core to campaign enemy data, wave progression, BattlePreview and persistent battle results",
        "done": false
      },
      {
        "id": "combat-balance-simulator",
        "label": "Repeatable damage comparison across real skill patterns, enemy formations and party sizes",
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
        "label": "First-launch guided tutorial",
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
    "id": "playground-tools",
    "title": "Playground testing tools",
    "description": "Temporary controls that make it easier to inspect and exercise every prototype screen.",
    "items": [
      {
        "id": "quick-building-access",
        "label": "Quick-open directory for all building workspaces",
        "done": false
      },
      {
        "id": "resource-controls",
        "label": "Adjust demo resources, account level and profile statistics",
        "done": false
      },
      {
        "id": "idle-time-controls",
        "label": "Advance or reset the campaign idle-reward timer for testing",
        "done": false
      },
      {
        "id": "save-scenarios",
        "label": "Reset or load named local playground save scenarios",
        "done": false
      }
    ]
  }
]
