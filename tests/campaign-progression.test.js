import { test } from 'node:test'
import assert from 'node:assert/strict'
import { campaignChapters, demoHarbourActivities, chapterAvailable } from '../src/playground/data/demoHarbourActivities.js'
import { createEncounterWaves } from '../src/game/combat/battleSession.js'
import { economy } from '../src/game/data/prototypeEconomy.js'

test('Chapter 1 ramps from one to three opponents at stages 4 and 8', () => {
  const expected = [1,1,1,2,2,2,2,3,3,3]
  assert.deepEqual(demoHarbourActivities.campaignStages.map(s => s.enemiesPerWave), expected)
  assert.deepEqual(campaignChapters[0].stages.map(s => s.enemiesPerWave), expected)
  for (const stage of campaignChapters[0].stages) {
    const waves = createEncounterWaves({...stage, chapter: campaignChapters[0]})
    assert.deepEqual(waves.map(w => w.length), Array(1).fill(expected[stage.stage-1]))
    assert.equal(waves.flat().filter(unit => unit.hero.classification === 'Elite').length, stage.stage % 5 === 0 ? 1 : 0)
  }
})

test('prototype chapter order, capacity, availability and campaign XP remain consistent', () => {
  assert.deepEqual(campaignChapters.map(c => c.aspect), ['Verdant','Machine','Tidal','Hollow','Radiant','Verdant','Machine','Tidal','Hollow','Radiant'])
  assert.deepEqual(campaignChapters.map(c => c.stages.length), [10,10,10,10,10,15,15,15,15,15])
  assert.equal(campaignChapters.flatMap(c => c.stages).length,125)
  for (const chapter of campaignChapters) {
    for (const stage of chapter.stages) {
      assert.equal(stage.waves,Math.min(chapter.number,3))
      assert.equal(stage.boss,stage.stage%5===0)
      if (chapter.number >= 6) assert.equal(stage.enemiesPerWave,5)
    }
  }
  assert.equal(chapterAvailable({clearedStages:[]},2),false)
  assert.equal(chapterAvailable({clearedStages:[1,2,3,4,5,6,7,8,9,10]},2),true)
  assert.equal(economy.accountStageXp,10)
})

test('all sanctuary buildings have real workspace assignments, with bidirectional expedition exclusion', async () => {
  const { buildingWorkspaceDefinitions, workspaceDefinitionFor, preferredWorkplaceRole } = await import('../src/game/data/buildingWorkspaces.js')
  const { createInitialGameState } = await import('../src/game/state/initialGameState.js')
  const { default: reducer } = await import('../src/game/state/gameReducer.js')
  const { demoHeroes } = await import('../src/playground/data/demoHeroes.js')
  const { forgeDustRate } = await import('../src/game/data/forgeProduction.js')
  const { createPlaygroundScenario } = await import('../src/game/state/playgroundTools.js')
  const state = createInitialGameState(1000)
  assert.deepEqual(state.sanctuary.buildings.map(b => b.buildingId).sort(), [...new Set(buildingWorkspaceDefinitions.map(d => d.buildingId))].sort())
  for (const building of state.sanctuary.buildings) {
    assert.ok(workspaceDefinitionFor(building.buildingId))
    assert.equal(building.workspaces.length,1)
  }
  const hero = demoHeroes.find(h=>preferredWorkplaceRole(h,'Forge / Armory'))
  assert.ok(hero)
  const owned = {...state, heroes:{...state.heroes,ownedHeroIds:[...state.heroes.ownedHeroIds,hero.id]}}
  const assigned = reducer(owned,{type:'sanctuary/assign-hero',payload:{buildingId:'forge',workspaceId:'forge-workspace-1',heroId:hero.id}})
  assert.equal(forgeDustRate(assigned),0.75)
  assert.equal(forgeDustRate(createPlaygroundScenario('fresh',1000)),0)
  const launch = {type:'expedition/dispatch',payload:{expeditionId:demoHarbourActivities.expeditions[0].id,heroIds:[hero.id],now:1000}}
  assert.equal(reducer(assigned,launch),assigned)
  const dispatched=reducer(owned,launch)
  assert.equal(dispatched.expeditions.length,1)
  assert.equal(reducer(dispatched,{type:'sanctuary/assign-hero',payload:{buildingId:'forge',workspaceId:'forge-workspace-1',heroId:hero.id}}),dispatched)
})

test('first clear grants 10 Account XP and five Building Supplies only once', async () => {
  const { createInitialGameState } = await import('../src/game/state/initialGameState.js')
  const { default: reducer } = await import('../src/game/state/gameReducer.js')
  const base=createInitialGameState(1000)
  const state={...base,campaign:{...base.campaign,clearedStages:[],maxUnlockedStage:1}}
  const action={type:'campaign/clear-stage',payload:{chapter:1,stage:1,seed:123}}
  const first=reducer(state,action)
  assert.equal(first.account.experience-state.account.experience,10)
  assert.equal(first.resources.buildingSupplies-state.resources.buildingSupplies,5)
  const repeat=reducer(first,action)
  assert.equal(repeat,first)
  assert.equal(repeat.resources.buildingSupplies,first.resources.buildingSupplies)
})
