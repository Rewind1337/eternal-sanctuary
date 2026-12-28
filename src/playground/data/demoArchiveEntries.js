export const demoArchiveEntries = {
  "enemies": [
    {
      "id": "unknown-enemy-01",
      "name": "Undiscovered enemy #01",
      "description": "An unknown presence beyond the sanctuary. Its appearance, Aspect and combat behaviour have not yet been recorded.",
      "discovered": false,
      "metadata": "Enemy · Unknown"
    },
    {
      "id": "unknown-enemy-02",
      "name": "Undiscovered enemy #02",
      "description": "An unknown presence beyond the sanctuary. Its appearance, Aspect and combat behaviour have not yet been recorded.",
      "discovered": false,
      "metadata": "Enemy · Unknown"
    },
    {
      "id": "unknown-enemy-03",
      "name": "Undiscovered enemy #03",
      "description": "An unknown presence beyond the sanctuary. Its appearance, Aspect and combat behaviour have not yet been recorded.",
      "discovered": false,
      "metadata": "Enemy · Unknown"
    }
  ],
  "companions": [
    {
      "id": "unknown-companion-01",
      "name": "Undiscovered companion #01",
      "description": "A companion silhouette waiting to be discovered. Its abilities and attributes have not yet been defined.",
      "discovered": false,
      "metadata": "Companion · Unknown"
    },
    {
      "id": "unknown-companion-02",
      "name": "Undiscovered companion #02",
      "description": "A companion silhouette waiting to be discovered. Its abilities and attributes have not yet been defined.",
      "discovered": false,
      "metadata": "Companion · Unknown"
    },
    {
      "id": "unknown-companion-03",
      "name": "Undiscovered companion #03",
      "description": "A companion silhouette waiting to be discovered. Its abilities and attributes have not yet been defined.",
      "discovered": false,
      "metadata": "Companion · Unknown"
    }
  ],
  "aspects": [
    {
      "id": "aspect-verdant",
      "name": "Verdant",
      "description": "Growth, nature, vitality, roots, thorns and ancient living things.",
      "discovered": true,
      "metadata": "Aspect · Verdant"
    },
    {
      "id": "aspect-tidal",
      "name": "Tidal",
      "description": "Water, flow, adaptation, tides, currents and the mysteries beneath the surface.",
      "discovered": true,
      "metadata": "Aspect · Tidal"
    },
    {
      "id": "aspect-machine",
      "name": "Machine",
      "description": "Craft, machinery, precision, industry, invention and constructed guardians.",
      "discovered": true,
      "metadata": "Aspect · Machine"
    },
    {
      "id": "aspect-hollow",
      "name": "Hollow",
      "description": "The void, absence, silence, forgotten things, hidden names and the edges of reality.",
      "discovered": true,
      "metadata": "Aspect · Hollow"
    },
    {
      "id": "aspect-radiant",
      "name": "Radiant",
      "description": "Light, spirit, restoration, warmth, revelation and protective purpose.",
      "discovered": true,
      "metadata": "Aspect · Radiant"
    }
  ],
  "statuses": [
    {
      "id": "status-rooted",
      "name": "Rooted",
      "description": "Reduces Speed by 10% for 1 Turn.",
      "discovered": true,
      "metadata": "Verdant status"
    },
    {
      "id": "status-soaked",
      "name": "Soaked",
      "description": "Reduces Defence by 10% for 1 Turn.",
      "discovered": true,
      "metadata": "Tidal status"
    },
    {
      "id": "status-jammed",
      "name": "Jammed",
      "description": "Reduces Ultimate gauge gained by the target from all sources by 50% for 1 Turn. It does not remove gauge already held.",
      "discovered": true,
      "metadata": "Machine status"
    },
    {
      "id": "status-unravelled",
      "name": "Unravelled",
      "description": "Reduces Effect Resistance by 20 percentage points for 1 Turn.",
      "discovered": true,
      "metadata": "Hollow status"
    },
    {
      "id": "status-soulmarked",
      "name": "Soulmarked",
      "description": "Heroes dealing damage to the Soulmarked target restore Health equal to 10% of damage dealt for 1 Turn.",
      "discovered": true,
      "metadata": "Radiant status"
    },
    {
      "id": "status-bleed",
      "name": "Bleed",
      "description": "At the start of the affected unit's Turn, before it acts, deals ordinary damage equal to 3% of its Max Health. It bypasses shields but is mitigated by Defence and other applicable non-Aspect modifiers.",
      "discovered": true,
      "metadata": "Physical status · Guaranteed application"
    },
    {
      "id": "status-hemorrhage",
      "name": "Hemorrhage",
      "description": "Bleed + Bleed creates 1-Turn Hemorrhage. At the start of the target's next Turn it deals 10% of Max Health as True Damage directly to Health, ignoring Defence, shields and all other modifiers. Applying Bleed again while Hemorrhage is active immediately deals 10% of Max Health and refreshes the duration.",
      "discovered": true,
      "metadata": "Bleed reaction · True Damage"
    }
  ],
  "materials": [
    {
      "id": "material-aether",
      "name": "Aether",
      "description": "The main general-purpose currency used for a wide range of upgrades and purchases.",
      "discovered": true,
      "metadata": "Currency"
    },
    {
      "id": "material-experience-wisp",
      "name": "Experience Wisp",
      "description": "A small experience item with a relative value of 1.",
      "discovered": true,
      "metadata": "Hero experience item"
    },
    {
      "id": "material-experience-tome",
      "name": "Experience Tome",
      "description": "A medium experience item with a relative value of 25.",
      "discovered": true,
      "metadata": "Hero experience item"
    },
    {
      "id": "material-experience-codex",
      "name": "Experience Codex",
      "description": "A large experience item with a relative value of 625.",
      "discovered": true,
      "metadata": "Hero experience item"
    },
    {
      "id": "material-tempering-dust",
      "name": "Tempering Dust",
      "description": "A working-name material generated by the Forge and used for equipment improvements.",
      "discovered": true,
      "metadata": "Equipment material"
    },
    {
      "id": "material-expedition-energy",
      "name": "Expedition Energy",
      "description": "Energy used to launch expeditions from the Harbour.",
      "discovered": true,
      "metadata": "Activity energy"
    },
    {
      "id": "material-remembrance-sigil",
      "name": "Remembrance Sigil",
      "description": "A currency created by converting Hero Shards at the Shrine.",
      "discovered": true,
      "metadata": "Exchange currency"
    },
    {
      "id": "material-hero-shard",
      "name": "Hero Shard",
      "description": "Hero-specific fragments used for Rank Promotion and other hero investment.",
      "discovered": true,
      "metadata": "Hero progression material"
    },
    {
      "id": "material-companion-feed",
      "name": "Companion Feed",
      "description": "A resource used to level or improve companions.",
      "discovered": true,
      "metadata": "Companion material"
    }
  ]
}
