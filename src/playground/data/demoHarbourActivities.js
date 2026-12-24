export const demoHarbourActivities = {
  "expeditions": [
    ...[[15,1,2,300,200,2,3,2],[30,1,3,650,500,5,7,5],[60,2,3,1500,1200,12,16,12],[120,2,4,3500,2500,28,36,25],[240,3,5,8000,6000,65,80,55],[480,3,5,18000,15000,150,180,120]].flatMap(([minutes,minHeroes,maxHeroes,aether,xp,supplies,materials,aspect])=>
      [['aether','Aether',aether],['experience-wisp','Experience Wisps',xp/100],['building-supplies','Building Supplies',supplies],['equipment-alloy','Equipment Alloy',materials],['enchanted-fibre','Enchanted Fibre',materials],['summon-token','Summoning Scrolls',Math.max(1,Math.floor(minutes/120))],['starseal','Starseals',Math.max(1,Math.floor(minutes/15)*5)],...['verdant','tidal','machine','hollow','radiant'].map(a=>['faint-'+a+'-shard',a+' shards',aspect])].map(([resource,name,quantity])=>({
        id:minutes+'-'+resource,name:name+' expedition',durationSeconds:minutes*60,rank:minutes<=30?'C':minutes<=60?'B':minutes<=240?'A':'S',minHeroes,maxHeroes,rewards:[{id:resource,quantity},...([{id:'aether',quantity:Math.floor(aether/4)},{id:'experience-wisp',quantity:Math.max(1,Math.floor(xp/400))},{id:'equipment-alloy',quantity:Math.max(1,Math.floor(materials/4))},{id:'enchanted-fibre',quantity:Math.max(1,Math.floor(materials/4))},{id:'summon-token',quantity:1},{id:'starseal',quantity:Math.max(1,Math.floor(minutes/30))}].filter(r=>r.id!==resource))],rewardPreview:quantity+' '+name,description:minutes+' minutes · 1 Energy'
      }))),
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
      "waves": 1,
      "enemiesPerWave": 1,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 2,
      "waves": 1,
      "enemiesPerWave": 1,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 3,
      "waves": 1,
      "enemiesPerWave": 1,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 4,
      "waves": 1,
      "enemiesPerWave": 2,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 5,
      "waves": 1,
      "enemiesPerWave": 2,
      "boss": true,
      "formationKnown": true
    },
    {
      "stage": 6,
      "waves": 1,
      "enemiesPerWave": 2,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 7,
      "waves": 1,
      "enemiesPerWave": 2,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 8,
      "waves": 1,
      "enemiesPerWave": 3,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 9,
      "waves": 1,
      "enemiesPerWave": 3,
      "boss": false,
      "formationKnown": true
    },
    {
      "stage": 10,
      "waves": 1,
      "enemiesPerWave": 3,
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

export const campaignChapters=Array.from({length:10},(_,i)=>({number:i+1,aspect:['Verdant','Machine','Tidal','Hollow','Radiant'][i%5],name:i===0?'The Sanctuary Outskirts':['Verdant','Machine','Tidal','Hollow','Radiant'][i%5]+' Region',stages:Array.from({length:i<5?10:15},(_,j)=>({stage:j+1,waves:Math.min(i+1,3),enemiesPerWave:i===0?demoHarbourActivities.campaignStages[j].enemiesPerWave:i===1?(j<7?3:4):i===2?(j<3?3:4):i===3?(j<7?4:5):i===4?(j<3?4:5):5,boss:(j+1)%5===0,formationKnown:true}))}))
export const chapterClears=(campaign,n)=>n===1?campaign.clearedStages:campaign.clearedByChapter?.[n]??[]
export const chapterAvailable=(campaign,n)=>!!campaignChapters[n-1]&&(n===1||campaignChapters.slice(0,n-1).every(c=>chapterClears(campaign,c.number).length===c.stages.length))
export const chapterStageLimit=(campaign,n)=>n===1?campaign.maxUnlockedStage:Math.min(campaignChapters[n-1].stages.length,Math.max(0,...chapterClears(campaign,n))+1)

// Additional rank-duration combinations retain legacy definition IDs for active saves.
for(const [rank,minutes,sourceMinutes,factor] of [['C',60,30,2],['B',90,60,1.5],['B',120,60,2]]){
 const variants=demoHarbourActivities.expeditions.filter(d=>d.durationSeconds===sourceMinutes*60&&d.rank===rank).map(d=>({...d,id:rank+'-'+minutes+'-'+d.rewards[0].id,rank,durationSeconds:minutes*60,rewards:d.rewards.map(r=>({...r,quantity:Math.floor(r.quantity*factor)})),rewardPreview:Math.floor(d.rewards[0].quantity*factor)+' '+d.name.replace(' expedition',''),description:minutes+' minutes · 1 Energy'}))
 demoHarbourActivities.expeditions.push(...variants)
}
