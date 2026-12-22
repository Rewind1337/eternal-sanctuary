import gameReducer from '../src/game/state/gameReducer.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createInitialGameState} from '../src/game/state/initialGameState.js'
import {accrueGarden,gardenSpeed,reduceGarden} from '../src/game/data/conservatory.js'
import {serializeGameSave,parseGameSave} from '../src/game/state/saveService.js'
test('garden growth uses effective workspace productivity and survives save',()=>{
 let s=createInitialGameState(0)
 const speed=gardenSpeed(s)
 s=reduceGarden(s,{type:'garden/plant',payload:{plotId:1,plantId:'moonleaf'}},0)
 assert.equal(accrueGarden(s,10000).plots[0].progress,10000*speed)
 const settled=accrueGarden(s,10000)
 s={...s,garden:settled}
 assert.equal(parseGameSave(serializeGameSave(s)).garden.plots[0].progress,settled.plots[0].progress)
 assert.equal(reduceGarden(s,{type:'garden/harvest',payload:{plotId:1}},10000),s)
 const harvested=reduceGarden(s,{type:'garden/harvest',payload:{plotId:1}},60000)
 assert.equal(harvested.garden.stock.moonleaf,2)
 assert.equal(reduceGarden(harvested,{type:'garden/harvest',payload:{plotId:1}},60000),harvested)
 const sold=reduceGarden(harvested,{type:'garden/sell',payload:{plantId:'moonleaf',amount:2}},60000)
 assert.equal(sold.resources.aether,harvested.resources.aether+72)
 assert.equal(sold.garden.stock.moonleaf,0)
})

test('settled crop growth is preserved when a workspace changes',()=>{
 let s=createInitialGameState(0)
 s=reduceGarden(s,{type:'garden/plant',payload:{plotId:1,plantId:'moonleaf'}},0)
 const settled=accrueGarden(s,10000)
 s={...s,garden:settled,sanctuary:{...s.sanctuary,buildings:s.sanctuary.buildings.map(b=>b.buildingId==='conservatory'?{...b,workspaces:[]}:b)}}
 assert.equal(accrueGarden(s,20000).plots[0].progress,settled.plots[0].progress+10000)
})

test('settled crop progress is preserved when a workspace changes',()=>{
 let s=createInitialGameState(0)
 s=reduceGarden(s,{type:'garden/plant',payload:{plotId:1,plantId:'moonleaf'}},0)
 const oldSpeed=gardenSpeed(s)
 const garden=accrueGarden(s,10000)
 const buildings=s.sanctuary.buildings.map(b=>b.buildingId==='conservatory'?{...b,workspaces:b.workspaces.map(w=>({...w,assignedHeroId:'tessa'}))}:b)
 const changed={...s,garden,sanctuary:{...s.sanctuary,buildings}}
 assert.equal(accrueGarden(changed,20000).plots[0].progress,10000*oldSpeed+10000*gardenSpeed(changed))
})

test('assignment reducer settles crop progress before changing workforce',()=>{
 const now=Date.now()
 let s=createInitialGameState(now-10000)
 s=reduceGarden(s,{type:'garden/plant',payload:{plotId:1,plantId:'moonleaf'}},now-10000)
 const speed=gardenSpeed(s)
 const next=gameReducer(s,{type:'sanctuary/assign-hero',payload:{buildingId:'conservatory',workspaceId:'conservatory-workspace-1',heroId:s.heroes.ownedHeroIds[0]}})
 assert.notEqual(next,s)
 assert.notEqual(gardenSpeed(next),speed)
 assert.ok(next.garden.plots[0].progress>=10000*speed)
 assert.ok(next.garden.plots[0].progress<15000*speed)
})
