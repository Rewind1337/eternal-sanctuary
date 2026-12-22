import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { getResource } from '../src/data/resources.js'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
import { normalizeGameState } from '../src/game/state/saveService.js'

test('Starseals are a distinct zero-initialized currency with bundled artwork and legacy save support', () => {
  const item = getResource('starseal')
  assert.equal(item.name, 'Starseals')
  assert.equal(item.category, 'currency')
  assert.equal(item.sprite, 'resources:starseal')
  assert.ok(existsSync(new URL('../src/assets/resources/starseal.webp', import.meta.url)))
  const state = createInitialGameState(1000)
  assert.equal(state.resources.starseal, 0)
  const legacy = {...state, resources:{...state.resources}}
  delete legacy.resources.starseal
  assert.equal(normalizeGameState(legacy).resources.starseal, 0)
  assert.equal(normalizeGameState({...state, resources:{...state.resources, starseal:17}}).resources.starseal, 17)
})
