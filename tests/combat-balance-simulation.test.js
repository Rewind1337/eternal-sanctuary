import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runCombatBalanceSimulation } from '../scripts/combat-balance-simulation.js'

const results = runCombatBalanceSimulation()

function findResult(formationId, patternId) {
  const result = results.find(item => item.formationId === formationId && item.patternId === patternId)
  assert.ok(result, 'Missing comparison result: ' + formationId + ' / ' + patternId)
  return result
}

test('balance comparison covers every pattern, formation and team-size combination', () => {
  assert.equal(results.length, 25)
  for (const result of results) {
    assert.equal(result.byTeamSize[1].actions, 1)
    assert.equal(result.byTeamSize[3].actions, 3)
    assert.equal(result.byTeamSize[5].actions, 5)
    assert.ok(result.byTeamSize[1].totalDamage > 0)
  }
})

test('frontline protection prevents a two-target skill from reaching the Back Row early', () => {
  const result = findResult('front-one-three-back', 'two-target')
  assert.equal(result.byTeamSize[1].targetsPerAction, 1)
  assert.equal(result.byTeamSize[1].totalDamage, 70)
})

test('full formation compares the intended single, two-target, adjacent, bounce and AoE outputs', () => {
  assert.deepEqual(
    ['single', 'two-target', 'adjacent', 'bounce', 'all-enemies'].map(pattern => {
      const row = findResult('compact-five', pattern).byTeamSize[1]
      return { pattern, targets: row.targetsPerAction, damage: row.totalDamage }
    }),
    [
      { pattern: 'single', targets: 1, damage: 153 },
      { pattern: 'two-target', targets: 2, damage: 140 },
      { pattern: 'adjacent', targets: 4, damage: 187 },
      { pattern: 'bounce', targets: 3, damage: 230 },
      { pattern: 'all-enemies', targets: 5, damage: 365 },
    ]
  )
})

test('full-team damage scales with the number of one-action test actors', () => {
  const result = findResult('compact-five', 'all-enemies')
  assert.equal(result.byTeamSize[1].totalDamage, 365)
  assert.equal(result.byTeamSize[3].totalDamage, 1095)
  assert.equal(result.byTeamSize[5].totalDamage, 1825)
})

test('backline-only formation allows the two-target pattern to hit two units', () => {
  const result = findResult('backline-three', 'two-target')
  assert.equal(result.byTeamSize[1].targetsPerAction, 2)
  assert.equal(result.byTeamSize[1].totalDamage, 140)
})
