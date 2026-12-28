import test from 'node:test'
import assert from 'node:assert/strict'
import {createInitialGameState} from '../src/game/state/initialGameState.js'
import {parseGameSave,serializeGameSave} from '../src/game/state/saveService.js'
import reduce from '../src/game/state/gameReducer.js'
import {expeditionDefinition,expeditionPackage,normalizeExpeditionPackage,expeditionGearPreview,grantExpeditionGear} from '../src/game/data/expeditionRewards.js'
import {demoHarbourActivities} from '../src/playground/data/demoHarbourActivities.js'
test('nine rank-duration combinations have twelve unique packages each',()=>{
 const rows=demoHarbourActivities.expeditions
 assert.equal(rows.length,108)
 assert.equal(new Set(rows.map(d=>d.id)).size,108)
 for(const [rank,minutes] of [['C',15],['C',30],['C',60],['B',60],['B',90],['B',120],['A',120],['A',240],['S',480]])assert.equal(rows.filter(d=>d.rank===rank&&d.durationSeconds===minutes*60).length,12)
 assert.equal(expeditionDefinition('B-120-aether').rewards[0].quantity,2*expeditionDefinition('60-aether').rewards[0].quantity)
})
test('bonus packages are fixed and malformed bonuses are rejected',()=>{
 const s=createInitialGameState(),d=expeditionDefinition('480-aether')
 const pkg=expeditionPackage(s,d,5,()=>0)
 assert.equal(pkg.bonus[0].quantity,9000)
 assert.deepEqual(normalizeExpeditionPackage(d,pkg),pkg)
 assert.deepEqual(normalizeExpeditionPackage(d,{bonus:[{id:'aether',quantity:999999}]}).bonus,[])
})
test('dispatch spends one energy, survives reload and pays only once',()=>{
 const now=Date.now(),s=createInitialGameState(now)
 const hero=s.heroes.ownedHeroIds.find(id=>!s.sanctuary.buildings.some(b=>b.workspaces.some(w=>w.assignedHeroId===id)))
 assert.ok(hero)
 const dispatched=reduce(s,{type:'expedition/dispatch',payload:{expeditionId:'15-aether',heroIds:[hero],now}})
 assert.equal(dispatched.resources.expeditionEnergy,s.resources.expeditionEnergy-1)
 const restored=parseGameSave(serializeGameSave(dispatched)),entry=restored.expeditions[0]
 assert.deepEqual(entry.rewardPackage,dispatched.expeditions[0].rewardPackage)
 const claim={type:'expedition/claim-preview',payload:{id:entry.id,now:entry.readyAt}}
 const paid=reduce(restored,claim)
 assert.equal(paid.resources.aether-restored.resources.aether,300+(entry.rewardPackage.bonus[0]?.quantity??0))
 assert.equal(paid.equipment.instances.length,restored.equipment.instances.length+1)
 assert.equal(paid.equipment.instances.at(-1).rarity,'Common')
 assert.equal(paid.expeditions.length,0)
 assert.equal(reduce(paid,claim).resources.aether,paid.resources.aether)
})

test('all expedition ranks grant deterministic equipment matching the reveal',()=>{
 const s=createInitialGameState()
 for(const [minutes,rank,rarity] of [[15,'C','Common'],[60,'B','Common'],[120,'A','Uncommon'],[480,'S','Uncommon']]){
  const d=expeditionDefinition(minutes+'-aether'),id=d.id+':123:hero'
  assert.equal(d.rank,rank)
  const preview=expeditionGearPreview(d,id),paid=grantExpeditionGear(s,d,id)
  assert.equal(preview.rarity,rarity)
  assert.equal(paid.equipment.instances.at(-1).definitionId,preview.definitionId)
  assert.equal(paid.equipment.instances.at(-1).rarity,rarity)
  assert.deepEqual(grantExpeditionGear(s,d,id),paid)
 }
})

test('offers are persistent, indexed, consume on dispatch, and replace only on collection',()=>{
 const now=Date.now(),base=createInitialGameState(now)
 const s={...base,expeditionOffers:['15-aether','15-aether','30-equipment-alloy']}
 const dispatch={type:'expedition/dispatch',payload:{expeditionId:'15-aether',offerIndex:1,heroIds:['tessa'],now}}
 assert.equal(reduce(s,{...dispatch,payload:{...dispatch.payload,offerIndex:2}}),s)
 assert.equal(reduce(s,{...dispatch,payload:{...dispatch.payload,expeditionId:'480-aether'}}),s)
 const active=reduce(s,dispatch)
 assert.deepEqual(active.expeditionOffers,['15-aether','30-equipment-alloy'])
 assert.equal(active.expeditions.length,1)
 const restored=parseGameSave(serializeGameSave(active))
 assert.deepEqual(restored.expeditionOffers,active.expeditionOffers)
 const entry=restored.expeditions[0]
 assert.equal(reduce(restored,{type:'expedition/claim-preview',payload:{id:entry.id,now:entry.readyAt-1}}),restored)
 const claimed=reduce(restored,{type:'expedition/claim-preview',payload:{id:entry.id,now:entry.readyAt}})
 assert.equal(claimed.expeditionOffers.length,3)
 assert.deepEqual(claimed.expeditionOffers.slice(0,2),active.expeditionOffers)
 assert.equal(claimed.expeditions.length,0)
})
test('reroll costs 50 Starseals and leaves active missions intact',()=>{
 const now=Date.now(),s=createInitialGameState(now)
 assert.equal(reduce(s,{type:'expedition/reroll'}),s)
 const active=reduce({...s,resources:{...s.resources,starseal:50}},{type:'expedition/dispatch',payload:{expeditionId:'15-aether',offerIndex:0,heroIds:['tessa'],now}})
 const rerolled=reduce(active,{type:'expedition/reroll'},{rng:()=>.995})
 assert.equal(rerolled.resources.starseal,0)
 assert.deepEqual(rerolled.expeditions,active.expeditions)
 assert.equal(rerolled.expeditionOffers.length,2)
 assert.ok(rerolled.expeditionOffers.every(id=>expeditionDefinition(id).rank==='S'))
})

test('Harbour upgrade adds exactly one offer without replacing existing offers',()=>{
 const s=createInitialGameState(Date.now())
 const funded={...s,account:{...s.account,level:10},resources:{...s.resources,aether:100000,buildingSupplies:100}}
 const upgraded=reduce(funded,{type:'sanctuary/upgrade-building',payload:'harbour'},{rng:()=>.1})
 assert.equal(upgraded.sanctuary.buildings.find(b=>b.buildingId==='harbour').level,2)
 assert.equal(upgraded.expeditionOffers.length,4)
 assert.deepEqual(upgraded.expeditionOffers.slice(0,3),s.expeditionOffers)
})
test('offer rank boundaries and duplicate generation use approved distribution',async()=>{
 const {rollExpeditionOffer,normalizeExpeditionOffers}=await import('../src/game/data/expeditionOffers.js')
 for(const [roll,rank] of [[0,'C'],[.599,'C'],[.6,'B'],[.899,'B'],[.9,'A'],[.989,'A'],[.99,'S']]){
  assert.equal(expeditionDefinition(rollExpeditionOffer(()=>roll)).rank,rank)
 }
 const s={...createInitialGameState(),expeditionOffers:[]}
 const offers=normalizeExpeditionOffers(s,()=>0)
 assert.equal(offers.length,3)
 assert.equal(new Set(offers).size,1)
})
