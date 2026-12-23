import test from 'node:test'
import assert from 'node:assert/strict'
import {createInitialGameState} from '../src/game/state/initialGameState.js'
import {parseGameSave,serializeGameSave} from '../src/game/state/saveService.js'
import {purchaseShopOffer,shopPeriodKey} from '../src/game/data/townShop.js'
import {demoHeroes} from '../src/playground/data/demoHeroes.js'
const now=Date.UTC(2026,11,24)
const stock=()=>{const s=createInitialGameState(now);return {...s,resources:{...s.resources,aether:10000,starseal:10000}}}
test('daily stock is atomic, persistent and resets at UTC midnight',()=>{
 let s=stock(),before=s.resources.experienceWisp
 for(let i=0;i<5;i++)s=purchaseShopOffer(s,{offerId:'wisps'},now)
 assert.equal(s.resources.aether,7500)
 assert.equal(s.resources.experienceWisp,before+25)
 s=parseGameSave(serializeGameSave(s))
 assert.equal(purchaseShopOffer(s,{offerId:'wisps'},now),s)
 assert.notEqual(purchaseShopOffer(s,{offerId:'wisps'},now+86400000),s)
 const poor={...s,resources:{...s.resources,aether:0}}
 assert.equal(purchaseShopOffer(poor,{offerId:'alloy'},now),poor)
})
test('shard stock is shared by original rank, not promoted rank',()=>{
 let s=stock()
 const heroes=demoHeroes.filter(h=>h.rank==='C').slice(0,2)
 s={...s,heroes:{...s.heroes,ownedHeroIds:heroes.map(h=>h.id),ranks:{[heroes[0].id]:'S'}}}
 for(let i=0;i<5;i++)s=purchaseShopOffer(s,{offerId:'shards-c',heroId:heroes[0].id},now)
 assert.equal(s.shopPurchases['shards-c'].quantity,5)
 assert.equal(purchaseShopOffer(s,{offerId:'shards-c',heroId:heroes[1].id},now),s)
 assert.equal(purchaseShopOffer(s,{offerId:'shards-s',heroId:heroes[0].id},now),s)
})
test('weekly and monthly boundaries use UTC',()=>{
 assert.equal(shopPeriodKey('weekly',now),'2026-12-21')
 assert.equal(shopPeriodKey('monthly',now),'2026-12')
})
