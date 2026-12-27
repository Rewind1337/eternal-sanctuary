import { collectForgeDust } from '../src/game/data/forgeProduction.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
import { passiveRate, accruedPassive, collectPassive, settlePassiveChanges } from '../src/game/data/passiveProduction.js'
import { regenerateEnergy, energyInterval } from '../src/game/data/expeditionEnergy.js'
const hour=3600000
test('vacant hero hall produces half rate and caps storage at twelve hours',()=>{
 const state=createInitialGameState(0)
 const rate=passiveRate(state,'hero-hall')
 assert.equal(rate,60)
 assert.equal(accruedPassive(state,'hero-hall',24*hour).pending,rate*12)
 const next=collectPassive(state,'hero-hall',hour)
 assert.equal(next.resources.aether-state.resources.aether,rate)
 assert.equal(collectPassive(next,'hero-hall',hour),next)
})
test('staffing changes preserve production earned at old rate',()=>{
 const state=createInitialGameState(0)
 const next={...state,sanctuary:{...state.sanctuary,buildings:state.sanctuary.buildings.map(b=>b.buildingId==='hero-hall'?{...b,workspaces:b.workspaces.map(w=>({...w,assignedHeroId:'tessa'}))}:b)}}
 const settled=settlePassiveChanges(state,next,hour)
 assert.equal(settled.passiveProduction['hero-hall'].pending,passiveRate(state,'hero-hall'))
 assert.equal(passiveRate(settled,'hero-hall'),120)
})
test('energy regenerates to cap and cannot bank excess time',()=>{
 const state=createInitialGameState(0)
 state.resources={...state.resources,expeditionEnergy:0,expeditionEnergyCap:5}
 const interval=energyInterval(state)
 const next=regenerateEnergy(state,interval*20)
 assert.equal(next.resources.expeditionEnergy,5)
 assert.equal(next.energyUpdatedAt,interval*20)
})

test('locked Forge cannot collect stored dust but preserves it',()=>{
 const state=createInitialGameState(0)
 state.playground={...state.playground,scenario:'fresh'}
 state.forgeProduction={lastUpdatedAt:0,pending:20}
 assert.equal(collectForgeDust(state,hour),state)
})

test('vacant summoning hall retains fractional scrolls across four twelve-hour collections',()=>{
 let state=createInitialGameState(0)
 const initial=state.resources.summonToken
 for(let i=1;i<=4;i++)state=collectPassive(state,'summoning-hall',i*12*hour)
 assert.equal(state.resources.summonToken,initial+1)
})

import { formatProductionAmount, passiveCollectionPresentation } from '../src/playground/data/productionPresentation.js'
test('fractional scroll production is visible and bankable without granting whole scrolls early',()=>{
 const state=createInitialGameState(0)
 const id='summoning-hall'
 const rate=passiveRate(state,id)
 const accrued=accruedPassive(state,id,12*hour)
 const preview=passiveCollectionPresentation(accrued,state.passiveProduction[id],rate)
 assert.equal(preview.canCollect,true)
 const next=collectPassive(state,id,12*hour)
 assert.equal(next.resources.summonToken,state.resources.summonToken)
 assert.equal(collectPassive(next,id,12*hour),next)
 assert.notEqual(formatProductionAmount(rate),formatProductionAmount(rate*1.2))
})
