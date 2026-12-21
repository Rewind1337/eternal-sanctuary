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
  assert.equal(next.heroes.experience.tessa,25)
  assert.equal(normalizeGameState(next).heroes.experience.tessa,25)
  assert.equal(gameReducer(next,{type:'hero/use-experience',payload:{heroId:'invalid',resource:'experienceTome'}}),next)
})
test('campaign records owned participation only once per clear', () => {
  const state=createInitialGameState()
  const action={type:'campaign/clear-stage',payload:{stage:2,teamIds:['tessa','tessa','invalid']}}
  const next=gameReducer(state,action)
  assert.deepEqual(next.campaign.heroUsage,{tessa:1})
  assert.deepEqual(normalizeGameState(next).campaign.heroUsage,{tessa:1})
  assert.equal(gameReducer(next,action),next)
})
test('all ten campaign stages share three valid preview waves',()=>{
  for(const entry of demoHarbourActivities.campaignStages){
    const waves=createEncounterWaves({...entry,chapter:demoHarbourActivities.chapter})
    assert.equal(waves.length,3)
    for(const wave of waves) assert.equal(new Set(wave.map(unit=>unit.position)).size,wave.length)
    if(entry.stage%5===0) assert.equal(waves[2][0].hero.classification,'Elite')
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
