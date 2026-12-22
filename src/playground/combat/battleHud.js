import { FORMATION_ORDER } from '../../game/combat/combatEngine.js'

// Use the same visual frame as the battlefield, including defeated units.
// Empty slots are retained in formation order even in a one-creature wave.
export function battleRosterSlots(units, side) {
  const members = units.filter(unit => unit.side === side)
  return FORMATION_ORDER.map(position => members.find(unit => unit.position === position) ?? null)
}

// A cut-in is bound to the active resolved action, never to latestEvents
// (which still holds the previous action during the inter-action delay).
// Progress spans every approach / impact beat of a multi-hit or bounce Ultimate.
export function ultimateCutIn(playback) {
  const { plan, index, elapsed } = playback
  const frame = plan?.frames[index]
  const skill = frame?.skill
  if (skill?.skillSlot !== 'ultimate') return null
  const actor = frame.units.find(unit => unit.id === skill.sourceId)
  if (!actor) return null
  const isCast = beat => beat.skill?.skillSlot === 'ultimate' && beat.skill.sourceId === skill.sourceId
  const total = plan.frames.filter(isCast).reduce((sum, beat) => sum + beat.durationMs, 0)
  const before = plan.frames.slice(0,index).filter(isCast).reduce((sum, beat) => sum + beat.durationMs, 0)
  const progress = Math.max(0, Math.min(1, (before + elapsed) / Math.max(1,total)))
  return { actor, skillName: skill.skillName, progress, key: plan.next.battle.actionCount+':'+actor.id }
}
