import test from 'node:test'
import assert from 'node:assert/strict'
import { campaignChapters, demoHarbourActivities } from '../src/playground/data/demoHarbourActivities.js'
import { createEncounterWaves } from '../src/game/combat/battleSession.js'

test('campaign waves increase by chapter and cap at three', () => {
  for (const chapter of campaignChapters) {
    for (const stage of chapter.stages) {
      const expected = Math.min(chapter.number, 3)
      assert.equal(stage.waves, expected)
      const waves = createEncounterWaves({ ...stage, chapter })
      assert.equal(waves.length, expected)
      assert.ok(waves.every(wave => wave.length === stage.enemiesPerWave))
    }
  }
  assert.ok(demoHarbourActivities.campaignStages.every(stage => stage.waves === 1))
})
