import test from 'node:test'
import assert from 'node:assert/strict'
import { unlockedFormationSlots, restrictFormation } from '../src/game/data/formationUnlocks.js'
import { createPlaygroundScenario } from '../src/game/state/playgroundTools.js'
import reducer from '../src/game/state/gameReducer.js'

test('formation slots unlock sequentially at the approved campaign milestones', () => {
  const state = createPlaygroundScenario('fresh', 1000)
  assert.equal(unlockedFormationSlots(state), 1)
  assert.deepEqual(restrictFormation(state, ['a','b','c','d','e']), ['a',null,null,null,null])
  state.campaign.clearedStages = [5]
  assert.equal(unlockedFormationSlots(state), 2)
  state.campaign.clearedStages.push(10)
  assert.equal(unlockedFormationSlots(state), 3)
  state.campaign.clearedByChapter[4] = [10]
  assert.equal(unlockedFormationSlots(state), 4)
  state.campaign.clearedByChapter[7] = [14]
  assert.equal(unlockedFormationSlots(state), 4)
  state.campaign.clearedByChapter[7].push(15)
  assert.equal(unlockedFormationSlots(state), 5)
})

test('fresh account cannot assign a hero to a locked slot', () => {
  const state = createPlaygroundScenario('fresh', 1000)
  state.heroes.ownedHeroIds = ['tessa']
  const action = { type: 'team/set-slot', payload: { presetId: 'Campaign', slotIndex: 1, heroId: 'tessa' } }
  assert.equal(reducer(state, action), state)
  assert.equal(reducer(state, { ...action, payload: { ...action.payload, slotIndex: 0 } }).teams.presets.Campaign[0], 'tessa')
})
