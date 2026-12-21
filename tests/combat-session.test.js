import { test } from 'node:test'
import assert from 'node:assert/strict'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { advanceCombatSession, createCombatSession, createRosterEncounter, summarizeCombat } from '../src/game/combat/battleSession.js'

const teamIds = [demoHeroes[0].id, null, demoHeroes[1].id, demoHeroes[2].id, demoHeroes[3].id]
const stage = { stage: 2, enemiesPerWave: 2, waves: 3 }
const create = () => createRosterEncounter({ roster: demoHeroes, teamIds, stage, seed: 123 })

test('encounter uses authored wave counts, distinct opposing creatures and exact formation slots', () => {
  const session = create()
  assert.equal(session.waves.length, 3)
  assert.deepEqual(session.allies.map(unit => unit.position), ['F1','B1','B2','B3'])
  for (const wave of session.waves) {
    assert.equal(wave.length, 2)
    assert.equal(new Set(wave.map(unit => unit.hero.id)).size, 2)
    assert.ok(wave.every(unit => unit.hero.classification === 'Regular'))
  }
  const sandbox = createRosterEncounter({ roster: demoHeroes, teamIds, stage, sandbox: true })
  assert.equal(sandbox.waves.length, 1)
  assert.equal(sandbox.waves[0].length, 5)
})

test('step is deterministic, immutable and provides real damage feedback', () => {
  const session = create()
  const original = JSON.stringify(session)
  let a = session
  let b = create()
  for (let i=0;i<30;i++) { a = advanceCombatSession(a); b = advanceCombatSession(b) }
  assert.deepEqual(a,b)
  assert.equal(JSON.stringify(session),original)
  assert.ok(summarizeCombat(a).damage > 0)
  assert.ok(a.battle.log.some(event => event.type === 'skill' && event.targetIds.length))
})

test('wave progression carries HP and gauge, removes fallen allies, and only wins after final wave', () => {
  const hero = demoHeroes[0]
  const ally = { hero, id:'ally:tessa', currentHealth:500, gauge:40 }
  const foe = id => ({ id, stats:{health:1,speed:1,defence:0} })
  let state = createCombatSession({allies:[ally,{ hero, id:'fallen', currentHealth:0 }],waves:[[foe('one')],[foe('two')]]})
  state = advanceCombatSession(state)
  assert.equal(state.battle.status,'victory')
  assert.equal(state.status,'ongoing')
  const hp = state.battle.units[0].health
  const gauge = state.battle.units[0].gauge
  state = advanceCombatSession(state)
  assert.equal(state.waveIndex,1)
  assert.equal(state.battle.units[0].health,hp)
  assert.equal(state.battle.units[0].gauge,gauge)
  assert.ok(!state.battle.units.some(unit => unit.id === 'fallen'))
  state = advanceCombatSession(state)
  assert.equal(state.status,'victory')
  assert.equal(summarizeCombat(state).damage,2)
  assert.equal(advanceCombatSession(state),state)
})

test('action limit terminates a stalled fight without a victory', () => {
  const state = createCombatSession({allies:[{id:'a'}],waves:[[{id:'b'}]],maximumActions:1})
  assert.equal(advanceCombatSession(state).status,'timeout')
})
