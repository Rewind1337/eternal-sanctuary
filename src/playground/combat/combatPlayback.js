import { previewActionOrder } from '../../game/combat/combatEngine.js'
import { advanceCombatSession } from '../../game/combat/battleSession.js'
import { resolveSkillPresentation, impactEffect, projectileEffect } from './skillPresentation.js'

// The resolver owns the exact results, RNG, status rules and ordering.
// Playback only distributes the already-resolved events over visual beats.
const DOT_KINDS = new Set(['bleed', 'true-dot'])
const isDirect = (event, skill) => event.type === 'damage' && event.damageKind === 'direct' && event.sourceId === skill?.sourceId
const isDot = event => event.type === 'dot' || (event.type === 'damage' && DOT_KINDS.has(event.damageKind))
const isBounce = pattern => pattern?.startsWith('bounce-')
const isMultiHit = pattern => /^(two|three)-hit-/.test(pattern ?? '')
const isArea = pattern => ['all-enemies', 'adjacent', 'two-hit-all-enemies', 'three-hit-all-enemies'].includes(pattern)

function applyVisualEvents(previousUnits, events) {
  const units = previousUnits.map(unit => ({ ...unit, statuses: [...unit.statuses] }))
  const byId = new Map(units.map(unit => [unit.id, unit]))
  for (const event of events) {
    const target = byId.get(event.targetId ?? event.unitId)
    if (!target) continue
    if (event.type === 'damage') {
      target.health = Math.max(0, target.health - event.healthDamage)
      if (!target.health) target.statuses = []
      target.shield = Math.max(0, target.shield - event.shieldDamage)
    } else if (event.type === 'healing') target.health = Math.min(target.maxHealth, target.health + event.amount)
    else if (event.type === 'shield') target.shield += event.amount
    else if (event.type === 'shield-break') target.shield = Math.max(0, target.shield - event.amount)
    else if (event.type === 'gauge') target.gauge = Math.min(100, target.gauge + event.amount)
    else if (event.type === 'gauge-loss') target.gauge = Math.max(0, target.gauge - event.amount)
    else if (event.type === 'status') target.statuses = [...target.statuses.filter(status => status.id !== event.statusId), { id: event.statusId, category: event.category, turnsRemaining: event.turns }]
    else if (event.type === 'cleanse' || event.type === 'dispel') target.statuses = target.statuses.filter(status => status.id !== event.statusId)
  }
  return units
}

// Associate follow-up events with the direct hit that preceded them. Different
// targets in an AoE appear together; hit index aligns multi-hit AoE rounds.
export function groupSkillEvents(events, skill, pattern) {
  const groups = []
  const counts = new Map()
  let group = 0
  let directCount = 0
  const lastDirect = events.findLastIndex(event => isDirect(event, skill))
  for (const [eventIndex,event] of events.entries()) {
    if (isDirect(event, skill)) {
      const occurrence = counts.get(event.targetId) ?? 0
      counts.set(event.targetId, occurrence + 1)
      group = isBounce(pattern) ? directCount : isMultiHit(pattern) ? occurrence : 0
      directCount++
    } else if (directCount && eventIndex > lastDirect) {
      group = groups.length - 1
    }
    groups[group] ??= []
    groups[group].push(event)
  }
  return groups
}

export function visualEffectForEvent(event, profile, area) {
  if (event.type === 'healing') return 'heal'
  if (event.type === 'shield') return 'shield'
  if (event.type === 'status') return event.category === 'buff' ? 'buff' : 'debuff'
  if (event.type === 'reaction') return 'debuff' // dedicated reaction artwork deferred
  if (event.type !== 'damage') return null
  if (DOT_KINDS.has(event.damageKind)) return 'physical_impact'
  return impactEffect(profile, area && event.damageKind === 'direct')
}

export function buildCombatPlayback(previous, next, { reducedMotion = false } = {}) {
  const events = next.latestEvents
  if (!events.length || previous.waveIndex !== next.waveIndex) return []
  const skill = events.find(event => event.type === 'skill') ?? null
  const actor = previous.battle.units.find(unit => unit.id === skill?.sourceId)
  const definition = skill?.skillSlot === 'ultimate' ? actor?.ultimateSkill : actor?.basicSkill
  const pattern = definition?.targetPattern
  const profile = resolveSkillPresentation(actor, skill?.skillSlot)
  const area = isArea(pattern)
  let units = previous.battle.units
  const frames = []
  const push = (frame, duration) => frames.push({ units, skill, profile, area, events: [], travels: [], lungeTargetId: null, ...frame, durationMs: duration })
  const leading = []
  let boundary = 0
  while (boundary < events.length && isDot(events[boundary])) leading.push(events[boundary++])
  if (leading.length) {
    units = applyVisualEvents(units, leading)
    push({ kind: 'impact', skill: null, events: leading, area: false }, reducedMotion ? 180 : 300)
  }
  if (skill) {
    // Gauge expenditure is implicit in the engine; show it on the cast, not the hit.
    if (skill.skillSlot === 'ultimate') units = units.map(unit => unit.id === actor?.id ? { ...unit, gauge: 0 } : unit)
    const groups = groupSkillEvents(events.slice(boundary), skill, pattern)
    let lastTarget = null
    for (const [index, group] of groups.entries()) {
      const targetIds = [...new Set(group.filter(event => isDirect(event, skill)).map(event => event.targetId))]
      const targets = targetIds.length ? targetIds : index === 0 ? skill.targetIds : []
      const bouncing = isBounce(pattern)
      const projectile = profile.delivery === 'projectile' || (bouncing && index > 0)
      const travels = reducedMotion || !projectile ? [] : targets.map(toId => ({
        fromId: bouncing && lastTarget ? lastTarget : skill.sourceId,
        toId, sprite: projectileEffect(profile),
      }))
      const lungeTargetId = !reducedMotion && profile.delivery === 'melee' && !(bouncing && index > 0) ? targets[0] ?? null : null
      push({ kind: 'approach', travels, lungeTargetId }, reducedMotion ? 85 : projectile ? 250 : lungeTargetId ? 185 : 150)
      units = applyVisualEvents(units, group)
      push({ kind: 'impact', events: group, lungeTargetId }, reducedMotion ? 240 : 310)
      lastTarget = targets.at(-1) ?? lastTarget
    }
  } else if (boundary < events.length) {
    units = applyVisualEvents(units, events.slice(boundary))
    push({ kind: 'impact', events: events.slice(boundary), area: false }, reducedMotion ? 180 : 250)
  }
  if (!frames.length) push({ kind: 'impact', events }, 180)
  // Sync implicit status consumption/expiry, fractional shield amounts and all
  // final values to the resolver on the final impact (no extra damage invented).
  frames[frames.length - 1] = { ...frames.at(-1), units: next.battle.units }
  return frames
}

export function createPlaybackState(session) {
  return { session, plan: null, index: 0, elapsed: 0 }
}

export function currentPlaybackFrame(state) {
  return state.plan?.frames[state.index] ?? null
}

export function playbackDuration(state) {
  return currentPlaybackFrame(state)?.durationMs ?? (state.session.battle.status === 'victory' && state.session.status === 'ongoing' ? 700 : 130)
}

export function advancePlaybackPhase(state, options = {}) {
  if (state.plan) {
    if (state.index + 1 < state.plan.frames.length) return { ...state, index: state.index + 1, elapsed: 0 }
    return createPlaybackState(state.plan.next)
  }
  if (state.session.status !== 'ongoing') return state
  const next = advanceCombatSession(state.session, options)
  if (next === state.session) return state
  const frames = buildCombatPlayback(state.session, next, options)
  return frames.length ? { ...state, plan: { next, frames }, index: 0, elapsed: 0 } : createPlaybackState(next)
}

export function tickPlayback(state, elapsedMs, options = {}) {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return state
  let remaining = elapsedMs
  let next = state
  while (remaining > 0 && (next.plan || next.session.status === 'ongoing')) {
    const duration = playbackDuration(next)
    const untilNext = Math.max(0, duration - next.elapsed)
    if (remaining < untilNext) return { ...next, elapsed: next.elapsed + remaining }
    remaining -= untilNext
    const advanced = advancePlaybackPhase(next, options)
    if (advanced === next) return next
    next = advanced
  }
  return next
}

// The pending plan has already resolved its action. Forecast subsequent actions
// from that resolved state, not from the pre-action session.
export function playbackActionOrder(state,count=5){
  if(count<=0)return []
  if(!state.plan)return previewActionOrder(state.session.battle,count)
  const sourceId=state.plan.frames.find(frame=>frame.skill)?.skill.sourceId
  const actor=state.session.battle.units.find(unit=>unit.id===sourceId)??previewActionOrder(state.session.battle,1)[0]
  return [...(actor?[actor]:[]),...previewActionOrder(state.plan.next.battle,count-(actor?1:0))]
}
