import { test } from 'node:test'
import assert from 'node:assert/strict'
import { enemyRoster, enemyById, scaleEnemyStats } from '../src/game/data/enemyRoster.js'
import { createBattleState, advanceBattle, getEffectiveStats } from '../src/game/combat/combatEngine.js'
import { createLabConfig, createLabSession, runLabBatch, validateLabConfig } from '../src/game/combat/combatLab.js'

const strike = { name: 'Test strike', scaling: 'Power', targetPattern: 'single', damageCoefficients: [100] }
const dummy = (id, overrides = {}) => ({ id, name: id, stats: { health: 10000, power: 100, defence: 0, speed: 200, criticalRate: 0 }, skills: { basic: strike }, ...overrides })
const creature = (id, overrides = {}) => ({ hero: enemyById.get(id), id, ...overrides })
const advance = state => advanceBattle(state, { rng: () => 0.99 })
const dmg = state => state.log.filter(event => event.type === 'damage' && event.damageKind === 'direct').at(-1)
const bonus = (state, reason) => state.log.filter(event => event.type === 'passive' && event.reason === reason)

test('25 unique identities and exactly 25 Basics, 15 Ultimates, five passives', () => {
  assert.equal(enemyById.size, 25)
  for (const aspect of ['Verdant', 'Tidal', 'Machine', 'Hollow', 'Radiant']) {
    const rows = enemyRoster.filter(enemy => enemy.aspect === aspect)
    assert.deepEqual(rows.map(enemy => enemy.classification), ['Regular','Regular','Elite','Elite','Boss'])
    for (const row of rows) {
      assert.ok(row.skills.basic.name)
      assert.equal(Boolean(row.skills.ultimate), row.classification !== 'Regular')
      assert.equal(Boolean(row.passive), row.classification === 'Boss')
      for (const skill of Object.values(row.skills)) {
        assert.ok(skill.damageCoefficients?.length || skill.support?.length, skill.name)
        assert.ok(skill.presentation.family)
        assert.ok(skill.description)
      }
    }
  }
})

test('each enemy executes every documented active skill through the shared resolver', () => {
  for (const enemy of enemyRoster) {
    for (const [slot, skill] of Object.entries(enemy.skills)) {
      const enemyEntry = creature(enemy.id, { stats: { ...scaleEnemyStats(enemy), speed: 300 }, currentHealth: 200, gauge: slot === 'ultimate' ? 100 : 0 })
      const state = advance(createBattleState({ allies: [dummy('target', { currentHealth: 5000 })], enemies: [enemyEntry] }))
      const event = state.log.find(event => event.type === 'skill')
      assert.equal(event.sourceId, enemy.id)
      assert.equal(event.skillName, skill.name)
      assert.equal(event.skillSlot, slot)
      assert.ok(state.log.some(event => ['damage','healing','shield'].includes(event.type)), skill.name)
    }
  }
})

test('Regular enemies never gain, spend or initialize Ultimate gauge; Elites gain normally', () => {
  const regular = creature('thornsnout', { gauge: 100, stats: { ...scaleEnemyStats(enemyById.get('thornsnout')), speed: 300 } })
  let state = createBattleState({ allies: [dummy('hero')], enemies: [regular] })
  assert.equal(state.units[1].gauge, 0)
  assert.equal(state.units[1].hasUltimateGauge, false)
  state = advance(advance(state))
  assert.equal(state.units[1].gauge, 0)
  assert.ok(!state.log.some(event => event.type === 'gauge' && event.unitId === 'thornsnout'))
  const elite = creature('rootcoil', { stats: { ...scaleEnemyStats(enemyById.get('rootcoil')), speed: 300 } })
  state = advance(createBattleState({ allies: [dummy('hero')], enemies: [elite] }))
  assert.equal(state.units[1].gauge, 25)
})

test('Shatterpoint reaction still resolves on Regular enemies without inventing gauge loss', () => {
  const jammed = { id: 'Jammed', turns: 2 }
  const actor = dummy('hero', { skills: { basic: { ...strike, status: { id: 'Bleed', chance: 100 } } } })
  const state = advance(createBattleState({ allies: [actor], enemies: [creature('thornsnout', { statuses: [jammed] })] }))
  assert.ok(state.log.some(event => event.type === 'reaction' && event.reaction === 'Shatterpoint'))
  assert.ok(!state.log.some(event => event.type === 'gauge-loss'))
  assert.equal(state.units[1].gauge, 0)
})

test('Ancient Canopy crosses half Health once, adds shield after the hit, never revives', () => {
  const target = creature('elder-wildwood', { stats: { health: 1000, defence: 0, speed: 10 }, currentHealth: 550 })
  const original = createBattleState({ allies: [dummy('hero')], enemies: [target] })
  const first = advance(original)
  assert.equal(original.units[1].health, 550)
  assert.equal(original.units[1].passiveTriggered, false)
  assert.equal(first.units[1].health, 450)
  assert.equal(first.units[1].shield, 150)
  assert.equal(bonus(first, 'Ancient Canopy').length, 1)
  const second = advance(first)
  assert.equal(second.units[1].shield, 50)
  assert.equal(bonus(second, 'Ancient Canopy').length, 1)
  const lethal = advance(createBattleState({ allies: [dummy('hero', { stats: { power: 2000, speed: 200, criticalRate: 0 } })], enemies: [target] }))
  assert.equal(lethal.units[1].health, 0)
  assert.equal(lethal.units[1].shield, 0)
  assert.equal(bonus(lethal, 'Ancient Canopy').length, 0)
})

test('Deepwater Pressure multiplies direct hits against already Soaked targets only', () => {
  const boss = creature('tidevault-kraken', { stats: { ...scaleEnemyStats(enemyById.get('tidevault-kraken')), speed: 300, criticalRate: 0 }, gauge: 100 })
  const plain = advance(createBattleState({ allies: [dummy('hero')], enemies: [boss] }))
  const soaked = advance(createBattleState({ allies: [dummy('hero', { statuses: [{ id: 'Soaked', turns: 2 }] })], enemies: [boss] }))
  assert.equal(dmg(plain).calculation.modifier, 1)
  assert.equal(dmg(soaked).calculation.modifier, 1.2)
})

test('Heavy Plating evaluates 50% threshold per hit and never modifies true DoT', () => {
  const target = creature('iron-foundry', { stats: { health: 1000, defence: 0, speed: 10 }, currentHealth: 550 })
  const actor = dummy('hero', { skills: { basic: { ...strike, targetPattern: 'three-hit-single', damageCoefficients: [100,100,100] } } })
  const state = advance(createBattleState({ allies: [actor], enemies: [target] }))
  assert.deepEqual(state.log.filter(event => event.type === 'damage').map(event => event.amount), [85,100,100])
  const dotBoss = creature('iron-foundry', { stats: { health: 1000, defence: 0, speed: 300 }, statuses: [{ id: 'Hemorrhage', turns: 1 }] })
  const dot = advance(createBattleState({ allies: [dummy('hero')], enemies: [dotBoss] }))
  assert.equal(dot.log.find(event => event.damageKind === 'true-dot').amount, 100)
})

test('Threshold of Nothing adds 15 percentage points only at or below half health', () => {
  const unit = creature('unbound-gate', { stats: { health: 1000, effectResistance: 7 }, currentHealth: 501 })
  const state = createBattleState({ allies: [dummy('hero')], enemies: [unit] })
  assert.equal(getEffectiveStats(state.units[1]).effectResistance, 7)
  assert.equal(getEffectiveStats({ ...state.units[1], health: 500 }).effectResistance, 22)
})

test('Radiant Reconstitution heals once after Ultimate regardless of targets', () => {
  const target = creature('zenith-oculus', { stats: { health: 1000, speed: 300, magic: 60, criticalRate: 0 }, currentHealth: 500, gauge: 100 })
  const state = advance(createBattleState({ allies: [dummy('one'),dummy('two')], enemies: [target] }))
  assert.equal(state.units[2].health, 550)
  assert.equal(bonus(state, 'Radiant Reconstitution').length, 1)
  assert.equal(state.log.filter(event => event.type === 'healing' && event.reason === 'Radiant Reconstitution').length, 1)
})

test('level scaling and encounter multipliers preserve baseline stats and Speed unless authored', () => {
  const enemy = enemyById.get('mossmunch')
  assert.equal(scaleEnemyStats(enemy, 1).health, enemy.health)
  assert.equal(scaleEnemyStats(enemy, 11).health, Math.round(enemy.health * 1.3))
  assert.equal(scaleEnemyStats(enemy, 11).speed, enemy.speed)
  assert.equal(scaleEnemyStats(enemy, 1, { health: 2, speed: 1.25 }).health, enemy.health * 2)
  assert.equal(scaleEnemyStats(enemy, 1, { health: 2, speed: 1.25 }).speed, Math.round(enemy.speed * 1.25))
  assert.throws(() => scaleEnemyStats(enemy, 0))
  assert.throws(() => scaleEnemyStats(enemy, 1, { health: -1 }))
})

test('Combat Lab allows repeat creatures, mixed rosters and deterministic standalone Bosses', () => {
  const config = { ...createLabConfig(), runs: 1, creatureLevel: 11, enemy: ['mossmunch','mossmunch','rootcoil','tessa',null] }
  validateLabConfig(config)
  const enemies = createLabSession(config).battle.units.filter(unit => unit.side === 'enemy')
  assert.equal(new Set(enemies.map(unit => unit.id)).size, 4)
  assert.equal(enemies[0].definitionId, 'mossmunch')
  assert.equal(enemies[0].maxHealth, scaleEnemyStats(enemyById.get('mossmunch'),11).health)
  assert.equal(enemies[0].hasUltimateGauge, false)
  for (const boss of enemyRoster.filter(enemy => enemy.classification === 'Boss')) {
    const solo = { ...config, enemy: [boss.id,null,null,null,null] }
    assert.deepEqual(runLabBatch(solo), runLabBatch(solo))
  }
})
