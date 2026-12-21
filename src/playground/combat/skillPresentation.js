// Presentation only. The canonical roster has one damage formula; visual families
// describe the weapon or spell, never a new mechanical damage type or multiplier.
const melee = (family = 'physical', impact = null) => ({ delivery: 'melee', family, impact })
const projectile = family => ({ delivery: 'projectile', family })
const cast = family => ({ delivery: 'cast', family })
const support = family => ({ delivery: 'support', family })
const slash = () => melee('physical', 'physical_slash')

// All 50 existing skills have explicit visual assignments. Revisit these if
// artwork or choreography changes without touching the skill-effect definitions.
export const skillPresentation = {
  tessa: { basic: projectile('verdant'), ultimate: cast('verdant') },
  garrick: { basic: projectile('physical'), ultimate: projectile('physical') },
  elowen: { basic: cast('verdant'), ultimate: cast('verdant') },
  moss: { basic: melee(), ultimate: cast('verdant') },
  vaela: { basic: cast('verdant'), ultimate: cast('verdant') },
  neri: { basic: projectile('tidal'), ultimate: cast('tidal') },
  corin: { basic: projectile('physical'), ultimate: projectile('physical') },
  maelis: { basic: projectile('tidal'), ultimate: cast('tidal') },
  rook: { basic: slash(), ultimate: projectile('tidal') },
  maren: { basic: cast('tidal'), ultimate: cast('tidal') },
  pip: { basic: melee(), ultimate: melee('machine') },
  dax: { basic: melee(), ultimate: cast('machine') },
  vexa: { basic: projectile('machine'), ultimate: projectile('machine') },
  orla: { basic: melee(), ultimate: support('machine') },
  axiom: { basic: projectile('machine'), ultimate: cast('machine') },
  nox: { basic: projectile('hollow'), ultimate: cast('hollow') },
  sable: { basic: slash(), ultimate: slash() },
  ilyra: { basic: cast('hollow'), ultimate: cast('hollow') },
  dorian: { basic: cast('hollow'), ultimate: cast('hollow') },
  veyra: { basic: projectile('hollow'), ultimate: cast('hollow') },
  lumi: { basic: projectile('radiant'), ultimate: support('radiant') },
  aric: { basic: slash(), ultimate: support('radiant') },
  eira: { basic: projectile('radiant'), ultimate: cast('radiant') },
  serin: { basic: cast('radiant'), ultimate: support('radiant') },
  solenne: { basic: projectile('radiant'), ultimate: cast('radiant') },
}

const families = new Set(['physical', 'verdant', 'tidal', 'machine', 'hollow', 'radiant'])
export const rosterSpriteId = unit => unit.definitionId ?? unit.id.split(':').at(-1)

export function resolveSkillPresentation(unit, slot) {
  const family = unit?.aspect?.toLowerCase()
  const skill = slot === 'ultimate' ? unit?.ultimateSkill : unit?.basicSkill
  return skill?.presentation ?? skillPresentation[unit && rosterSpriteId(unit)]?.[slot] ?? cast(families.has(family) ? family : 'physical')
}

export function impactEffect(profile, area = false) {
  if (profile.impact) return profile.impact
  return profile.family + (area && profile.family !== 'physical' ? '_area' : '_impact')
}

export const projectileEffect = profile => profile.family + '_projectile'
