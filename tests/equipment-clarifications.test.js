import test from 'node:test'
import assert from 'node:assert/strict'
import {createInitialGameState} from '../src/game/state/initialGameState.js'
import {parseGameSave,serializeGameSave} from '../src/game/state/saveService.js'
import reduce from '../src/game/state/gameReducer.js'
import {equipmentById} from '../src/game/data/equipmentRoster.js'
import {equipmentDropRules,grantEquipmentRewards,bulkSalvagePreview,levelCap,salvageReward,itemLevelUpgradeCost,equipmentStats,normalizeEquipment,maxEquipmentItemLevel} from '../src/game/data/equipment.js'
import {bossChallengeStatus,grantBossVictory,makeBossStage,dailyBossFarmLimit,bossMaterialTier} from '../src/game/data/bossChallenges.js'
import {createEncounterWaves} from '../src/game/combat/battleSession.js'

test('campaign equipment probability follows approved 20% roll with 90/10 family split, always base rarity',()=>{
 assert.deepEqual(equipmentDropRules.campaign,{chance:.2,namedChance:.1})
 const s=createInitialGameState(),count=s.equipment.instances.length
 let starter=0,named=0
 for(let seed=0;seed<10000;seed++){
  const result=grantEquipmentRewards(s,3,seed),item=result.equipment.instances[count]
  if(item){const d=equipmentById[item.definitionId];assert.equal(item.rarity,d.baseRarity);if(d.family==='starter')starter++;else named++}
 }
 assert.ok(starter>=1600&&starter<=2000,{starter,named})
 assert.ok(named>=140&&named<=270,{starter,named})
})
test('Forge levels increase equipment leveling cap by ten, independent of campaign progress, up to 100',()=>{
 let s=createInitialGameState();s={...s,campaign:{...s.campaign,clearedStages:[]},account:{...s.account,level:5},resources:{...s.resources,aether:1000000,equipmentAlloy:1000,buildingSupplies:100}}
 assert.equal(levelCap(s),10)
 assert.equal(reduce(s,{type:'equipment/craft',payload:{definitionId:'militia-greatsword',itemLevel:11}}).equipment.instances.at(-1).itemLevel,1)
 const created=reduce(s,{type:'equipment/craft',payload:{definitionId:'militia-greatsword',itemLevel:10}})
 assert.equal(created.equipment.instances.at(-1).itemLevel,1)
 const upgrade={type:'sanctuary/upgrade-forge'}
 const underleveled={...created,account:{...created.account,level:1}}
 const missingSupplies={...created,resources:{...created.resources,buildingSupplies:0}}
 assert.equal(reduce(underleveled,upgrade),underleveled)
 assert.equal(reduce(missingSupplies,upgrade),missingSupplies)
 s=reduce(created,upgrade)
 assert.equal(s.resources.buildingSupplies,created.resources.buildingSupplies-10)
 assert.equal(levelCap(s),20)
 for(let level=1;level<=10;level++){
  const atLevel={...s,sanctuary:{...s.sanctuary,buildings:s.sanctuary.buildings.map(b=>b.buildingId==='forge'?{...b,level}:b)}}
  assert.equal(levelCap(atLevel),level*10)
  assert.equal(reduce(atLevel,{type:'equipment/craft',payload:{definitionId:'militia-greatsword',itemLevel:level*10+1}}).equipment.instances.at(-1).itemLevel,1)
 }
 assert.equal(maxEquipmentItemLevel,100)
 assert.equal(s.equipment.instances.at(-1).itemLevel,1)
})
test('campaign drops use chapter not stage or Forge level; Boss drops retain encounter level',()=>{
 const s=createInitialGameState(),count=s.equipment.instances.length
 for(const chapter of [1,2,7,10]){
  const state={...s,campaign:{...s.campaign,selectedChapter:chapter}}
  let drops=0
  for(let seed=0;seed<100;seed++)for(const stage of [1,5,10]){
   const item=grantEquipmentRewards(state,stage,seed).equipment.instances[count]
   if(item){assert.equal(item.itemLevel,chapter);drops++}
  }
  assert.ok(drops>0)
 }
 // Explicit chapter is authoritative for the result preview and encounter.
 const seed=Array.from({length:100},(_,i)=>i).find(i=>grantEquipmentRewards(s,10,i).equipment.instances.length>count)
 assert.equal(grantEquipmentRewards(s,10,seed,'campaign',10,3).equipment.instances[count].itemLevel,3)
 let bossDrops=0
 for(let seed=0;seed<100;seed++){
  const item=grantEquipmentRewards(s,91,seed,'boss',10).equipment.instances[count]
  if(item){assert.equal(item.itemLevel,91);bossDrops++}
 }
 assert.ok(bossDrops>0)
})
test('item leveling spends marginal crafting cost, preserves upgrades and rolls, and rejects invalid caps or insufficient materials',()=>{
 let s=createInitialGameState();s={...s,resources:{...s.resources,aether:100000,equipmentAlloy:1000,temperingDust:1000}}
 const id=s.equipment.instances.find(i=>i.definitionId==='ironwake').id
 s=reduce(s,{type:'equipment/enhance',payload:{id,seed:1}})
 const item=s.equipment.instances.find(i=>i.id===id)
 const cost=itemLevelUpgradeCost(s,item,10)
 assert.deepEqual(cost,{aether:5400,equipmentAlloy:54})
 for(const itemLevel of [0,item.itemLevel,11,2.5,NaN])assert.equal(reduce(s,{type:'equipment/level-up',payload:{id,itemLevel}}),s)
 const poor={...s,resources:{...s.resources,equipmentAlloy:0}}
 assert.equal(reduce(poor,{type:'equipment/level-up',payload:{id,itemLevel:10}}),poor)
 const next=reduce(s,{type:'equipment/level-up',payload:{id,itemLevel:10}})
 const upgraded=next.equipment.instances.find(i=>i.id===id)
 assert.deepEqual(upgraded,{...item,itemLevel:10,materialSpent:item.materialSpent+cost.equipmentAlloy})
 assert.equal(salvageReward(upgraded).equipmentAlloy,salvageReward({...upgraded,materialSpent:0}).equipmentAlloy+Math.floor(upgraded.materialSpent/2))
 assert.ok(equipmentStats(upgraded).power>equipmentStats(item).power)
 for(const [key,value] of Object.entries(cost))assert.equal(next.resources[key],s.resources[key]-value)
 assert.deepEqual(parseGameSave(serializeGameSave(next)).equipment,next.equipment)
 // Existing gear from the old 180-level cap must never be destroyed or downgraded.
 const legacy={...s.equipment,instances:s.equipment.instances.map(i=>i.id===id?{...i,itemLevel:180}:i)}
 assert.equal(normalizeEquipment(legacy,s.heroes.ownedHeroIds).instances.find(i=>i.id===id).itemLevel,180)
 assert.equal(reduce(s,{type:'playground/grant-equipment',payload:{definitionId:'ironwake',itemLevel:101}}),s)
})
test('bulk salvage is atomic and excludes locked, equipped, unknown or duplicate IDs',()=>{
 let s=createInitialGameState(),[a,b,c]=s.equipment.instances
 const items=s.equipment.instances.map(i=>i.id===c.id?{...i,locked:true}:i)
 s={...s,equipment:{...s.equipment,instances:items}}
 const run=ids=>reduce(s,{type:'equipment/salvage-bulk',payload:{ids}})
 for(const ids of [[a.id,c.id],[a.id,'unknown'],[a.id,a.id],[]])assert.equal(run(ids),s)
 const preview=bulkSalvagePreview(s,[a.id,b.id]),result=run([a.id,b.id])
 assert.deepEqual(preview.rewards,Object.fromEntries([...new Set([...Object.keys(salvageReward(a)),...Object.keys(salvageReward(b))])].map(k=>[k,(salvageReward(a)[k]??0)+(salvageReward(b)[k]??0)])))
 for(const [k,n] of Object.entries(preview.rewards))assert.equal(result.resources[k],s.resources[k]+n)
 assert.equal(result.equipment.instances.length,s.equipment.instances.length-2);assert.ok(result.equipment.instances.find(i=>i.id===c.id))
})
test('rotating Boss tiers, first clears independently triple reward, shared daily cap and UTC reset persist',()=>{
 const monday=Date.UTC(2026,11,21),nextDay=monday+86400000
 let s=createInitialGameState(monday)
 assert.equal(bossChallengeStatus(s,'Tidal',1,monday).available,false)
 assert.equal(bossChallengeStatus(s,'Verdant',2,monday).available,false)
 const claim=(difficulty,now=monday,aspect='Verdant')=>grantBossVictory(s,{aspect,difficulty,now,seed:123})
 const before=s.resources.aether
 s=claim(1);assert.equal(s.resources.aether-before,3000)
 assert.equal(s.bossChallenges.highestCleared.Verdant,1);assert.equal(s.bossChallenges.dailyFarms,0)
 for(let i=0;i<dailyBossFarmLimit;i++)s=claim(1)
 assert.equal(claim(1),s)
 s=claim(2);assert.equal(s.bossChallenges.highestCleared.Verdant,2)
 assert.equal(s.bossChallenges.dailyFarms,dailyBossFarmLimit)
 assert.deepEqual(parseGameSave(serializeGameSave(s)).bossChallenges,s.bossChallenges)
 assert.equal(bossChallengeStatus(s,'Tidal',1,nextDay).remaining,dailyBossFarmLimit)
 assert.equal(bossMaterialTier(10),5)
 const stage=makeBossStage('Verdant',2),waves=createEncounterWaves(stage)
 assert.equal(waves.length,1);assert.equal(waves[0].length,1);assert.equal(waves[0][0].hero.classification,'Boss')
 assert.ok(waves[0][0].stats.health>waves[0][0].hero.health)
})
