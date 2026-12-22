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
      "waves": 3,
      "enemiesPerWave": 4,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 10,
      "waves": 3,
      "enemiesPerWave": 4,
      "boss": true,
      "formationKnown": true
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

export const campaignChapters=Array.from({length:10},(_,i)=>({number:i+1,aspect:['Verdant','Machine','Tidal','Hollow','Radiant'][i%5],name:i===0?'The Sanctuary Outskirts':['Verdant','Machine','Tidal','Hollow','Radiant'][i%5]+' Region',stages:Array.from({length:i<5?10:15},(_,j)=>({stage:j+1,waves:3,enemiesPerWave:i===0?demoHarbourActivities.campaignStages[j].enemiesPerWave:i===1?(j<7?3:4):i===2?(j<3?3:4):i===3?(j<7?4:5):i===4?(j<3?4:5):5,boss:(j+1)%5===0,formationKnown:true}))}))
export const chapterClears=(campaign,n)=>n===1?campaign.clearedStages:campaign.clearedByChapter?.[n]??[]
export const chapterAvailable=(campaign,n)=>!!campaignChapters[n-1]&&(n===1||campaignChapters.slice(0,n-1).every(c=>chapterClears(campaign,c.number).length===c.stages.length))
export const chapterStageLimit=(campaign,n)=>n===1?campaign.maxUnlockedStage:Math.min(campaignChapters[n-1].stages.length,Math.max(0,...chapterClears(campaign,n))+1)
