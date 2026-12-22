import test from 'node:test'
import assert from 'node:assert/strict'
import { breakthroughCost, upgradeCost, enhancementMaterialCost, accountXpRequired, grantAccountXp, campaignBaseReward, availableBossAspects } from '../src/game/data/prototypeEconomy.js'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
import gameReducer from '../src/game/state/gameReducer.js'
import { normalizeGameState } from '../src/game/state/saveService.js'

test('approved costs and tier boundaries',()=>{
 assert.deepEqual(breakthroughCost(10),{aether:1000,tier:1,quantity:5})
 assert.equal(breakthroughCost(40).quantity,20)
 assert.equal(breakthroughCost(50).tier,2)
 assert.equal(upgradeCost(7).aether,640000)
 assert.deepEqual(enhancementMaterialCost(7),{tier:4,quantity:10})
})
test('linear account XP and milestone rewards',()=>{
 assert.equal(accountXpRequired(10),550)
 assert.deepEqual(grantAccountXp({level:1,experience:90},10),{level:2,experience:0})
 assert.deepEqual(campaignBaseReward(1,1),{aether:500,heroXp:100,aspectMaterials:1,wisps:0,scrolls:1})
 assert.equal(campaignBaseReward(1,5).aspectMaterials,6)
 assert.equal(availableBossAspects(Date.UTC(2026,11,21))[0],'Verdant')
 assert.equal(availableBossAspects(Date.UTC(2026,11,26)).length,5)
})
test('Shrine purchases and exchanges are atomic and persist',()=>{
 const state=createInitialGameState()
 const purchase={type:'shrine/purchase',payload:{heroId:'tessa',quantity:5}}
 const next=gameReducer(state,purchase)
 assert.equal(next.heroes.fragments.tessa,5)
 assert.equal(next.resources.remembranceSigil,state.resources.remembranceSigil-10)
 assert.equal(normalizeGameState(next).heroes.fragments.tessa,5)
 const exchange={type:'shrine/exchange',payload:{heroId:'tessa',quantity:3}}
 const final=gameReducer(next,exchange)
 assert.equal(final.heroes.fragments.tessa,2)
 assert.equal(final.resources.remembranceSigil,next.resources.remembranceSigil+3)
 assert.equal(gameReducer(final,exchange),final)
 assert.equal(gameReducer(state,{...purchase,payload:{heroId:'invalid',quantity:1}}),state)
})
