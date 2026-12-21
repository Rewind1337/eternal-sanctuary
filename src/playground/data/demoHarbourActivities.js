export const demoHarbourActivities = {
  "expeditions": [
    {
      "id": "old-road-survey",
      "name": "Old Road Survey",
      "durationSeconds": 45,
      "rewards": [{"id":"aether"},{"id":"faint-verdant-shard"}],
      "rewardPreview": "Aether and Verdant materials",
      "description": "Map a quiet trail beyond the old sanctuary wall."
    },
    {
      "id": "ruined-observatory",
      "name": "Ruined Observatory",
      "durationSeconds": 90,
      "rewards": [{"id":"experience-wisp"}],
      "rewardPreview": "Experience items and Archive fragments",
      "description": "Recover notes and instruments from a collapsed observatory."
    },
    {
      "id": "tidal-caves",
      "name": "Tidal Caves",
      "durationSeconds": 60,
      "rewards": [{"id":"faint-tidal-shard"}],
      "rewardPreview": "Tidal materials",
      "description": "Explore the caves while the tide is low."
    }
  ],
  "operations": [
    {
      "id": "supply-cache",
      "name": "Recover a lost supply cache",
      "durationSeconds": 50,
      "rewardPreview": "Aether and equipment materials",
      "description": "Locate a missing shipment along the old road."
    },
    {
      "id": "mistbound-shore",
      "name": "Investigate the mistbound shore",
      "durationSeconds": 75,
      "rewards": [{"id":"faint-tidal-shard"}],
      "rewardPreview": "Tidal materials",
      "description": "Follow strange lights along the coastline."
    },
    {
      "id": "forgotten-waystone",
      "name": "Survey the forgotten waystone",
      "durationSeconds": 60,
      "rewardPreview": "Experience items",
      "description": "Record the markings of an abandoned waystone."
    }
  ],
  "chapter": { "number": 1, "aspect": "Verdant", "name": "The Sanctuary Outskirts" },
  "campaignStages": [
    {
      "stage": 1,
      "waves": 3,
      "enemiesPerWave": 1,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 2,
      "waves": 3,
      "enemiesPerWave": 2,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 3,
      "waves": 3,
      "enemiesPerWave": 2,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 4,
      "waves": 3,
      "enemiesPerWave": 3,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 5,
      "waves": 3,
      "enemiesPerWave": 3,
      "boss": true,
      "formationKnown": true
    },
    {
      "stage": 6,
      "waves": 3,
      "enemiesPerWave": 3,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 7,
      "waves": 3,
      "enemiesPerWave": 3,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 8,
      "waves": 3,
      "enemiesPerWave": 3,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 9,
      "waves": null,
      "enemiesPerWave": null,
      "boss": false,
      "formationKnown": false
    },
    {
      "stage": 10,
      "waves": null,
      "enemiesPerWave": null,
      "boss": true,
      "formationKnown": false
    }
  ],
  "towers": [
    {
      "aspect": "Verdant",
      "day": "Monday"
    },
    {
      "aspect": "Tidal",
      "day": "Tuesday"
    },
    {
      "aspect": "Machine",
      "day": "Wednesday"
    },
    {
      "aspect": "Hollow",
      "day": "Thursday"
    },
    {
      "aspect": "Radiant",
      "day": "Friday"
    }
  ],
  "events": [
    {
      "id": "seasonal-gathering",
      "name": "Seasonal Gathering",
      "description": "A small celebration in the sanctuary gardens.",
      "milestones": 10,
      "progress": 3,
      "rewardPreview": "Aether and Experience items"
    },
    {
      "id": "lost-relics",
      "name": "Lost Relics",
      "description": "Help recover keepsakes from the forgotten paths.",
      "milestones": 8,
      "progress": 2,
      "rewardPreview": "Relic materials"
    },
    {
      "id": "beacon-festival",
      "name": "Beacon Festival",
      "description": "A coastal festival celebrating the old lighthouse.",
      "milestones": 12,
      "progress": 5,
      "rewardPreview": "Event tokens and materials"
    }
  ]
}
