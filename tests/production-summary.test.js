import test from 'node:test'
import assert from 'node:assert/strict'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
import { createVisualFixture } from '../src/playground/data/visualFixtures.js'
import { buildingProductionGroups, buildingProductionRates, selectableProductionRate } from '../src/playground/data/productionPresentation.js'
import { accruedPassive, collectPassive, passiveRate, workforceMultiplier } from '../src/game/data/passiveProduction.js'
import { accruedForgeDust, collectForgeDust, forgeDustRate } from '../src/game/data/forgeProduction.js'
import { productionOptions } from '../src/game/data/selectableProduction.js'
const hour=3600000

test('Forge production summary includes all three resources and separate existing collection groups',()=>{
 const state=createVisualFixture({forgeReview:true,forgeWorkspaceReview:true})
 const now=state.forgeProduction.lastUpdatedAt+12*hour
 const before=structuredClone(state)
 const groups=buildingProductionGroups(state,'forge',now)
 assert.deepEqual(groups.map(g=>g.entries.map(r=>r.resourceId)),[['temperingDust'],['equipmentAlloy','enchantedFibre']])
 assert.deepEqual(groups.map(g=>g.actions),[[{type:'production/collect-forge'}],[{type:'production/collect-passive',payload:'forge'},{type:'production/collect-passive',payload:'forge-fibre'}]])
 const [dust,alloy,fibre]=groups.flatMap(g=>g.entries)
 assert.equal(dust.rate,forgeDustRate(state)*60)
 assert.equal(alloy.rate,passiveRate(state,'forge'))
 assert.equal(fibre.rate,passiveRate(state,'forge-fibre'))
 assert.ok(groups.every(g=>g.canCollect))
 assert.equal(dust.whole,Math.floor(accruedForgeDust(state,now).pending))
 assert.equal(alloy.stored,accruedPassive(state,'forge',now).pending)
 assert.equal(fibre.stored,accruedPassive(state,'forge-fibre',now).pending)
 let next=collectForgeDust(state,now)
 next=collectPassive(next,'forge',now)
 next=collectPassive(next,'forge-fibre',now)
 for(const row of [dust,alloy,fibre])assert.equal(next.resources[row.resourceId]-state.resources[row.resourceId],row.whole)
 assert.deepEqual(state,before)
})

test('Forge summary handles empty and fractional material stores without losing bank progress',()=>{
 const state=createVisualFixture({forgeReview:true})
 const now=state.forgeProduction.lastUpdatedAt
 const groups=buildingProductionGroups(state,'forge',now)
 assert.ok(groups.every(g=>!g.canCollect))
 const materials=buildingProductionGroups(state,'forge',now+1000)[1]
 assert.equal(materials.label,'Bank materials')
 assert.ok(materials.canCollect)
 const next=collectPassive(state,'forge',now+1000)
 assert.equal(next.resources.equipmentAlloy,state.resources.equipmentAlloy)
 assert.ok(next.passiveProduction.forge.remainder>0)
})

test('single-output summary retains slow fractional Scroll banking and ordinary whole collection',()=>{
 const state=createInitialGameState(0)
 const [hall]=buildingProductionGroups(state,'summoning-hall',12*hour)
 assert.equal(hall.label,'Bank progress')
 assert.equal(hall.canCollect,true)
 assert.equal(hall.entries[0].stored,.25)
 const banked=collectPassive(state,'summoning-hall',12*hour)
 assert.equal(buildingProductionGroups(banked,'summoning-hall',12*hour)[0].canCollect,false)
 assert.equal(buildingProductionGroups(state,'hero-hall',hour)[0].entries[0].whole,60)
 assert.deepEqual(buildingProductionGroups(state,'harbour',hour),[])
})

test('upgrade benefits use the same rate list and selectable outputs reflect workforce modifiers',()=>{
 const state=createVisualFixture({forgeReview:true})
 const upgraded={...state,sanctuary:{...state.sanctuary,buildings:state.sanctuary.buildings.map(b=>b.buildingId==='forge'?{...b,level:4,workspaces:[...b.workspaces,{assignedHeroId:null}]}:b)}}
 const current=buildingProductionRates(state,'forge'),next=buildingProductionRates(upgraded,'forge')
 assert.deepEqual(next.map(r=>r.resourceId),current.map(r=>r.resourceId))
 assert.ok(next.every((r,i)=>r.rate>current[i].rate))
 const option=productionOptions(state,'grand-archive')[0]
 assert.equal(selectableProductionRate(state,'grand-archive',option),option.rate*workforceMultiplier(state,'grand-archive','Grand Archive'))
})
