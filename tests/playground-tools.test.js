import test from 'node:test'
import assert from 'node:assert/strict'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
import gameReducer from '../src/game/state/gameReducer.js'
import { createPlaygroundScenario } from '../src/game/state/playgroundTools.js'
import { serializeGameSave, parseGameSave, normalizeGameState } from '../src/game/state/saveService.js'
import { resources } from '../src/data/resources.js'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { demoCompanions } from '../src/playground/data/demoCompanions.js'
import { getTimestamp, MAX_CLOCK_OFFSET_MS } from '../src/utility/time.js'

const apply = (state, type, payload) => gameReducer(state, { type: 'playground/' + type, payload })

test('every catalogue resource is a persisted grantable balance, including previously unowned materials', () => {
  const initial = createInitialGameState()
  let state = initial
  for (const { resourceKey } of resources) {
    state = apply(state, 'resource', { resource: resourceKey, amount: 3, operation: 'add' })
    assert.equal(state.resources[resourceKey], resourceKey === 'expeditionEnergy' ? 10 : initial.resources[resourceKey] + 3)
  }
  assert.deepEqual(parseGameSave(serializeGameSave(state)).resources, state.resources)
})

test('resource editing rejects malformed requests, clamps energy, supports set and nonnegative removal', () => {
  const initial = createInitialGameState()
  for (const payload of [
    {resource:'unknown',amount:3,operation:'add'}, {resource:'aether',amount:-1,operation:'add'},
    {resource:'aether',amount:1.5,operation:'add'}, {resource:'aether',amount:Infinity,operation:'set'},
    {resource:'aether',amount:Number.MAX_SAFE_INTEGER,operation:'add'}, {resource:'expeditionEnergyCap',amount:500,operation:'set'},
  ]) assert.equal(apply(initial,'resource',payload), initial)
  const set = apply(initial,'resource',{resource:'aether',amount:5,operation:'set'})
  assert.equal(apply(set,'resource',{resource:'aether',amount:10,operation:'remove'}).resources.aether,0)
  assert.equal(apply(initial,'resource',{resource:'expeditionEnergy',amount:500,operation:'set'}).resources.expeditionEnergy,10)
})

test('manual hero unlocking is idempotent and keeps summon history unchanged', () => {
  const initial = createPlaygroundScenario('fresh',1000)
  assert.equal(apply(initial,'unlock-heroes',{heroIds:['fake']}),initial)
  const first = apply(initial,'unlock-heroes',{heroIds:[demoHeroes[0].id,demoHeroes[0].id]})
  assert.deepEqual(first.heroes.ownedHeroIds,[demoHeroes[0].id])
  const all = apply(first,'unlock-heroes',{heroIds:demoHeroes.map(hero=>hero.id)})
  assert.equal(all.heroes.ownedHeroIds.length,25)
  assert.ok(Object.values(all.heroes.levels).every(level=>level===1))
  assert.deepEqual(all.gacha,initial.gacha)
  assert.deepEqual(parseGameSave(serializeGameSave(all)).heroes,all.heroes)
})

test('fresh account clears progression and survives save normalization; stocked demo remains unchanged', () => {
  const fresh = createPlaygroundScenario('fresh', 1000)
  assert.equal(fresh.profile.showcaseHeroId,null)
  assert.equal(fresh.account.stats.totalPower,0)
  assert.equal(fresh.heroes.ownedHeroIds.length,0)
  assert.ok(Object.values(fresh.teams.presets).every(team=>team.every(id=>id===null)))
  assert.deepEqual(fresh.campaign.clearedStages,[])
  assert.equal(fresh.campaign.maxUnlockedStage,1)
  assert.ok(resources.every(item=>fresh.resources[item.resourceKey]===(item.resourceKey==='summonToken'?1:0)))
  assert.equal(fresh.campaign.idle.lastCollectedAt,1000)
  assert.deepEqual(parseGameSave(serializeGameSave(fresh)),fresh)
  assert.deepEqual(createPlaygroundScenario('demo',1000),createInitialGameState(1000))
  assert.equal(createPlaygroundScenario('unknown'),null)
})

test('time jump advances a common virtual clock, accumulates idle rewards once and persists', () => {
  const start = 1000000
  const initial = createPlaygroundScenario('fresh',start)
  const state = apply(initial,'advance-time',{milliseconds:900000})
  const now = getTimestamp(state.playground.clockOffsetMs,start)
  assert.equal(now,start+900000)
  const cropReady = start+60000
  assert.ok(now>=cropReady)
  const collected = gameReducer(state,{type:'campaign/collect-idle',payload:{now}})
  assert.equal(collected.resources.aether,180)
  assert.equal(gameReducer(collected,{type:'campaign/collect-idle',payload:{now}}),collected)
  assert.equal(parseGameSave(serializeGameSave(collected)).playground.clockOffsetMs,900000)
  assert.equal(apply(state,'advance-time',{milliseconds:-1}),state)
  assert.equal(apply(state,'advance-time',{milliseconds:MAX_CLOCK_OFFSET_MS}),state)
  assert.equal(normalizeGameState({playground:{clockOffsetMs:-1}}).playground.clockOffsetMs,0)
  const reset = apply(state,'reset-idle',{now:start})
  assert.equal(reset.campaign.idle.lastCollectedAt,now)
})

test('account, campaign and building setters validate supported boundaries and preserve unrelated state', () => {
  const initial = createInitialGameState()
  const changed = apply(apply(apply(initial,'account-level',{level:12}),'building-level',{buildingId:'forge',level:5}),'campaign-progress',{stage:5})
  assert.equal(changed.account.level,12)
  assert.equal(changed.sanctuary.buildings.find(b=>b.buildingId==='forge').level,5)
  assert.deepEqual(changed.campaign.clearedStages,[1,2,3,4,5])
  assert.equal(changed.campaign.maxUnlockedStage,6)
  assert.deepEqual(changed.resources,initial.resources)
  assert.equal(apply(changed,'building-level',{buildingId:'fake',level:1}),changed)
  assert.equal(apply(changed,'campaign-progress',{stage:11}),changed)
  assert.equal(apply(changed,'account-level',{level:0}),changed)
})

test('companion artwork identities match the documented five companions', () => {
  assert.deepEqual(demoCompanions.map(c=>c.name),['Leaf-Eared Mossbound Fox','Otter Spirit','Brass Clockwork Beetle','Spectral Veilwing Moth','Golden Winged Griffin'])
  assert.ok(demoCompanions.every(c=>c.abilities.length===0))
})

test('loading a fresh account does not leak demo resource discoveries',()=>{
 const initial=createInitialGameState(1000)
 const fresh=apply(initial,'load-scenario',{scenario:'fresh',now:1000})
 assert.deepEqual(fresh,createPlaygroundScenario('fresh',1000))
 assert.deepEqual(fresh.acquiredResources,['summonToken'])
})
