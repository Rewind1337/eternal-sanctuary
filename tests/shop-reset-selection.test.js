import test from 'node:test'
import assert from 'node:assert/strict'
import {shopResetAt,shopResetCountdown,shopPeriodKey,townShopOffers,shopResourceChoices,purchaseShopOffer} from '../src/game/data/townShop.js'
import {createVisualFixture} from '../src/playground/data/visualFixtures.js'
const time=Date.parse
test('UTC reset boundaries across day, week, month and year',()=>{
 for(const [period,before,after] of [
 ['daily','2026-12-31T23:59:59Z','2027-01-01T00:00:00Z'],
 ['weekly','2026-12-27T23:59:59Z','2026-12-28T00:00:00Z'],
 ['monthly','2028-02-29T23:59:59Z','2028-03-01T00:00:00Z']]){
 const a=time(before),b=time(after)
 assert.equal(shopResetAt(period,a),b)
 assert.equal(shopResetCountdown(period,a),'00:00:01')
 assert.notEqual(shopPeriodKey(period,a),shopPeriodKey(period,b))
 assert.ok(shopResetAt(period,b)>b)
 }
 assert.equal(shopResetAt('invalid',0),null)
})
test('material choices share stock, reject invalid selections and reset weekly',()=>{
 const now=time('2026-12-27T23:59:59Z')
 for(const id of ['breakthrough','manuals']){
 const offer=townShopOffers.find(o=>o.id===id)
 const choices=shopResourceChoices(offer)
 assert.equal(choices.length,id==='breakthrough'?5:3)
 let state=createVisualFixture({shopLevel:4,funded:true})
 assert.equal(purchaseShopOffer(state,{offerId:id,resourceId:'invalid'},now),state)
 for(let i=0;i<offer.limit;i++){
 const choice=choices[i%choices.length]
 const next=purchaseShopOffer(state,{offerId:id,resourceId:choice.id},now)
 assert.equal(next.resources[choice.resourceKey],(state.resources[choice.resourceKey]??0)+offer.quantity)
 assert.equal(next.resources.starseal,state.resources.starseal-offer.price)
 state=next
 }
 const payload={offerId:id,resourceId:choices[0].id}
 assert.equal(purchaseShopOffer(state,payload,now),state)
 assert.notEqual(purchaseShopOffer(state,payload,now+1000),state)
 }
})
