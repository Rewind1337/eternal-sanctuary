import { applyEquipment } from '../data/equipment.js'
import { FORMATION_ORDER } from './combatEngine.js'
import { createCombatSession, advanceCombatSession } from './battleSession.js'
import { demoHeroes } from '../../playground/data/demoHeroes.js'
import { enemyRoster, scaleEnemyStats } from '../data/enemyRoster.js'

export const labRoster = [...demoHeroes, ...enemyRoster]

export const LAB_RUN_COUNTS = [1, 10, 50, 100, 250]
export const LAB_STAT_FIELDS = ['health', 'offence', 'defence', 'speed']
export const LAB_DEFAULT_MODIFIERS = { health: 100, offence: 100, defence: 100, speed: 100 }

export function createLabConfig() {
  const slots = heroes => heroes.map(hero => hero.id)
  return {
    ally: slots(demoHeroes.slice(0, 5)),
    enemy: slots(demoHeroes.slice(5, 10)),
    modifiers: { ally: { ...LAB_DEFAULT_MODIFIERS }, enemy: { ...LAB_DEFAULT_MODIFIERS } },
    seed: 42, runs: 50, maximumActions: 500, creatureLevel: 1,
  }
}

export function validateLabConfig(config, roster = labRoster) {
  const known = new Map(roster.map(unit => [unit.id, unit]))
  for (const side of ['ally', 'enemy']) {
    const slots = config?.[side]
    if (!Array.isArray(slots) || slots.length !== 5) throw Error('Each side needs five formation slots.')
    const selected = slots.filter(id => id !== null)
    if (!selected.length) throw Error('Select at least one combatant on each side.')
    if (selected.some(id => !known.has(id))) throw Error('Unknown combatant in formation.')
    const heroes = selected.filter(id => !known.get(id).classification)
    if (new Set(heroes).size !== heroes.length) throw Error('A hero can only occupy one slot per side.')
    for (const field of LAB_STAT_FIELDS) {
      const percent = config.modifiers?.[side]?.[field]
      if (!Number.isFinite(percent) || percent < 25 || percent > 400) throw Error('Stat modifiers must be between 25% and 400%.')
    }
  }
  const level = config.creatureLevel ?? 1
  if (!Number.isInteger(level) || level < 1 || level > 100) throw Error('Creature test level must be 1–100.')
  if (!Number.isInteger(config.seed) || config.seed < 0 || config.seed > 4294967295) throw Error('Seed must be an unsigned 32-bit integer.')
  if (!LAB_RUN_COUNTS.includes(config.runs)) throw Error('Unsupported simulation count.')
  if (!Number.isInteger(config.maximumActions) || config.maximumActions < 1 || config.maximumActions > 1000) throw Error('Action limit must be between 1 and 1000.')
}

function makeUnits(config, side, roster) {
  const modifiers = config.modifiers[side]
  const scale = (value, field) => Math.round(value * modifiers[field] / 100)
  return config[side].flatMap((id, index) => {
    if (!id) return []
    const hero = roster.find(hero => hero.id === id)
    const stats = hero.classification ? scaleEnemyStats(hero, config.creatureLevel ?? 1) : applyEquipment(hero,config.gearLoadouts?.[id]??[])
    return [{
      id: side + ':' + (hero.classification ? index + ':' : '') + id, hero: hero.classification ? hero : stats, position: FORMATION_ORDER[index],
      stats: {
        ...stats,
        health: scale(stats.health, 'health'),
        power: scale(stats.power, 'offence'), magic: scale(stats.magic, 'offence'), focus: scale(stats.focus, 'offence'),
        defence: scale(stats.defence, 'defence'), speed: scale(stats.speed, 'speed'),
      },
    }]
  })
}

export function createLabSession(config, seed = config.seed, roster = labRoster) {
  validateLabConfig(config, roster)
  return createCombatSession({
    allies: makeUnits(config, 'ally', roster),
    waves: [makeUnits(config, 'enemy', roster)],
    seed, maximumActions: config.maximumActions,
  })
}

function metrics(unit) {
  return { id: unit.id, name: unit.name, side: unit.side, position: unit.position, damage: 0, healthDamage: 0, shieldDamage: 0, received: 0, healing: 0, shielding: 0, basics: 0, ultimates: 0, criticals: 0, hits: 0, reactions: 0, weaponProcs: 0, survived: 0 }
}

const numericFields = ['damage','healthDamage','shieldDamage','received','healing','shielding','basics','ultimates','criticals','hits','reactions','weaponProcs','survived']

// All metrics are derived from actual applied engine events, not predicted damage.
export function summarizeLabBattle(session) {
  const { battle } = session
  const rows = battle.units.map(metrics)
  const byId = new Map(rows.map(row => [row.id, row]))
  const damageBySide = { ally: 0, enemy: 0 }
  const unattributed = { ally: 0, enemy: 0 }
  for (const event of battle.log) {
    const source = byId.get(event.sourceId)
    const target = byId.get(event.targetId)
    if (event.type === 'damage') {
      if (target) {
        target.received += event.amount
        const opposingSide = target.side === 'ally' ? 'enemy' : 'ally'
        damageBySide[opposingSide] += event.amount
        if (!source) unattributed[opposingSide] += event.amount
      }
      if (source) {
        source.damage += event.amount
        source.healthDamage += event.healthDamage
        source.shieldDamage += event.shieldDamage
        source.hits++
        if (event.critical) source.criticals++
      }
    } else if (source) {
      if (event.type === 'healing') source.healing += event.amount
      if (event.type === 'shield') source.shielding += event.amount
      if (event.type === 'reaction') source.reactions++
      if (event.type === 'weapon-proc'&&event.success) source.weaponProcs++
      if (event.type === 'skill') source[event.skillSlot === 'ultimate' ? 'ultimates' : 'basics']++
    }
  }
  for (const unit of battle.units) byId.get(unit.id).survived = Number(unit.health > 0)
  return { rows, damageBySide, unattributed }
}

export function runLabBatch(config, { roster = labRoster, onProgress } = {}) {
  validateLabConfig(config, roster)
  const outcomes = { victory: 0, defeat: 0, draw: 0, timeout: 0 }
  const sides = { ally: { damage: 0, unattributed: 0 }, enemy: { damage: 0, unattributed: 0 } }
  let totals
  let first
  let actions = 0
  let time = 0
  let shortest = Infinity
  let longest = 0
  for (let index = 0; index < config.runs; index++) {
    let session = createLabSession(config, (config.seed + index) >>> 0, roster)
    while (session.status === 'ongoing') session = advanceCombatSession(session)
    outcomes[session.status]++
    actions += session.battle.actionCount
    time += session.battle.currentTime
    shortest = Math.min(shortest, session.battle.actionCount)
    longest = Math.max(longest, session.battle.actionCount)
    const report = summarizeLabBattle(session)
    if (!totals) totals = report.rows.map(row => ({ ...row }))
    else report.rows.forEach((row, i) => { for (const field of numericFields) totals[i][field] += row[field] })
    for (const side of ['ally','enemy']) {
      sides[side].damage += report.damageBySide[side]
      sides[side].unattributed += report.unattributed[side]
    }
    if (!first) first = { status: session.status, seed: session.seed, units: session.battle.units, events: session.battle.log, actionCount: session.battle.actionCount }
    if ((index + 1) % 10 === 0 || index + 1 === config.runs) onProgress?.(index + 1, config.runs)
  }
  const average = totals.map(row => ({ ...row, ...Object.fromEntries(numericFields.map(field => [field, row[field] / config.runs])),
    critRate: row.hits ? row.criticals / row.hits : 0 }))
  return {
    config: structuredClone(config), outcomes, average, runs: config.runs, meanActions: actions / config.runs, meanTime: time / config.runs, shortest, longest, first,
    sides: Object.fromEntries(Object.entries(sides).map(([side, row]) => [side, { damage: row.damage / config.runs, unattributed: row.unattributed / config.runs }])),
  }
}
