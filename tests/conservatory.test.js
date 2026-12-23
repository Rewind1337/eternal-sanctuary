import gameReducer from '../src/game/state/gameReducer.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createInitialGameState} from '../src/game/state/initialGameState.js'
import {accrueGarden,gardenSpeed,reduceGarden,gardenPlotCapacity,normalizeGarden} from '../src/game/data/conservatory.js'
import {serializeGameSave,parseGameSave} from '../src/game/state/saveService.js'
import {demoPlants} from '../src/playground/data/demoPlants.js'
test('garden growth uses effective workspace productivity and survives save',()=>{
 let s=createInitialGameState(0)
 const speed=gardenSpeed(s)
 s=reduceGarden(s,{type:'garden/plant',payload:{plotId:1,plantId:'moonleaf'}},0)
 assert.equal(accrueGarden(s,10000).plots[0].progress,10000*speed)
 const settled=accrueGarden(s,10000)
 s={...s,garden:settled}
 assert.equal(parseGameSave(serializeGameSave(s)).garden.plots[0].progress,settled.plots[0].progress)
 assert.equal(reduceGarden(s,{type:'garden/harvest',payload:{plotId:1}},10000),s)
 const harvestTime=Math.ceil(demoPlants.find(p=>p.id==='moonleaf').growthSeconds*1000/speed)
 const harvested=reduceGarden(s,{type:'garden/harvest',payload:{plotId:1}},harvestTime)
 assert.equal(harvested.garden.stock.moonleaf,2)
 assert.equal(reduceGarden(harvested,{type:'garden/harvest',payload:{plotId:1}},harvestTime),harvested)
 const sold=reduceGarden(harvested,{type:'garden/sell',payload:{plantId:'moonleaf',amount:2}},harvestTime)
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

test('plot capacity follows approved building levels',()=>{
 assert.deepEqual(Array.from({length:10},(_,i)=>gardenPlotCapacity(i+1)),[1,2,2,3,3,4,4,5,5,6])
})
test('bulk harvest and replant preserve layout and enforce capacity',()=>{
 let s=createInitialGameState(0)
 const plant=(state,plotId,plantId,now=0)=>reduceGarden(state,{type:'garden/plant',payload:{plotId,plantId}},now)
 assert.equal(plant(s,2,'sunroot'),s)
 s={...s,sanctuary:{...s.sanctuary,buildings:s.sanctuary.buildings.map(b=>b.buildingId==='conservatory'?{...b,level:2}:b)}}
 s=plant(plant(s,1,'moonleaf'),2,'sunroot')
 const now=300000
 s=reduceGarden(s,{type:'garden/collect-all'},now)
 assert.equal(s.garden.stock.moonleaf,2)
 assert.equal(s.garden.plots[1].plantId,'sunroot')
 assert.equal(s.garden.plots[0].lastPlantId,'moonleaf')
 s=parseGameSave(serializeGameSave(s))
 const next=reduceGarden(s,{type:'garden/replant-all'},now)
 assert.equal(next.garden.plots[0].plantId,'moonleaf')
 assert.equal(next.garden.plots[1].plantId,'sunroot')
 assert.equal(reduceGarden(next,{type:'garden/replant-all'},now),next)
})
test('legacy plots migrate without losing planted crops',()=>{
 const g=normalizeGarden({plots:[{id:4,plantId:'sunroot',progress:123,updatedAt:0}]},0)
 assert.equal(g.plots.length,6)
 assert.equal(g.plots[3].plantId,'sunroot')
 assert.equal(g.plots[3].lastPlantId,'sunroot')
 assert.equal(g.plots[3].progress,123)
})
