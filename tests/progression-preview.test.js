import test from 'node:test'
import assert from 'node:assert/strict'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
import gameReducer from '../src/game/state/gameReducer.js'
import { normalizeGameState } from '../src/game/state/saveService.js'
import { createEncounterWaves } from '../src/game/combat/battleSession.js'
import { demoHarbourActivities } from '../src/playground/data/demoHarbourActivities.js'

test('experience consumption saves a hero balance atomically', () => {
  const state=createInitialGameState()
  const next=gameReducer(state,{type:'hero/use-experience',payload:{heroId:'tessa',resource:'experienceTome'}})
  assert.equal(next.resources.experienceTome,state.resources.experienceTome-1)
  assert.equal(next.heroes.levels.tessa,10)
  assert.equal(next.heroes.experience.tessa,0)
  assert.equal(normalizeGameState(next).heroes.levels.tessa,10)
  assert.equal(gameReducer(next,{type:'hero/use-experience',payload:{heroId:'invalid',resource:'experienceTome'}}),next)
})
test('campaign records owned participation only on first clear while repeat rewards remain available', () => {
  const state=createInitialGameState()
  const action={type:'campaign/clear-stage',payload:{stage:2,teamIds:['tessa','tessa','invalid']}}
  const next=gameReducer(state,action)
  assert.deepEqual(next.campaign.heroUsage,{tessa:1})
  assert.deepEqual(normalizeGameState(next).campaign.heroUsage,{tessa:1})
  const repeat=gameReducer(next,action)
  assert.deepEqual(repeat.campaign.heroUsage,next.campaign.heroUsage)
  assert.deepEqual(repeat.account,{...next.account,experience:next.account.experience+2})
  assert.equal(repeat.resources.buildingSupplies,next.resources.buildingSupplies)
  assert.equal(repeat.resources.summonToken,next.resources.summonToken)
  assert.equal(repeat.resources.aether-next.resources.aether,138)
  assert.deepEqual(repeat.campaign.clearedStages,next.campaign.clearedStages)
})
test('all ten chapter-one stages share one valid preview wave',()=>{
  for(const entry of demoHarbourActivities.campaignStages){
    const waves=createEncounterWaves({...entry,chapter:demoHarbourActivities.chapter})
    assert.equal(waves.length,1)
    for(const wave of waves) assert.equal(new Set(wave.map(unit=>unit.position)).size,wave.length)
    if(entry.stage%5===0) assert.equal(waves.at(-1)[0].hero.classification,'Elite')
  }
})
test('upgrade previews persist and obey sequential level gates',()=>{
  let state=createInitialGameState()
  const node=index=>({type:'hero/preview-upgrade',payload:{heroId:'tessa',track:'basicSkillUpgrades',index}})
  assert.equal(gameReducer(state,node(0)),state)
  state=gameReducer(state,{type:'hero/set-level',payload:{heroId:'tessa',level:40}})
  assert.equal(gameReducer(state,node(1)),state)
  state=gameReducer(state,node(0))
  state=gameReducer(state,node(1))
  assert.equal(gameReducer(state,node(2)),state)
  state=gameReducer(state,{type:'hero/preview-breakthrough',payload:'tessa'})
  assert.deepEqual(normalizeGameState(state).heroes.upgradePreviews.tessa,{basicSkillUpgrades:[0,1],breakthroughs:1})
})
test('expedition teams and timers survive save; busy heroes and early claims are rejected',()=>{
  let state=createInitialGameState(1000)
  const action={type:'expedition/dispatch',payload:{expeditionId:'15-aether',heroIds:['tessa'],now:1000}}
  state=gameReducer(state,action)
  assert.equal(state.expeditions[0].readyAt,901000)
  assert.deepEqual(normalizeGameState(state).expeditions,state.expeditions)
  assert.equal(gameReducer(state,{...action,payload:{...action.payload,expeditionId:'15-faint-tidal-shard'}}),state)
  const claim={type:'expedition/claim-preview',payload:{id:state.expeditions[0].id,now:900000}}
  assert.equal(gameReducer(state,claim),state)
  assert.deepEqual(gameReducer(state,{...claim,payload:{...claim.payload,now:901000}}).expeditions,[])
})
