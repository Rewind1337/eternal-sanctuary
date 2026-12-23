import { test } from 'node:test'
import assert from 'node:assert/strict'
import { townShopOffers, shopResourceChoices, shopPeriodKey, purchaseShopOffer, normalizeShopPurchases } from '../src/game/data/townShop.js'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'

const now = Date.parse('2026-12-27T23:59:59.999Z')
test('approved Trading Post catalogue retains exact quantities, prices, limits and gates', () => {
 const expected = [
 ['wisps',5,500,5,1],['alloy',5,400,3,1],['fibre',5,400,3,1],
 ['dust',10,600,3,1],['feed',10,500,3,3],['supplies',10,2500,3,1],
 ['tomes',2,3000,3,2],['scroll',1,100,5,1],['breakthrough',5,100,3,2],['manuals',3,75,3,3],['shards-c',10,100,5,1],
 ['shards-b',10,150,5,2],['shards-a',10,250,5,3],['shards-s',10,400,5,4]]
 assert.equal(townShopOffers.length,expected.length)
 for(const row of expected){
  const o=townShopOffers.find(o=>o.id===row[0])
  assert.ok(o)
  assert.deepEqual([o.id,o.quantity,o.price,o.limit,o.minBuildingLevel],row)
 }
})
test('shop periods reset precisely at UTC midnight, Monday and month boundary', () => {
 assert.equal(shopPeriodKey('daily',now),'2026-12-27')
 assert.equal(shopPeriodKey('daily',now+1),'2026-12-28')
 assert.equal(shopPeriodKey('weekly',now),'2026-12-21')
 assert.equal(shopPeriodKey('weekly',now+1),'2026-12-28')
 const end=Date.parse('2026-12-31T23:59:59.999Z')
 assert.equal(shopPeriodKey('monthly',end),'2026-12')
 assert.equal(shopPeriodKey('monthly',end+1),'2027-01')
 assert.equal(shopPeriodKey('daily',NaN),null)
})
test('purchases debit and grant atomically, enforce stock and level, and reset daily', () => {
 const initial=createInitialGameState(now)
 let state=initial
 assert.equal(purchaseShopOffer(state,{offerId:'feed'},now),state)
 for(let i=0;i<5;i++)state=purchaseShopOffer(state,{offerId:'wisps'},now)
 assert.equal(state.resources.aether,initial.resources.aether-2500)
 assert.equal(state.resources.experienceWisp,initial.resources.experienceWisp+25)
 assert.equal(purchaseShopOffer(state,{offerId:'wisps'},now),state)
 assert.notEqual(purchaseShopOffer(state,{offerId:'wisps'},now+1),state)
 const poor={...initial,resources:{...initial.resources,aether:499}}
 assert.equal(purchaseShopOffer(poor,{offerId:'wisps'},now),poor)
 assert.deepEqual(normalizeShopPurchases(state.shopPurchases),state.shopPurchases)
 assert.deepEqual(normalizeShopPurchases(undefined),{})
})
test('monthly shard stock is shared across owned heroes of original rank', () => {
 const heroes=demoHeroes.filter(h=>h.rank==='C').slice(0,2)
 assert.equal(heroes.length,2)
 const base=createInitialGameState(now)
 let state={...base,resources:{...base.resources,starseal:1000},heroes:{...base.heroes,ownedHeroIds:heroes.map(h=>h.id),ranks:{[heroes[0].id]:'S'}}}
 const buy=(s,h)=>purchaseShopOffer(s,{offerId:'shards-c',heroId:h.id},now)
 for(let i=0;i<5;i++)state=buy(state,heroes[i%2])
 assert.equal(state.resources.starseal,500)
 assert.equal(state.heroes.fragments[heroes[0].id],30)
 assert.equal(state.heroes.fragments[heroes[1].id],20)
 assert.equal(buy(state,heroes[1]),state)
})

import gameReducer from '../src/game/state/gameReducer.js'
import {buildingAccess} from '../src/game/data/buildingWorkspaces.js'
import {serializeGameSave,parseGameSave} from '../src/game/state/saveService.js'

test('fresh campaign unlocks Trading Post automatically after 1-5',()=>{
 const base=createInitialGameState(now)
 let s={...base,playground:{...base.playground,scenario:'fresh'},gacha:{...base.gacha,totalSummons:2},campaign:{...base.campaign,clearedStages:[1,2,3,4],clearedByChapter:{1:[1,2,3,4]},maxUnlockedStage:5},sanctuary:{...base.sanctuary,unlockedBuildingIds:[]}}
 assert.equal(buildingAccess(s,'trading-post').unlocked,false)
 assert.equal(purchaseShopOffer(s,{offerId:'wisps'},now),s)
 s=gameReducer(s,{type:'campaign/clear-stage',payload:{chapter:1,stage:5,teamIds:[]}})
 assert.equal(buildingAccess(s,'trading-post').unlocked,true)
 assert.ok(s.sanctuary.unlockedBuildingIds.includes('trading-post'))
 assert.equal(buildingAccess(parseGameSave(serializeGameSave(s)),'trading-post').unlocked,true)
})
test('building upgrade unlocks level two offers without resetting stock',()=>{
 let s=createInitialGameState(now)
 s={...s,account:{...s.account,level:100},resources:{...s.resources,aether:1000000,buildingSupplies:100000}}
 s=purchaseShopOffer(s,{offerId:'wisps'},now)
 assert.equal(purchaseShopOffer(s,{offerId:'tomes'},now),s)
 const next=gameReducer(s,{type:'sanctuary/upgrade-building',payload:'trading-post'})
 assert.equal(next.sanctuary.buildings.find(b=>b.buildingId==='trading-post').level,2)
 assert.deepEqual(next.shopPurchases,s.shopPurchases)
 assert.notEqual(purchaseShopOffer(next,{offerId:'tomes'},now),next)
})
test('save round trip retains purchase stock and balances; missing legacy fields normalize',()=>{
 const base=createInitialGameState(now)
 const s=purchaseShopOffer(base,{offerId:'wisps'},now)
 const loaded=parseGameSave(serializeGameSave(s))
 assert.deepEqual(loaded.shopPurchases,s.shopPurchases)
 assert.equal(loaded.resources.aether,s.resources.aether)
 assert.equal(loaded.resources.experienceWisp,s.resources.experienceWisp)
 const legacy={...base,sanctuary:{...base.sanctuary,buildings:base.sanctuary.buildings.filter(b=>b.buildingId!=='trading-post')}}
 delete legacy.shopPurchases
 const migrated=parseGameSave(serializeGameSave(legacy))
 assert.deepEqual(migrated.shopPurchases,{})
 assert.equal(migrated.sanctuary.buildings.find(b=>b.buildingId==='trading-post').level,1)
})
test('invalid shop transactions leave state unchanged',()=>{
 const s=createInitialGameState(now)
 for(const payload of [null,{}, {offerId:'unknown'}, {offerId:'shards-c'}, {offerId:'shards-c',heroId:'unknown'}])assert.equal(purchaseShopOffer(s,payload,now),s)
 assert.equal(purchaseShopOffer(s,{offerId:'wisps'},NaN),s)
 const future=purchaseShopOffer(s,{offerId:'wisps'},now+1)
 assert.equal(purchaseShopOffer(future,{offerId:'wisps'},now),future)
})

test('weekly selectable offers enforce gates, valid choices, shared stock and persistence',()=>{
 for(const id of ['breakthrough','manuals']){
  const o=townShopOffers.find(o=>o.id===id),choices=shopResourceChoices(o)
  assert.equal(choices.length,id==='breakthrough'?5:3)
  const base=createInitialGameState(now)
  const buy=(s,r,t=now)=>purchaseShopOffer(s,{offerId:id,resourceId:r},t)
  assert.equal(buy(base,choices[0].id),base)
  let s={...base,resources:{...base.resources,starseal:1000},sanctuary:{...base.sanctuary,buildings:base.sanctuary.buildings.map(b=>b.buildingId==='trading-post'?{...b,level:o.minBuildingLevel}:b)}}
  assert.equal(buy(s,'aether'),s)
  assert.equal(buy(s,undefined),s)
  for(let i=0;i<3;i++){const r=choices[i];const before=s.resources[r.resourceKey]??0;s=buy(s,r.id);assert.equal(s.resources[r.resourceKey],before+o.quantity)}
  assert.equal(s.resources.starseal,1000-3*o.price)
  s=parseGameSave(serializeGameSave(s))
  assert.equal(buy(s,choices[0].id),s)
  assert.notEqual(buy(s,choices[0].id,now+1),s)
 }
})

import {energyInterval,regenerateEnergy} from '../src/game/data/expeditionEnergy.js'
test('special summoning scroll is a persistent developer-grantable resource',()=>{
 const s=createInitialGameState(now)
 assert.equal(s.resources.specialSummoningScroll,0)
 const next=gameReducer(s,{type:'playground/resource',payload:{resource:'specialSummoningScroll',amount:3,operation:'add'}})
 assert.equal(next.resources.specialSummoningScroll,3)
 assert.equal(parseGameSave(serializeGameSave(next)).resources.specialSummoningScroll,3)
})
test('Lighthouse accrues energy at interval boundaries and caps offline storage',()=>{
 const s=createInitialGameState(now), interval=energyInterval(s)
 assert.equal(regenerateEnergy(s,now+interval-1),s)
 assert.equal(regenerateEnergy(s,now+interval+1).resources.expeditionEnergy,9)
 const full=regenerateEnergy(s,now+86400000)
 assert.equal(full.resources.expeditionEnergy,10)
 assert.equal(full.energyUpdatedAt,now+86400000)
 assert.equal(regenerateEnergy(full,now),full)
})
