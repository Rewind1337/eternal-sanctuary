const damage = (coefficients, extra = {}) => ({ damageCoefficients: coefficients, ...extra })
const status = (id, chance = 100) => ({ status: { id, chance } })
const support = (...effects) => ({ support: effects })

export const heroSkillEffects = {
  tessa: {
    basic: damage([110], { status: { id: 'Rooted', chance: 40 } }),
    ultimate: damage([175], { status: { id: 'Rooted', chance: 100 } }),
  },
  garrick: {
    basic: damage([130], { status: { id: 'Bleed', chance: 100 } }),
    ultimate: damage([220]),
  },
  elowen: {
    basic: damage([145], { status: { id: 'Rooted', chance: 60 } }),
    ultimate: damage([235], { damageBonus: { targetStatus: 'Rooted', percent: 25 } }),
  },
  moss: {
    basic: damage([140], { extra: { selfShieldIfTargetHas: 'Rooted', scaling: 'Power', coefficient: 25 } }),
    ultimate: damage([100], { targetPattern: 'all-enemies', ...support({ type: 'shield', target: 'all-allies', scaling: 'Power', coefficient: 95 }) }),
  },
  vaela: {
    basic: damage([165], { status: { id: 'Rooted', chance: 100 }, damageBonus: { targetStatus: 'Soaked', percent: 20 } }),
    ultimate: damage([100], { targetPattern: 'all-enemies', damageBonus: { targetStatus: 'Rooted', percent: 35 } }),
  },
  neri: {
    basic: damage([110], { status: { id: 'Soaked', chance: 40 } }),
    ultimate: damage([85], { targetPattern: 'all-enemies' }),
  },
  corin: {
    basic: damage([130], { ...support({ type: 'shield', target: 'self', maxHealthPercent: 10 }) }),
    ultimate: damage([175], { ...support({ type: 'shield', target: 'lowest-health-ally', maxHealthPercent: 15 }) }),
  },
  maelis: {
    basic: damage([145], { targetPattern: 'random-one', status: { id: 'Soaked', chance: 60 } }),
    ultimate: damage([100], { targetPattern: 'all-enemies', damageBonus: { targetStatus: 'Soaked', percent: 20 } }),
  },
  rook: {
    basic: damage([150], { targetPattern: 'lowest-health-enemy', status: { id: 'Soaked', chance: 50 } }),
    ultimate: damage([160, 110, 75], { targetPattern: 'bounce-three', damageBonus: { targetStatus: 'Soaked', percent: 25 } }),
  },
  maren: {
    basic: damage([130], { targetPattern: 'random-two', status: { id: 'Soaked', chance: 100 }, damageBonus: { targetStatus: 'Rooted', percent: 15 } }),
    ultimate: damage([100], { targetPattern: 'all-enemies', damageBonus: { targetStatus: 'Soaked', percent: 30 } }),
  },
  pip: {
    basic: damage([110], { status: { id: 'Bleed', chance: 100 } }),
    ultimate: damage([55, 55, 55], { targetPattern: 'three-hit-single' }),
  },
  dax: {
    basic: damage([135]),
    ultimate: damage([100, 60], { targetPattern: 'adjacent' }),
  },
  vexa: {
    basic: damage([150], { targetPattern: 'lowest-health-enemy', status: { id: 'Jammed', chance: 60 } }),
    ultimate: damage([105], { targetPattern: 'all-enemies', damageBonus: { targetStatus: 'Jammed', percent: 20 } }),
  },
  orla: {
    basic: damage([140]),
    ultimate: support({
      type: 'shield',
      target: 'all-allies',
      scaling: 'Power',
      coefficient: 125,
      conditional: { anyEnemyStatus: 'Jammed', multiplier: 1.25 },
    }),
  },
  axiom: {
    basic: damage([170], { status: { id: 'Jammed', chance: 100 }, damageBonus: { targetStatus: 'Unravelled', percent: 20 } }),
    ultimate: damage([100], { targetPattern: 'all-enemies', damageBonus: { targetStatus: 'Jammed', percent: 30 } }),
  },
  nox: {
    basic: damage([110], { status: { id: 'Unravelled', chance: 40 } }),
    ultimate: damage([175]),
  },
  sable: {
    basic: damage([135], { targetPattern: 'lowest-health-enemy', status: { id: 'Bleed', chance: 100 } }),
    ultimate: damage([230], { targetPattern: 'lowest-health-enemy' }),
  },
  ilyra: {
    basic: damage([105], { targetPattern: 'random-two', status: { id: 'Unravelled', chance: 60 } }),
    ultimate: damage([100], { targetPattern: 'all-enemies', damageBonus: { targetStatus: 'Unravelled', percent: 20 } }),
  },
  dorian: {
    basic: damage([140], { ...support({ type: 'heal', target: 'lowest-health-ally', scaling: 'Focus', coefficient: 25 }) }),
    ultimate: damage([220], { healAlliesFromDamage: { percent: 20, targetStatus: 'Unravelled', bonusPercent: 10 } }),
  },
  veyra: {
    basic: damage([175], { status: { id: 'Unravelled', chance: 100 }, damageBonus: { targetStatus: 'Soulmarked', percent: 20 } }),
    ultimate: damage([100], {
      targetPattern: 'all-enemies',
      damageBonus: { targetStatus: 'Unravelled', percent: 35 },
      extendStatus: { id: 'Unravelled', turns: 1 },
    }),
  },
  lumi: {
    basic: damage([110], { ...support({ type: 'heal', target: 'lowest-health-ally', scaling: 'Magic', coefficient: 25 }) }),
    ultimate: support({ type: 'heal', target: 'all-allies', scaling: 'Magic', coefficient: 95 }),
  },
  aric: {
    basic: damage([125], { status: { id: 'Bleed', chance: 100 } }),
    ultimate: support({ type: 'buff', target: 'all-allies', id: 'Damage Reduction', turns: 1, effects: { damageTakenMultiplier: 0.85 } }),
  },
  eira: {
    basic: damage([145], { status: { id: 'Soulmarked', chance: 60 } }),
    ultimate: damage([100], {
      targetPattern: 'all-enemies',
      damageBonus: { targetStatus: 'Soulmarked', percent: 20 },
      healAlliesPerMarkedTarget: { scaling: 'Focus', coefficient: 5, status: 'Soulmarked' },
    }),
  },
  serin: {
    basic: damage([140], { ...support({ type: 'heal', target: 'lowest-health-ally', scaling: 'Magic', coefficient: 25 }) }),
    ultimate: support({
      type: 'heal',
      target: 'all-allies',
      scaling: 'Magic',
      coefficient: 150,
      conditional: { anyEnemyStatus: 'Soulmarked', multiplier: 1.25 },
    }),
  },
  solenne: {
    basic: damage([165], {
      status: { id: 'Soulmarked', chance: 100 },
      damageBonus: { targetStatus: 'Unravelled', percent: 20 },
      extra: { healLowestAllyIfTargetHas: 'Unravelled', scaling: 'Magic', coefficient: 25 },
    }),
    ultimate: damage([100], {
      targetPattern: 'all-enemies',
      damageBonus: { targetStatus: 'Soulmarked', percent: 30 },
      healAlliesFromMarkedDamage: { percent: 10, status: 'Soulmarked' },
    }),
  },
}

export function getHeroSkillDefinition(hero, slot) {
  const baseSkill = slot === 'ultimate' ? hero.ultimateSkill : hero.basicSkill
  const overrides = heroSkillEffects[hero.id]?.[slot] ?? {}
  return {
    ...overrides,
    name: baseSkill?.name ?? (slot === 'ultimate' ? 'Ultimate' : 'Basic Attack'),
    scaling: baseSkill?.scaling ?? hero.primary ?? 'Power',
    targetPattern: overrides.targetPattern ?? baseSkill?.targeting ?? 'single',
    allyTargetPattern: baseSkill?.allyTargeting ?? null,
  }
}
