import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
const now = Date.parse('2026-12-27T23:59:59.999Z')


import {energyInterval,regenerateEnergy} from '../src/game/data/expeditionEnergy.js'
test('Lighthouse accrues energy at interval boundaries and caps offline storage',()=>{
 const s=createInitialGameState(now), interval=energyInterval(s)
 assert.equal(regenerateEnergy(s,now+interval-1),s)
 assert.equal(regenerateEnergy(s,now+interval+1).resources.expeditionEnergy,9)
 const full=regenerateEnergy(s,now+86400000)
 assert.equal(full.resources.expeditionEnergy,10)
 assert.equal(full.energyUpdatedAt,now+86400000)
 assert.equal(regenerateEnergy(full,now),full)
})

import {energySnapshot,settleEnergyRateChange,formatEnergyDuration} from '../src/game/data/expeditionEnergy.js'
import gameReducer from '../src/game/state/gameReducer.js'
import {serializeGameSave,parseGameSave} from '../src/game/state/saveService.js'

test('Lighthouse presentation distinguishes stored energy, next recharge, full capacity and offline accrual',()=>{
 const s=createInitialGameState(0),interval=energyInterval(s)
 s.resources.expeditionEnergy=6
 const view=energySnapshot(s,interval*1.25)
 assert.equal(view.energy,7)
 assert.ok(Math.abs(view.next-interval*.75)<1e-6)
 assert.ok(Math.abs(view.untilFull-interval*2.75)<1e-6)
 assert.equal(s.resources.expeditionEnergy,6)
 const full=energySnapshot(s,interval*8)
 assert.equal(full.full,true);assert.equal(full.next,0);assert.equal(full.untilFull,0)
 assert.equal(formatEnergyDuration(728000),'12m 08s')
})
test('rate change settles whole Energy at the old rate and preserves only fractional progress',()=>{
 const s=createInitialGameState(0);s.resources.expeditionEnergy=2
 const before=energyInterval(s)
 const after={...s,sanctuary:{...s.sanctuary,buildings:s.sanctuary.buildings.map(b=>b.buildingId==='lighthouse'?{...b,workspaces:b.workspaces.map(w=>({...w,assignedHeroId:'tessa'}))}:b)}}
 const at=before*2.5
 const changed=settleEnergyRateChange(s,after,at)
 const interval=energyInterval(changed)
 assert.ok(interval<before)
 assert.equal(changed.resources.expeditionEnergy,4)
 assert.ok(Math.abs((at-changed.energyUpdatedAt)/interval-.5)<1e-9)
 assert.equal(regenerateEnergy(changed,at+interval*.5+1).resources.expeditionEnergy,5)
 const full=settleEnergyRateChange(s,after,before*100)
 assert.equal(full.resources.expeditionEnergy,10)
 assert.equal(full.energyUpdatedAt,before*100)
})
test('real workspace assignment and upgrade preserve recharge fraction across save reload',()=>{
 const realNow=Date.now
 try{
  Date.now=()=>now
  let s=createInitialGameState(now)
  s.resources.expeditionEnergy=3
  s.account.level=35
  s.resources.aether=100000;s.resources.buildingSupplies=100
  const interval=energyInterval(s)
  Date.now=()=>now+Math.ceil(interval*1.5)
  const at=Date.now()
  s=gameReducer(s,{type:'sanctuary/assign-hero',payload:{buildingId:'lighthouse',workspaceId:'lighthouse-workspace-1',heroId:'tessa'}})
  assert.equal(s.resources.expeditionEnergy,4)
  const fraction=(at-s.energyUpdatedAt)/energyInterval(s)
  assert.ok(Math.abs(fraction-.5)<.00001)
  s=gameReducer(s,{type:'sanctuary/upgrade-building',payload:'lighthouse'})
  assert.equal(s.sanctuary.buildings.find(b=>b.buildingId==='lighthouse').level,2)
  assert.ok(Math.abs((at-s.energyUpdatedAt)/energyInterval(s)-fraction)<.00001)
  assert.equal(parseGameSave(serializeGameSave(s)).energyUpdatedAt,s.energyUpdatedAt)
 }finally{Date.now=realNow}
})

test('full passive ticks are no-ops; spending from capacity starts a fresh interval',()=>{
 const realNow=Date.now
 try{
  Date.now=()=>now
  let s=createInitialGameState(now-86400000)
  s.resources.expeditionEnergy=s.resources.expeditionEnergyCap
  assert.equal(gameReducer(s,{type:'energy/tick'}),s)
  s=gameReducer(s,{type:'playground/resource',payload:{resource:'expeditionEnergy',operation:'remove',amount:1}})
  assert.equal(s.energyUpdatedAt,now)
  assert.equal(s.resources.expeditionEnergy,9)
  assert.equal(gameReducer(s,{type:'energy/tick'}),s)
  Date.now=()=>now+Math.ceil(energyInterval(s))
  assert.equal(gameReducer(s,{type:'energy/tick'}).resources.expeditionEnergy,10)
 }finally{Date.now=realNow}
})
