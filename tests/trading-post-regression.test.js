import { test } from 'node:test'
import assert from 'node:assert/strict'
import { townShopOffers, shopPeriodKey, purchaseShopOffer, normalizeShopPurchases } from '../src/game/data/townShop.js'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'

const now = Date.parse('2026-12-27T23:59:59.999Z')
test('approved Trading Post catalogue retains exact quantities, prices, limits and gates', () => {
 const expected = [
 ['wisps',5,500,5,1],['alloy',5,400,3,1],['fibre',5,400,3,1],
 ['dust',10,600,3,1],['feed',10,500,3,3],['supplies',10,2500,3,1],
 ['tomes',2,3000,3,2],['scroll',1,100,5,1],['shards-c',10,100,5,1],
 ['shards-b',10,150,5,2],['shards-a',10,250,5,3],['shards-s',10,400,5,4]]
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
