import test from 'node:test'
import assert from 'node:assert/strict'
import {createInitialGameState} from '../src/game/state/initialGameState.js'
import {parseGameSave,serializeGameSave} from '../src/game/state/saveService.js'
import reduce from '../src/game/state/gameReducer.js'
import {equipmentById} from '../src/game/data/equipmentRoster.js'
import {equipmentDropRules,grantEquipmentRewards,bulkSalvagePreview,levelCap,salvageReward} from '../src/game/data/equipment.js'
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
test('Forge level and campaign progress both limit crafting without reducing owned levels',()=>{
 let s=createInitialGameState();s={...s,campaign:{...s.campaign,clearedStages:[1,2,3,4,5,6,7,8,9,10]},resources:{...s.resources,aether:100000,equipmentAlloy:1000}}
 assert.equal(levelCap(s),5)
 assert.equal(reduce(s,{type:'equipment/craft',payload:{definitionId:'militia-greatsword',itemLevel:6}}),s)
 s=reduce(s,{type:'sanctuary/upgrade-forge'})
 assert.equal(levelCap(s),10)
 const created=reduce(s,{type:'equipment/craft',payload:{definitionId:'militia-greatsword',itemLevel:10}})
 assert.equal(created.equipment.instances.at(-1).itemLevel,10)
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
