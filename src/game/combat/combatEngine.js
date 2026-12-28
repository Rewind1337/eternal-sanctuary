import { aspectStatKeys } from '../data/equipment.js'
import { getHeroSkillDefinition } from './heroSkillData.js'

export const FORMATION_ORDER = ['F1', 'F2', 'B1', 'B2', 'B3']

export const FORMATION_ADJACENCY = {
  F1: ['F2', 'B1', 'B2'],
  F2: ['F1', 'B2', 'B3'],
  B1: ['B2', 'F1'],
  B2: ['B1', 'B3', 'F1', 'F2'],
  B3: ['B2', 'F2'],
}

export const ASPECT_MATCHUPS = {
  Verdant: { Tidal: 1.5, Machine: 0.75 },
  Tidal: { Machine: 1.5, Verdant: 0.75 },
  Machine: { Verdant: 1.5, Tidal: 0.75 },
  Hollow: { Radiant: 1.5 },
  Radiant: { Hollow: 1.5 },
}

export const DEFAULT_BASE_ACTION_INTERVAL = 10000

const PRIMARY_STATUSES = ['Rooted', 'Soaked', 'Jammed', 'Unravelled', 'Soulmarked', 'Bleed']
const ALLY_PATTERNS = new Set(['all-allies', 'lowest-health-ally', 'random-ally', 'self'])

export const REACTION_NAMES = Object.freeze({
  'Rooted+Soaked': 'Mirebloom',
  'Jammed+Rooted': 'Rootbreaker',
  'Rooted+Unravelled': 'Nightbloom',
  'Rooted+Soulmarked': 'Soulbloom',
  'Jammed+Soaked': 'Corrosion',
  'Soaked+Unravelled': 'Black Tide',
  'Soaked+Soulmarked': 'Soultide',
  'Jammed+Unravelled': 'Overdrive',
  'Jammed+Soulmarked': 'Soulforge',
  'Soulmarked+Unravelled': 'Eclipse',
  'Bleed+Rooted': 'Splinterburst',
  'Bleed+Soaked': 'Breaker Wave',
  'Bleed+Jammed': 'Shatterpoint',
  'Bleed+Unravelled': 'Nullstrike',
  'Bleed+Soulmarked': 'Last Rite',
  'Rooted+Rooted': 'Verdant Renewal',
  'Soaked+Soaked': 'Rising Tide',
  'Jammed+Jammed': 'Reinforced Circuit',
  'Unravelled+Unravelled': 'Veil Alignment',
  'Soulmarked+Soulmarked': "Dawn's Favor",
  'Bleed+Bleed': 'Hemorrhage',
})

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value))
}

function getStatus(unit, id) {
  return unit.statuses.find(status => status.id === id && status.turnsRemaining > 0) ?? null
}

function hasStatus(unit, id) {
  return Boolean(getStatus(unit, id))
}

function isAlive(unit) {
  return unit.health > 0
}

function isBuff(status) {
  return status.category === 'buff'
}

function isPrimaryStatus(id) {
  return PRIMARY_STATUSES.includes(id)
}

function sortByFormation(units) {
  return [...units].sort((a, b) => {
    const aPosition = FORMATION_ORDER.indexOf(a.position)
    const bPosition = FORMATION_ORDER.indexOf(b.position)
    const aRank = aPosition < 0 ? FORMATION_ORDER.length : aPosition
    const bRank = bPosition < 0 ? FORMATION_ORDER.length : bPosition
    return aRank - bRank || a.order - b.order
  })
}

function statusEffects(unit) {
  return unit.statuses.reduce((effects, status) => {
    if (status.turnsRemaining <= 0 || !status.effects) return effects
    for (const [key, value] of Object.entries(status.effects)) {
      if (key.endsWith('Multiplier')) effects[key] = (effects[key] ?? 1) * value
      else if (typeof value === 'number') effects[key] = (effects[key] ?? 0) + value
      else if (typeof value === 'boolean') effects[key] = effects[key] || value
    }
    return effects
  }, {})
}

export function getEffectiveStats(unit) {
  const effects = statusEffects(unit)
  const passiveResistance = unit.passive?.type === 'effect-resistance' && unit.health <= unit.maxHealth * unit.passive.healthAtOrBelowPercent / 100 ? unit.passive.bonus : 0
  const speed = unit.stats.speed
    * (hasStatus(unit, 'Rooted') ? 0.9 : 1)
    * (effects.speedMultiplier ?? 1)
  const defence = unit.stats.defence
    * (hasStatus(unit, 'Soaked') ? 0.9 : 1)
    * (effects.defenceMultiplier ?? 1)
  return {
    ...unit.stats,
    speed,
    defence,
    criticalRate: clamp(unit.stats.criticalRate + (effects.criticalRateModifier ?? 0), 0, 100),
    effectAccuracy: unit.stats.effectAccuracy + (effects.effectAccuracyBonus ?? 0),
    effectResistance: unit.stats.effectResistance
      - (hasStatus(unit, 'Unravelled') ? 20 : 0)
      + (effects.effectResistanceModifier ?? 0) + passiveResistance,
    damageDealtMultiplier: effects.damageDealtMultiplier ?? 1,
    damageTakenMultiplier: effects.damageTakenMultiplier ?? 1,
    damageToShieldRatio: effects.damageToShieldRatio ?? 0,
    lifeLeechBonus: effects.lifeLeechBonus ?? 0,
    buffBlocked: Boolean(effects.buffBlocked),
  }
}

function normalizeUnit(entry, side, index, baseActionInterval) {
  const hero = entry.hero ?? entry
  const sourceStats = entry.stats ?? hero.stats ?? hero
  const maxHealth = Math.max(1, Number(sourceStats.maxHealth ?? sourceStats.health ?? 1000))
  const stats = {
    power: Number(sourceStats.power ?? 30),
    magic: Number(sourceStats.magic ?? 30),
    focus: Number(sourceStats.focus ?? 30),
    health: maxHealth,
    defence: Number(sourceStats.defence ?? 50),
    speed: Math.max(1, Number(sourceStats.speed ?? 100)),
    criticalRate: Number(sourceStats.criticalRate ?? 10),
    criticalDamage: Number(sourceStats.criticalDamage ?? 150),
    effectAccuracy: Number(sourceStats.effectAccuracy ?? 0),
    effectResistance: Number(sourceStats.effectResistance ?? 0),
    lifeLeech: Number(sourceStats.lifeLeech ?? 0),
    ...Object.fromEntries(aspectStatKeys.map(key=>[key,Number(sourceStats[key]??0)])),
  }
  const suppliedSkills = entry.skills ?? hero.skills ?? null
  const basicSkill = suppliedSkills?.basic ?? (hero.basicSkill ? getHeroSkillDefinition(hero, 'basic') : null)
  const ultimateSkill = suppliedSkills?.ultimate ?? (hero.ultimateSkill ? getHeroSkillDefinition(hero, 'ultimate') : null)
  const position = entry.position ?? FORMATION_ORDER[index % FORMATION_ORDER.length]
  const classification = entry.classification ?? hero.classification ?? null
  const hasUltimateGauge = classification !== 'Regular' && (entry.hasUltimateGauge ?? hero.hasUltimateGauge ?? true)
  return {
    id: String(entry.id ?? hero.id ?? side + '-' + index),
    definitionId: entry.definitionId ?? hero.id ?? null,
    classification,
    level: entry.level ?? hero.level ?? 1,
    hasUltimateGauge,
    gaugeMultiplier: entry.gaugeMultiplier ?? hero.gaugeMultiplier ?? 1,
    statusDurationBonus: entry.statusDurationBonus ?? hero.statusDurationBonus ?? 0,
    passive: entry.passive ?? hero.passive ?? null,
    weaponEffect: entry.weaponEffect ?? hero.weaponEffect ?? null,
    weaponShields: { ...entry.weaponShields },
    passiveTriggered: false,
    name: entry.name ?? hero.name ?? 'Unknown unit',
    side,
    position,
    order: index,
    aspect: entry.aspect ?? hero.aspect ?? 'Neutral',
    rank: entry.rank ?? hero.rank ?? null,
    stats,
    maxHealth,
    health: clamp(Number(entry.currentHealth ?? maxHealth), 0, maxHealth),
    shield: Math.max(0, Number(entry.shield ?? 0)),
    gauge: hasUltimateGauge ? clamp(Number(entry.gauge ?? 0), 0, 100) : 0,
    ultimateThreshold: clamp(Number(entry.ultimateThreshold ?? 100), 1, 100),
    statuses: (entry.statuses ?? []).map(status => ({
      ...status,
      category: status.category ?? 'debuff',
      turnsRemaining: status.turnsRemaining ?? status.turns ?? 1,
      appliedAtAction: status.appliedAtAction ?? -1,
      effects: status.effects ? { ...status.effects } : undefined,
    })),
    basicSkill,
    ultimateSkill: hasUltimateGauge ? ultimateSkill : null,
    nextActionAt: baseActionInterval / stats.speed,
  }
}

function appendEvent(state, event) {
  state.log.push({ action: state.actionCount, time: state.currentTime, ...event })
}

function getTeam(state, side) {
  return state.units.filter(unit => unit.side === side)
}

function getOpposingSide(side) {
  return side === 'ally' ? 'enemy' : 'ally'
}

function getLivingTeam(state, side) {
  return getTeam(state, side).filter(isAlive)
}

function getLowestHealthUnit(units) {
  return [...units].sort((a, b) => a.health - b.health || a.order - b.order)[0] ?? null
}

function getEligibleEnemyTargets(actor, state, bypassFrontline = false) {
  const enemies = getLivingTeam(state, getOpposingSide(actor.side))
  const livingFront = enemies.filter(unit => unit.position === 'F1' || unit.position === 'F2')
  if (!bypassFrontline && livingFront.length > 0) return sortByFormation(livingFront)
  return sortByFormation(enemies)
}

function randomSelection(units, count, rng) {
  const pool = [...units]
  const selected = []
  while (pool.length && selected.length < count) {
    const index = clamp(Math.floor(rng() * pool.length), 0, pool.length - 1)
    selected.push(pool.splice(index, 1)[0])
  }
  return selected
}

export function resolveEnemyTargets(actor, state, pattern, options = {}) {
  const rng = options.rng ?? Math.random
  const eligible = getEligibleEnemyTargets(actor, state, Boolean(options.bypassFrontline))
  if (!eligible.length) return []

  if (pattern === 'all-enemies' || pattern === 'two-hit-all-enemies' || pattern === 'three-hit-all-enemies') {
    return sortByFormation(getLivingTeam(state, getOpposingSide(actor.side)))
  }
  if (pattern === 'lowest-health-enemy') return [getLowestHealthUnit(eligible)]
  if (pattern === 'random-one') return randomSelection(eligible, 1, rng)
  if (pattern === 'random-two') return randomSelection(eligible, 2, rng)
  if (pattern === 'random-three') return randomSelection(eligible, 3, rng)
  if (pattern === 'random-four') return randomSelection(eligible, 4, rng)

  const primary = eligible.find(unit => unit.id === options.targetId) ?? eligible[0]
  if (pattern === 'adjacent') {
    const adjacentPositions = FORMATION_ADJACENCY[primary.position] ?? []
    const adjacent = sortByFormation(getLivingTeam(state, getOpposingSide(actor.side))
      .filter(unit => unit.id !== primary.id && adjacentPositions.includes(unit.position)))
    return [primary, ...adjacent]
  }
  if (pattern === 'bounce-one') return [primary]
  if (pattern === 'bounce-two' || pattern === 'bounce-three') {
    const maximum = pattern === 'bounce-two' ? 2 : 3
    const others = sortByFormation(getLivingTeam(state, getOpposingSide(actor.side))
      .filter(unit => unit.id !== primary.id))
    return [primary, ...others.slice(0, maximum - 1)]
  }
  return [primary]
}

function resolveAllyTargets(actor, state, pattern, rng) {
  const allies = sortByFormation(getLivingTeam(state, actor.side))
  if (pattern === 'self') return [actor].filter(isAlive)
  if (pattern === 'all-allies') return allies
  if (pattern === 'lowest-health-ally') return [getLowestHealthUnit(allies)].filter(Boolean)
  if (pattern === 'random-ally') return randomSelection(allies, 1, rng)
  return []
}

function getAspectMultiplier(sourceAspect, targetAspect) {
  return ASPECT_MATCHUPS[sourceAspect]?.[targetAspect] ?? 1
}

function getEffectiveDefence(unit) {
  return getEffectiveStats(unit).defence
}

function consumeShield(target,amount) {
  const ordinary=Math.max(0,target.shield-Object.values(target.weaponShields).reduce((a,b)=>a+b,0))
  let remaining=Math.max(0,amount-ordinary)
  for(const key of Object.keys(target.weaponShields)){
    const consumed=Math.min(remaining,target.weaponShields[key])
    target.weaponShields[key]-=consumed;remaining-=consumed
    if(!target.weaponShields[key])delete target.weaponShields[key]
  }
  target.shield-=amount
}
function applyDamage(state, source, target, amount, options = {}) {
  if (!isAlive(target) || amount <= 0) return { totalDamage: 0, shieldDamage: 0, healthDamage: 0, critical: false }
  const actual = Math.max(0, Math.round(amount))
  if (actual === 0) return { totalDamage: 0, shieldDamage: 0, healthDamage: 0, critical: false }
  const previousHealth = target.health
  const bypassShield = Boolean(options.bypassShield)
  const shieldDamage = bypassShield ? 0 : Math.min(target.shield, actual)
  if (!bypassShield) consumeShield(target,shieldDamage)
  const healthDamage = Math.min(target.health, bypassShield ? actual : actual - shieldDamage)
  target.health = Math.max(0, target.health - healthDamage)
  if (!isAlive(target)) target.statuses = []
  const totalDamage = shieldDamage + healthDamage
  appendEvent(state, {
    type: 'damage',
    sourceId: source?.id ?? null,
    targetId: target.id,
    amount: totalDamage,
    shieldDamage,
    healthDamage,
    damageKind: options.kind ?? 'direct',
    critical: Boolean(options.critical),
    ...(options.calculation ? { calculation: options.calculation } : {}),
  })
  const passive = target.passive
  if (passive?.type === 'shield-on-health-crossing' && !target.passiveTriggered && isAlive(target)
      && previousHealth > target.maxHealth * passive.thresholdPercent / 100
      && target.health <= target.maxHealth * passive.thresholdPercent / 100) {
    target.passiveTriggered = true
    appendEvent(state, { type: 'passive', sourceId: target.id, targetId: target.id, reason: passive.name })
    addShield(state, target, target, target.maxHealth * passive.maxHealthPercent / 100, passive.name)
  }
  return { totalDamage, shieldDamage, healthDamage, critical: Boolean(options.critical) }
}

function calculateDamage(source, target, coefficient, options, rng) {
  const scaling = options.scaling ?? 'power'
  const scalingValue = source?.stats?.[scaling.toLowerCase()] ?? 0
  const defence = Math.max(0, getEffectiveDefence(target) * (1 - (options.ignoreDefencePercent ?? 0)))
  const defenceMultiplier = options.trueDamage ? 1 : 100 / (100 + defence)
  const aspectMultiplier = options.ignoreAspect ? 1 : getAspectMultiplier(source?.aspect, target.aspect)
  const sourceEffects = source ? getEffectiveStats(source) : { damageDealtMultiplier: 1 }
  const targetEffects = getEffectiveStats(target)
  const dealtPassive = source?.passive
  const takenPassive = target.passive
  const outgoing = options.direct && dealtPassive?.type === 'direct-damage-dealt'
    && hasStatus(target, dealtPassive.targetStatus) ? dealtPassive.multiplier : 1
  const incoming = options.direct && takenPassive?.type === 'direct-damage-taken'
    && target.health > target.maxHealth * takenPassive.healthAbovePercent / 100 ? takenPassive.multiplier : 1
  const modifier = outgoing * incoming * (sourceEffects.damageDealtMultiplier ?? 1)
    * (targetEffects.damageTakenMultiplier ?? 1)
    * (options.bonusMultiplier ?? 1)
  const aspectKey=source?.aspect?.toLowerCase()
  const aspectStatMultiplier=options.ignoreAspect||options.trueDamage?1:Math.max(0,1+(sourceEffects[aspectKey+'Damage']??0)/100)*(1-clamp(targetEffects[aspectKey+'DamageReduction']??0,0,75)/100)
  const raw = options.rawAmount ?? scalingValue * (coefficient / 100)
  const canCrit = options.canCrit !== false && !options.trueDamage
  const critical = canCrit && rng() < (source ? sourceEffects.criticalRate / 100 : 0)
  const criticalMultiplier = critical ? sourceEffects.criticalDamage / 100 : 1
  const amount = options.trueDamage
    ? raw
    : raw * defenceMultiplier * aspectMultiplier * aspectStatMultiplier * modifier * criticalMultiplier
  return { amount, critical, aspectMultiplier, aspectStatMultiplier, defenceMultiplier, coefficient, scaling, scalingValue, raw, defence, modifier, criticalMultiplier }
}

function healUnit(state, source, target, amount, reason = 'heal') {
  if (!isAlive(target) || amount <= 0) return 0
  const actual = Math.min(target.maxHealth - target.health, Math.max(0, Math.round(amount)))
  target.health += actual
  if (actual > 0) appendEvent(state, { type: 'healing', sourceId: source?.id ?? null, targetId: target.id, amount: actual, reason })
  return actual
}

function addShield(state, source, target, amount, reason = 'shield') {
  if (!isAlive(target) || amount <= 0) return 0
  const actual = Math.max(0, Math.round(amount))
  target.shield += actual
  if (actual > 0) appendEvent(state, { type: 'shield', sourceId: source?.id ?? null, targetId: target.id, amount: actual, reason })
  return actual
}

function grantGauge(state, unit, amount, reason) {
  if (!unit.hasUltimateGauge || !isAlive(unit) || amount <= 0) return 0
  const adjusted = amount * (unit.gaugeMultiplier ?? 1) * (hasStatus(unit, 'Jammed') ? 0.5 : 1)
  const gained = Math.min(100 - unit.gauge, adjusted)
  unit.gauge += gained
  if (gained > 0) appendEvent(state, { type: 'gauge', unitId: unit.id, amount: gained, reason })
  return gained
}

function removeStatus(unit, status) {
  const index = unit.statuses.indexOf(status)
  if (index >= 0) unit.statuses.splice(index, 1)
}

function reschedulePendingActionForSpeedChange(state, unit, previousSpeed) {
  const nextSpeed = getEffectiveStats(unit).speed
  if (!(previousSpeed > 0) || !(nextSpeed > 0) || unit.nextActionAt <= state.currentTime) return
  const remainingTime = unit.nextActionAt - state.currentTime
  unit.nextActionAt = state.currentTime + remainingTime * previousSpeed / nextSpeed
}

function addTemporaryStatus(state, target, id, category, turns, effects = {}) {
  if (!isAlive(target) || getEffectiveStats(target).buffBlocked && category === 'buff') return false
  const previousSpeed = getEffectiveStats(target).speed
  const existing = getStatus(target, id)
  if (existing) {
    existing.turnsRemaining = Math.max(existing.turnsRemaining, turns)
    existing.effects = { ...existing.effects, ...effects }
    reschedulePendingActionForSpeedChange(state, target, previousSpeed)
    return true
  }
  target.statuses.push({
    id,
    category,
    turnsRemaining: turns,
    effects: { ...effects },
    appliedAtAction: state.actionCount,
    sourceId: null,
    reactionGenerated: true,
  })
  appendEvent(state, { type: 'status', targetId: target.id, statusId: id, category, turns, sourceId: null })
  reschedulePendingActionForSpeedChange(state, target, previousSpeed)
  return true
}

function cleanOneNegativeStatus(state, unit) {
  const status = unit.statuses.find(item => item.category === 'debuff')
  if (!status) return
  removeStatus(unit, status)
  appendEvent(state, { type: 'cleanse', unitId: unit.id, statusId: status.id })
}

function removeOnePositiveBuff(state, unit) {
  const status = unit.statuses.find(isBuff)
  if (!status) return
  removeStatus(unit, status)
  appendEvent(state, { type: 'dispel', unitId: unit.id, statusId: status.id })
}

function copyOnePositiveBuff(state, fromUnit, toUnit) {
  const status = fromUnit.statuses.find(isBuff)
  if (!status || !isAlive(toUnit) || getEffectiveStats(toUnit).buffBlocked) return
  toUnit.statuses.push({
    ...status,
    effects: { ...status.effects },
    appliedAtAction: state.actionCount,
    sourceId: status.sourceId ?? fromUnit.id,
  })
  appendEvent(state, { type: 'buff-copy', sourceId: fromUnit.id, targetId: toUnit.id, statusId: status.id })
}

function reactionDamage(state, actor, target, skill, coefficient, extra = {}, rng) {
  const result = calculateDamage(actor, target, coefficient, {
    scaling: skill.scaling,
    ignoreAspect: true,
    ignoreDefencePercent: extra.ignoreDefencePercent ?? 0,
    bonusMultiplier: extra.bonusMultiplier ?? 1,
    canCrit: true,
  }, rng)
  const applied = applyDamage(state, actor, target, result.amount, { critical: result.critical, kind: 'reaction', calculation: result })
  return applied.totalDamage
}

function resolveReaction(state, actor, target, skill, firstStatus, secondStatus, rng) {
  const pair = [firstStatus.id, secondStatus.id].sort().join('+')
  const reaction = REACTION_NAMES[pair]
  if (!reaction) return
  appendEvent(state, { type: 'reaction', reaction, sourceId: actor.id, targetId: target.id })

  switch (reaction) {
    case 'Mirebloom':
      reactionDamage(state, actor, target, skill, 100, {}, rng)
      break
    case 'Rootbreaker': {
      const removed = Math.min(target.shield, target.maxHealth * 0.25)
      consumeShield(target,removed)
      appendEvent(state, { type: 'shield-break', sourceId: actor.id, targetId: target.id, amount: Math.round(removed) })
      break
    }
    case 'Nightbloom':
      addTemporaryStatus(state, target, 'Nightbloom', 'debuff', 1, { criticalRateModifier: -15 })
      break
    case 'Soulbloom':
      cleanOneNegativeStatus(state, actor)
      break
    case 'Corrosion':
      addTemporaryStatus(state, target, 'Corrosion', 'debuff', 1, { damageDealtMultiplier: 0.8 })
      break
    case 'Black Tide':
      removeOnePositiveBuff(state, target)
      break
    case 'Soultide': {
      addTemporaryStatus(state, actor, 'Soultide', 'buff', 1, { damageToShieldRatio: 0.1 })
      const soultide = getStatus(actor, 'Soultide')
      if (soultide) soultide.targetId = target.id
      break
    }
    case 'Overdrive':
      grantGauge(state, actor, 25, 'Overdrive')
      break
    case 'Soulforge':
      addTemporaryStatus(state, actor, 'Soulforge', 'buff', 1, { defenceMultiplier: 1.2 })
      break
    case 'Eclipse':
      copyOnePositiveBuff(state, target, actor)
      break
    case 'Splinterburst':
      reactionDamage(state, actor, target, skill, 125, { ignoreDefencePercent: 0.25 }, rng)
      break
    case 'Breaker Wave':
      getLivingTeam(state, getOpposingSide(actor.side)).forEach(enemy => {
        reactionDamage(state, actor, enemy, skill, 60, {}, rng)
      })
      break
    case 'Shatterpoint':
      if (target.hasUltimateGauge) {
        const lost = Math.min(30, target.gauge)
        target.gauge -= lost
        if (lost > 0) appendEvent(state, { type: 'gauge-loss', sourceId: actor.id, targetId: target.id, amount: lost, reason: 'Shatterpoint' })
      }
      break
    case 'Nullstrike':
      addTemporaryStatus(state, target, 'Nullstrike', 'debuff', 1, { buffBlocked: true })
      break
    case 'Last Rite': {
      const ally = getLowestHealthUnit(getLivingTeam(state, actor.side))
      if (ally) healUnit(state, actor, ally, actor.stats[skill.scaling.toLowerCase()] * 0.2, reaction)
      break
    }
    case 'Verdant Renewal':
      healUnit(state, actor, actor, actor.maxHealth * 0.1, reaction)
      break
    case 'Rising Tide':
      addTemporaryStatus(state, actor, 'Rising Tide', 'buff', 1, { speedMultiplier: 1.25 })
      break
    case 'Reinforced Circuit':
      addShield(state, actor, actor, actor.maxHealth * 0.1, reaction)
      break
    case 'Veil Alignment':
      addTemporaryStatus(state, actor, 'Veil Alignment', 'buff', 1, { effectAccuracyBonus: 10 })
      break
    case "Dawn's Favor":
      addTemporaryStatus(state, actor, "Dawn's Favor", 'buff', 1, { lifeLeechBonus: 10 })
      break
    case 'Hemorrhage':
      addTemporaryStatus(state, target, 'Hemorrhage', 'debuff', 1, { trueDamage: true })
      break
    default:
      break
  }
}

function applyPrimaryStatus(state, actor, target, incoming, skill, rng) {
  incoming = { ...incoming, turnsRemaining: (incoming.turnsRemaining ?? 1) + (incoming.weaponProc?0:(actor.statusDurationBonus ?? 0)) }
  if (!isAlive(target)) return false
  const chance = incoming.weaponProc || incoming.id === 'Bleed'
    ? 100
    : clamp(incoming.chance + getEffectiveStats(actor).effectAccuracy - getEffectiveStats(target).effectResistance, 0, 100)
  if (chance < 100 && rng() * 100 >= chance) {
    appendEvent(state, { type: 'status-resisted', sourceId: actor.id, targetId: target.id, statusId: incoming.id, chance })
    return false
  }

  if(incoming.id==='Bleed'&&hasStatus(target,'Hemorrhage')){
    appendEvent(state,{type:'reaction',reaction:'Hemorrhage',sourceId:actor.id,targetId:target.id})
    applyDamage(state,actor,target,target.maxHealth*.1,{kind:'reaction',bypassShield:true})
    const hemorrhage=getStatus(target,'Hemorrhage')
    hemorrhage.turnsRemaining=1;hemorrhage.appliedAtAction=state.actionCount;hemorrhage.sourceId=actor.id
    return true
  }
  const existing = target.statuses.filter(status => isPrimaryStatus(status.id) && status.turnsRemaining > 0)
  const match = existing.find(status => REACTION_NAMES[[status.id, incoming.id].sort().join('+')])
  if (match) {
    removeStatus(target, match)
    resolveReaction(state, actor, target, skill, match, incoming, rng)
    return true
  }

  const current = getStatus(target, incoming.id)
  if (current) {
    if (incoming.turnsRemaining > current.turnsRemaining) {
      current.turnsRemaining = incoming.turnsRemaining
      current.appliedAtAction = state.actionCount
      current.sourceId = actor.id
    }
    return true
  }

  const previousSpeed = getEffectiveStats(target).speed
  target.statuses.push({
    id: incoming.id,
    category: 'debuff',
    turnsRemaining: incoming.turnsRemaining ?? 1,
    appliedAtAction: state.actionCount,
    sourceId: actor.id,
    sourceSide: actor.side,
  })
  appendEvent(state, { type: 'status', sourceId: actor.id, targetId: target.id, statusId: incoming.id, category: 'debuff', turns: incoming.turnsRemaining ?? 1 })
  reschedulePendingActionForSpeedChange(state, target, previousSpeed)
  return true
}

function applyLifeLeech(state, actor, target, actualDamage,healthDamage=actualDamage) {
  if (!actualDamage) return
  const marked = hasStatus(target, 'Soulmarked')
  const soultide = getStatus(actor, 'Soultide')
  const soultideApplies = soultide?.targetId === target.id
  const rate=getEffectiveStats(actor)
  const healed=healUnit(state,actor,actor,healthDamage*(rate.lifeLeech??0)/100+(marked?actualDamage*(10+rate.lifeLeechBonus)/100:0),marked?'Soulmarked':'Life Leech')
  const shieldRatio = soultideApplies ? 0.1 : 0
  if (shieldRatio > 0) addShield(state, actor, actor, actualDamage * shieldRatio, 'Soultide')
  if (healed > 0 || shieldRatio > 0) appendEvent(state, { type: 'life-leech', sourceId: actor.id, targetId: target.id, amount: healed, shield: shieldRatio > 0 ? Math.round(actualDamage * shieldRatio) : 0 })
}

function resolveSupport(state, actor, effect, skill, rng) {
  const targets = resolveAllyTargets(actor, state, effect.target ?? 'self', rng)
  if (!targets.length) return

  if (effect.type === 'buff') {
    for (const target of targets) {
      if (getEffectiveStats(target).buffBlocked) continue
      addTemporaryStatus(state, target, effect.id, 'buff', effect.turns ?? 1, effect.effects ?? {})
    }
    return
  }

  for (const target of targets) {
    let amount = effect.maxHealthPercent !== undefined
      ? target.maxHealth * effect.maxHealthPercent / 100
      : actor.stats[(effect.scaling ?? skill.scaling).toLowerCase()] * (effect.coefficient ?? 0) / 100

    if (effect.conditional?.anyEnemyStatus) {
      const anyEnemyHasStatus = getLivingTeam(state, getOpposingSide(actor.side))
        .some(enemy => hasStatus(enemy, effect.conditional.anyEnemyStatus))
      if (anyEnemyHasStatus) amount *= effect.conditional.multiplier ?? 1
    }

    if (effect.type === 'heal') healUnit(state, actor, target, amount, skill.name)
    if (effect.type === 'shield') addShield(state, actor, target, amount, skill.name)
  }
}

function resolveSkillExtras(state, actor, skill, context) {
  if (skill.extra?.selfShieldIfTargetHas) {
    const target = context.targets[0]
    if (target && context.snapshots[target.id]?.has(skill.extra.selfShieldIfTargetHas)) {
      addShield(state, actor, actor, actor.stats[skill.extra.scaling.toLowerCase()] * skill.extra.coefficient / 100, skill.name)
    }
  }

  if (skill.extra?.healLowestAllyIfTargetHas) {
    const target = context.targets[0]
    if (target && context.snapshots[target.id]?.has(skill.extra.healLowestAllyIfTargetHas)) {
      const ally = getLowestHealthUnit(getLivingTeam(state, actor.side))
      if (ally) healUnit(state, actor, ally, actor.stats[skill.extra.scaling.toLowerCase()] * skill.extra.coefficient / 100, skill.name)
    }
  }

  if (skill.healAlliesFromDamage) {
    const target = context.targets[0]
    if (target) {
      const rule = skill.healAlliesFromDamage
      let percent = rule.percent
      if (rule.targetStatus && context.snapshots[target.id]?.has(rule.targetStatus)) percent += rule.bonusPercent ?? 0
      const amount = (context.damageByTarget[target.id] ?? 0) * percent / 100
      getLivingTeam(state, actor.side).forEach(ally => healUnit(state, actor, ally, amount, skill.name))
    }
  }

  if (skill.healAlliesPerMarkedTarget) {
    const rule = skill.healAlliesPerMarkedTarget
    const count = context.targets.filter(target => context.snapshots[target.id]?.has(rule.status)).length
    const amount = actor.stats[rule.scaling.toLowerCase()] * rule.coefficient / 100 * count
    getLivingTeam(state, actor.side).forEach(ally => healUnit(state, actor, ally, amount, skill.name))
  }

  if (skill.healAlliesFromMarkedDamage) {
    const rule = skill.healAlliesFromMarkedDamage
    const amount = context.targets.reduce((total, target) => {
      return context.snapshots[target.id]?.has(rule.status)
        ? total + (context.damageByTarget[target.id] ?? 0)
        : total
    }, 0) * rule.percent / 100
    getLivingTeam(state, actor.side).forEach(ally => healUnit(state, actor, ally, amount, skill.name))
  }

  if (skill.extendStatus) {
    for (const target of context.targets) {
      if (!context.snapshots[target.id]?.has(skill.extendStatus.id)) continue
      const current = getStatus(target, skill.extendStatus.id)
      if (current) current.turnsRemaining += skill.extendStatus.turns
    }
  }
}

function resolveWeaponProc(state,actor,targets,damageByTarget,healthDamageTotal,rng) {
  const effect=actor.weaponEffect
  if(!effect||!isAlive(actor)||!Object.values(damageByTarget).some(n=>n>0))return
  const enemy=targets.find(t=>isAlive(t)&&damageByTarget[t.id]>0)
  const allies=getLivingTeam(state,actor.side)
  const selected=effect.target==='damaged-enemy'?[enemy]:effect.target==='self'?[actor]:effect.target==='lowest-health-ally'?[getLowestHealthUnit(allies)]:allies.filter(t=>t.id!==actor.id)
  const recipients=selected.filter(Boolean)
  if(!recipients.length)return
  const chance=clamp(effect.chance+(effect.chanceMode==='status-adjusted'?getEffectiveStats(actor).effectAccuracy-getEffectiveStats(recipients[0]).effectResistance:0),0,100)
  const rolled=rng()*100, success=rolled<chance
  appendEvent(state,{type:'weapon-proc',sourceId:actor.id,targetIds:recipients.map(t=>t.id),weaponId:effect.weaponId,reason:effect.name,chance,rolled,success})
  if(!success)return
  const p=effect.payload
  for(const target of recipients){
    switch(p.type){
      case 'apply-status': applyPrimaryStatus(state,actor,target,{id:p.statusId,chance:100,turnsRemaining:p.turns,weaponProc:true},{scaling:effect.primary},rng);break
      case 'bonus-damage': {const result=calculateDamage(actor,target,p.coefficient,{scaling:p.scaling,canCrit:false},rng);applyDamage(state,actor,target,result.amount,{kind:'weapon',calculation:result});break}
      case 'shield': {const key=actor.id+':'+effect.weaponId, amount=Math.round(target.maxHealth*p.maxHealthPercent/100),old=target.weaponShields[key]??0; if(amount>old){target.weaponShields[key]=amount;addShield(state,actor,target,amount-old,effect.name)}break}
      case 'heal': healUnit(state,actor,target,p.directHealthDamagePercent?Math.min(actor.maxHealth*p.capMaxHealthPercent/100,healthDamageTotal*p.directHealthDamagePercent/100):actor.stats[p.scaling.toLowerCase()]*p.coefficient/100,effect.name);break
      case 'gauge-gain': grantGauge(state,target,p.amount,effect.name);break
      case 'gauge-remove': {const amount=Math.min(target.gauge,p.amount);target.gauge-=amount;if(amount)appendEvent(state,{type:'gauge-loss',sourceId:actor.id,targetId:target.id,amount,reason:effect.name});break}
      case 'remove-buff':removeOnePositiveBuff(state,target);break
      case 'cleanse':cleanOneNegativeStatus(state,target);break
      case 'stat-modifier': {const id=effect.name;if(addTemporaryStatus(state,target,id,p.percentagePoints>0?'buff':'debuff',p.turns,{[p.stat==='criticalRate'?'criticalRateModifier':'effectAccuracyBonus']:p.percentagePoints}))getStatus(target,id).appliedAtAction=state.actionCount;break}
    }
  }
}

function resolveSkill(state, actor, skill, slot, rng, targetId) {
  const pattern = skill.targetPattern
  const isBounce = pattern === 'bounce-two' || pattern === 'bounce-three'
  const supportsOnly = ALLY_PATTERNS.has(pattern) && !skill.damageCoefficients?.length
  const initialTargets = skill.damageCoefficients?.length && !supportsOnly
    ? resolveEnemyTargets(actor, state, isBounce ? 'single' : pattern, { rng, bypassFrontline: skill.bypassFrontline, targetId })
    : []
  const targets = isBounce ? [] : [...initialTargets]
  const snapshots = {}
  const damageByTarget = {}
  let healthDamageTotal=0
  const receivedHitTargets = new Set()
  const statusAppliedTargets = new Set()

  function snapshotTarget(target) {
    const statusIds = new Set(target.statuses.filter(status => status.turnsRemaining > 0).map(status => status.id))
    snapshots[target.id] = { has: id => statusIds.has(id) }
    return snapshots[target.id]
  }

  function applyTargetHit(target, coefficient, preHit) {
    if (!isAlive(target)) return
    let bonusMultiplier = 1
    if (skill.damageBonus && preHit.has(skill.damageBonus.targetStatus)) {
      bonusMultiplier *= 1 + skill.damageBonus.percent / 100
    }
    const calculated = calculateDamage(actor, target, coefficient, {
      scaling: skill.scaling,
      bonusMultiplier,
      direct: true,
    }, rng)
    const applied = applyDamage(state, actor, target, calculated.amount, {
      critical: calculated.critical,
      kind: 'direct',
      calculation: calculated,
    })
    damageByTarget[target.id] = (damageByTarget[target.id] ?? 0) + applied.totalDamage
    healthDamageTotal+=applied.healthDamage
    receivedHitTargets.add(target.id)
    applyLifeLeech(state, actor, target, applied.totalDamage,applied.healthDamage)
  }

  if (skill.damageCoefficients?.length) {
    if (isBounce) {
      const maximumTargets = pattern === 'bounce-two' ? 2 : 3
      const selectedIds = new Set()
      let target = initialTargets[0] ?? null
      let targetIndex = 0

      while (target && targetIndex < maximumTargets) {
        targets.push(target)
        selectedIds.add(target.id)
        const preHit = snapshotTarget(target)
        const coefficient = skill.damageCoefficients[targetIndex]
          ?? skill.damageCoefficients[skill.damageCoefficients.length - 1]
        applyTargetHit(target, coefficient, preHit)

        if (skill.status) {
          applyPrimaryStatus(state, actor, target, {
            ...skill.status,
            turnsRemaining: skill.status.turns ?? 1,
          }, skill, rng)
          statusAppliedTargets.add(target.id)
        }

        target = sortByFormation(getLivingTeam(state, getOpposingSide(actor.side))
          .filter(unit => !selectedIds.has(unit.id)))[0] ?? null
        targetIndex += 1
      }
    } else {
      targets.forEach((target, targetIndex) => {
        const preHit = snapshotTarget(target)
        const hasPerTargetHits = pattern === 'three-hit-single' || pattern === 'two-hit-single'
          || pattern === 'three-hit-all-enemies' || pattern === 'two-hit-all-enemies'
        let coefficients
        if (pattern === 'adjacent') {
          coefficients = [targetIndex === 0 ? skill.damageCoefficients[0] : skill.damageCoefficients[1] ?? skill.damageCoefficients[0]]
        } else if (hasPerTargetHits) {
          coefficients = skill.damageCoefficients
        } else {
          coefficients = [skill.damageCoefficients[0]]
        }

        for (const coefficient of coefficients) {
          if (!isAlive(target)) break
          applyTargetHit(target, coefficient, preHit)
        }
      })
    }
  }

  for (const targetId of receivedHitTargets) {
    const target = state.units.find(unit => unit.id === targetId)
    if (target) grantGauge(state, target, 10, 'Incoming attack')
  }

  if (skill.status) {
    for (const target of targets) {
      if (statusAppliedTargets.has(target.id)) continue
      applyPrimaryStatus(state, actor, target, {
        ...skill.status,
        turnsRemaining: skill.status.turns ?? 1,
      }, skill, rng)
    }
  }

  resolveSkillExtras(state, actor, skill, { targets, snapshots, damageByTarget })
  if (skill.support) skill.support.forEach(effect => resolveSupport(state, actor, effect, skill, rng))
  resolveWeaponProc(state,actor,targets,damageByTarget,healthDamageTotal,rng)
  appendEvent(state, {
    type: 'skill',
    sourceId: actor.id,
    skillName: skill.name,
    skillSlot: slot,
    targetIds: targets.map(target => target.id),
    damageByTarget,
  })
}

function applyTurnStartDamage(state, unit) {
  const bleed = getStatus(unit, 'Bleed')
  const hemorrhage = getStatus(unit, 'Hemorrhage')
  if (hemorrhage) {
    const amount = unit.maxHealth * 0.1
    applyDamage(state, null, unit, amount, { bypassShield: true, kind: 'true-dot' })
    appendEvent(state, { type: 'dot', targetId: unit.id, statusId: 'Hemorrhage', amount: Math.round(amount) })
    return
  }
  if (bleed) {
    const defenceMultiplier = 100 / (100 + getEffectiveDefence(unit))
    const damageTakenMultiplier = getEffectiveStats(unit).damageTakenMultiplier
    const amount = unit.maxHealth * 0.03 * defenceMultiplier * damageTakenMultiplier
    applyDamage(state, null, unit, amount, { bypassShield: true, kind: 'bleed' })
    appendEvent(state, { type: 'dot', targetId: unit.id, statusId: 'Bleed', amount: Math.round(amount) })
  }
}

function decrementTurnStatuses(unit, actionId) {
  unit.statuses = unit.statuses.filter(status => {
    if (status.appliedAtAction >= actionId) return true
    status.turnsRemaining -= 1
    return status.turnsRemaining > 0
  })
}

function checkBattleEnd(state) {
  const alliesAlive = getLivingTeam(state, 'ally').length > 0
  const enemiesAlive = getLivingTeam(state, 'enemy').length > 0
  if (alliesAlive && enemiesAlive) return state
  state.status = alliesAlive ? 'victory' : enemiesAlive ? 'defeat' : 'draw'
  state.winner = alliesAlive ? 'ally' : enemiesAlive ? 'enemy' : null
  appendEvent(state, { type: 'battle-end', result: state.status })
  return state
}

export function createBattleState({ allies, enemies, baseActionInterval = DEFAULT_BASE_ACTION_INTERVAL }) {
  if (!Array.isArray(allies) || !Array.isArray(enemies) || !allies.length || !enemies.length) {
    throw new Error('A battle needs at least one ally and one enemy.')
  }
  const interval = Math.max(1, Number(baseActionInterval) || DEFAULT_BASE_ACTION_INTERVAL)
  const units = [
    ...allies.map((unit, index) => normalizeUnit(unit, 'ally', index, interval)),
    ...enemies.map((unit, index) => normalizeUnit(unit, 'enemy', index, interval)),
  ]
  if (new Set(units.map(unit => unit.id)).size !== units.length) {
    throw new Error('Battle unit IDs must be unique.')
  }
  return {
    units,
    currentTime: 0,
    actionCount: 0,
    status: 'ongoing',
    winner: null,
    log: [],
    config: { baseActionInterval: interval },
  }
}

export function nextBattleActor(state) {
  return state.status === 'ongoing' ? state.units.filter(isAlive).sort((a,b)=>a.nextActionAt-b.nextActionAt||a.order-b.order)[0] : undefined
}

export function manualEnemyTargets(state, actor, skill) {
  return skill?.damageCoefficients?.length && ['single','adjacent','bounce-one','bounce-two','bounce-three','two-hit-single','three-hit-single'].includes(skill.targetPattern)
    ? getEligibleEnemyTargets(actor,state,Boolean(skill.bypassFrontline)) : []
}

export function advanceBattle(previousState, options = {}) {
  if (previousState.status !== 'ongoing') return previousState
  const next = nextBattleActor(previousState)
  const manual = options.manual && next?.side === 'ally'
  if (manual) {
    const slot = options.decision?.slot
    if (!['basic','ultimate'].includes(slot)) return previousState
    const skill = slot === 'ultimate' ? next.ultimateSkill : next.basicSkill
    if (!skill || (slot === 'ultimate' && next.gauge < next.ultimateThreshold)) return previousState
    const targets = manualEnemyTargets(previousState,next,skill)
    if (targets.length && !targets.some(unit=>unit.id===options.decision.targetId)) return previousState
  }
  const rng = options.rng ?? Math.random
  const state = {
    ...previousState,
    units: previousState.units.map(unit => ({
      ...unit,
      stats: { ...unit.stats },
      weaponShields: { ...unit.weaponShields },
      statuses: unit.statuses.map(status => ({ ...status, effects: status.effects ? { ...status.effects } : undefined })),
    })),
    log: [...previousState.log],
    config: { ...previousState.config },
  }
  checkBattleEnd(state)
  if (state.status !== 'ongoing') return state
  const actor = state.units.filter(isAlive).sort((a, b) => a.nextActionAt - b.nextActionAt || a.order - b.order)[0]
  if (!actor) return checkBattleEnd(state)

  state.currentTime = actor.nextActionAt
  const actionId = state.actionCount + 1
  state.actionCount = actionId
  applyTurnStartDamage(state, actor)
  if (!isAlive(actor)) {
    actor.defeatLogged = true
    appendEvent(state, { type: 'unit-defeated', unitId: actor.id, cause: 'damage-over-time' })
    checkBattleEnd(state)
    return state
  }

  const isUltimate = manual ? options.decision.slot === 'ultimate' : actor.gauge >= actor.ultimateThreshold && actor.ultimateSkill
  const skill = isUltimate ? actor.ultimateSkill : actor.basicSkill
  if (!skill) {
    actor.nextActionAt = state.currentTime + state.config.baseActionInterval / getEffectiveStats(actor).speed
    decrementTurnStatuses(actor, actionId)
    appendEvent(state, { type: 'wait', unitId: actor.id, reason: 'No skill configured' })
    return checkBattleEnd(state)
  }

  if (isUltimate) actor.gauge = 0
  resolveSkill(state, actor, skill, isUltimate ? 'ultimate' : 'basic', rng, manual ? options.decision.targetId : undefined)
  if (!isUltimate) grantGauge(state, actor, 25, 'Basic Attack')
  if (isUltimate && actor.passive?.type === 'heal-after-ultimate' && isAlive(actor)) {
    const passive = actor.passive
    appendEvent(state, { type: 'passive', sourceId: actor.id, targetId: actor.id, reason: passive.name })
    healUnit(state, actor, actor, actor.maxHealth * passive.maxHealthPercent / 100, passive.name)
  }

  decrementTurnStatuses(actor, actionId)
  actor.nextActionAt = state.currentTime + state.config.baseActionInterval / Math.max(1, getEffectiveStats(actor).speed)

  state.units.filter(unit => !isAlive(unit)).forEach(unit => {
    if (!unit.defeatLogged) {
      unit.defeatLogged = true
      appendEvent(state, { type: 'unit-defeated', unitId: unit.id, cause: 'skill' })
    }
  })
  checkBattleEnd(state)
  return state
}

export function simulateBattle(initialState, options = {}) {
  const maximumActions = Math.max(1, options.maximumActions ?? 1000)
  const rng = options.rng ?? Math.random
  let state = initialState
  let actions = 0
  while (state.status === 'ongoing' && actions < maximumActions) {
    state = advanceBattle(state, { rng })
    actions += 1
  }
  return { state, actions, reachedActionLimit: state.status === 'ongoing' && actions >= maximumActions }
}

// Forecast assumes current effective speeds remain unchanged until each projected action.
export function previewActionOrder(state,count=5){
 if(state.status!=='ongoing')return []
 const queue=state.units.filter(isAlive).map(unit=>({unit,time:unit.nextActionAt}))
 const result=[]
 while(queue.length&&result.length<count){
  queue.sort((a,b)=>a.time-b.time||a.unit.order-b.unit.order)
  const entry=queue[0];result.push(entry.unit)
  entry.time+=state.config.baseActionInterval/Math.max(1,getEffectiveStats(entry.unit).speed)
 }
 return result
}
