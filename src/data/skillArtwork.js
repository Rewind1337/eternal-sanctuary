// Canonical roster and normalized combat instances share the same filenames.
export const skillNameSlug = name => name.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-')

export function abilitySlot(unit, skill) {
  if (skill?.name === unit.passive?.name) return 'passive'
  if (skill?.name === (unit.skills?.ultimate ?? unit.ultimateSkill)?.name) return 'ultimate'
  return 'basic'
}

export function abilityArtworkKey(unit, skill) {
  const id = unit.definitionId ?? unit.id.split(':').at(-1)
  return (unit.classification ? 'enemies/' : 'heroes/') + unit.aspect.toLowerCase() + '/' + id + '-' + skillNameSlug(skill.name)
}

export function unitAbilities(unit) {
  return [
    { slot: 'basic', skill: unit.skills?.basic ?? unit.basicSkill },
    { slot: 'ultimate', skill: unit.skills?.ultimate ?? unit.ultimateSkill },
    { slot: 'passive', skill: unit.passive },
  ].filter(entry => entry.skill)
}
