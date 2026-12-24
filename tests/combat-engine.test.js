import assert from 'node:assert/strict'
import { test } from 'node:test'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import {
  advanceBattle,
  previewActionOrder,
  nextBattleActor,
  createBattleState,
  getEffectiveStats,
  simulateBattle,
} from '../src/game/combat/combatEngine.js'
import { getHeroSkillDefinition, heroSkillEffects } from '../src/game/combat/heroSkillData.js'

const defaultStats = {
  power: 100,
  magic: 100,
  focus: 100,
  health: 1000,
  defence: 100,
  speed: 100,
  criticalRate: 0,
  criticalDamage: 150,
  effectAccuracy: 0,
  effectResistance: 0,
}

function makeUnit(id, options = {}) {
  return {
    id,
    name: options.name ?? id,
    aspect: options.aspect ?? 'Neutral',
    position: options.position ?? 'F1',
    stats: { ...defaultStats, ...options.stats },
    currentHealth: options.health,
    shield: options.shield ?? 0,
    gauge: options.gauge ?? 0,
    statuses: options.statuses ?? [],
    skills: options.skills,
    hero: options.hero,
  }
}

function makeDamageSkill(options = {}) {
  return {
    name: options.name ?? 'Test Strike',
    scaling: options.scaling ?? 'Power',
    targetPattern: options.targetPattern ?? 'single',
    damageCoefficients: options.damageCoefficients ?? [0],
    status: options.status,
    damageBonus: options.damageBonus,
  }
}

function makeBattle(actor, enemies) {
  return createBattleState({
    allies: [actor],
    enemies,
  })
}

test('all 25 roster heroes have structured Basic and Ultimate combat definitions', () => {
  assert.equal(Object.keys(heroSkillEffects).length, 25)
  assert.equal(demoHeroes.length, 25)

  for (const hero of demoHeroes) {
    assert.ok(heroSkillEffects[hero.id], `Missing skill effects for ${hero.id}`)
    const basic = getHeroSkillDefinition(hero, 'basic')
    const ultimate = getHeroSkillDefinition(hero, 'ultimate')
    assert.ok(basic.name && basic.scaling && basic.targetPattern)
    assert.ok(ultimate.name && ultimate.scaling && ultimate.targetPattern)
    assert.ok(basic.damageCoefficients?.length || basic.support?.length, `${hero.name} Basic has no executable effect`)
    assert.ok(ultimate.damageCoefficients?.length || ultimate.support?.length, `${hero.name} Ultimate has no executable effect`)
  }
})

test('direct damage applies the documented Aspect and Defence multipliers', () => {
  const actor = makeUnit('verdant', {
    aspect: 'Verdant',
    stats: { speed: 1000, criticalRate: 0 },
    skills: { basic: makeDamageSkill({ damageCoefficients: [100] }) },
  })
  const target = makeUnit('tidal', {
    aspect: 'Tidal',
    stats: { defence: 100, speed: 1 },
  })

  const state = advanceBattle(makeBattle(actor, [target]), { rng: () => 0.99 })
  const defender = state.units.find(unit => unit.id === 'tidal')
  assert.equal(defender.health, 925)
  assert.equal(state.log.find(event => event.type === 'skill').skillSlot, 'basic')
})

test('random target groups respect Front Row protection and choose distinct targets', () => {
  const actor = makeUnit('actor', {
    stats: { speed: 1000 },
    skills: { basic: makeDamageSkill({ targetPattern: 'random-two' }) },
  })
  const enemies = [
    makeUnit('front-one', { position: 'F1', stats: { speed: 1 } }),
    makeUnit('front-two', { position: 'F2', stats: { speed: 1 } }),
    makeUnit('back-one', { position: 'B1', stats: { speed: 1 } }),
    makeUnit('back-two', { position: 'B2', stats: { speed: 1 } }),
  ]

  const state = advanceBattle(makeBattle(actor, enemies), { rng: () => 0 })
  const skillEvent = state.log.find(event => event.type === 'skill')
  assert.deepEqual(skillEvent.targetIds, ['front-one', 'front-two'])
  assert.equal(new Set(skillEvent.targetIds).size, 2)
})

test('all 21 status pairings resolve their named reaction and consume both inputs', () => {
  const reactions = [
    ['Rooted', 'Soaked', 'Mirebloom'],
    ['Rooted', 'Jammed', 'Rootbreaker'],
    ['Rooted', 'Unravelled', 'Nightbloom'],
    ['Rooted', 'Soulmarked', 'Soulbloom'],
    ['Soaked', 'Jammed', 'Corrosion'],
    ['Soaked', 'Unravelled', 'Black Tide'],
    ['Soaked', 'Soulmarked', 'Soultide'],
    ['Jammed', 'Unravelled', 'Overdrive'],
    ['Jammed', 'Soulmarked', 'Soulforge'],
    ['Unravelled', 'Soulmarked', 'Eclipse'],
    ['Bleed', 'Rooted', 'Splinterburst'],
    ['Bleed', 'Soaked', 'Breaker Wave'],
    ['Bleed', 'Jammed', 'Shatterpoint'],
    ['Bleed', 'Unravelled', 'Nullstrike'],
    ['Bleed', 'Soulmarked', 'Last Rite'],
    ['Rooted', 'Rooted', 'Verdant Renewal'],
    ['Soaked', 'Soaked', 'Rising Tide'],
    ['Jammed', 'Jammed', 'Reinforced Circuit'],
    ['Unravelled', 'Unravelled', 'Veil Alignment'],
    ['Soulmarked', 'Soulmarked', "Dawn's Favor"],
    ['Bleed', 'Bleed', 'Hemorrhage'],
  ]

  assert.equal(reactions.length, 21)
  for (const [first, second, expectedReaction] of reactions) {
    const actor = makeUnit('actor', {
      stats: { speed: 1000, criticalRate: 0 },
      skills: {
        basic: makeDamageSkill({
          status: { id: second, chance: 100, turns: 1 },
        }),
      },
    })
    const target = makeUnit('target', {
      stats: { speed: 1 },
      shield: 0,
      statuses: [{
        id: first,
        category: 'debuff',
        turnsRemaining: 1,
        appliedAtAction: -1,
      }],
    })
    const state = advanceBattle(makeBattle(actor, [target]), { rng: () => 0.99 })
    const reaction = state.log.find(event => event.type === 'reaction')
    assert.equal(reaction?.reaction, expectedReaction, `${first} + ${second}`)
    const defender = state.units.find(unit => unit.id === 'target')
    assert.equal(defender.statuses.some(status => status.id === first || status.id === second), false)
  }
})

test('Bleed ticks before the affected unit acts, bypassing shields but respecting Defence', () => {
  const actor = makeUnit('bleeder', {
    stats: { speed: 10 },
    skills: {
      basic: makeDamageSkill({ status: { id: 'Bleed', chance: 100, turns: 1 } }),
    },
  })
  const target = makeUnit('bleeding-target', {
    stats: { speed: 6, defence: 100 },
    shield: 150,
  })
  let state = advanceBattle(makeBattle(actor, [target]), { rng: () => 0.99 })
  state = advanceBattle(state, { rng: () => 0.99 })

  const defender = state.units.find(unit => unit.id === 'bleeding-target')
  assert.equal(defender.health, 985)
  assert.equal(defender.shield, 150)
  const dotIndex = state.log.findIndex(event => event.type === 'dot' && event.statusId === 'Bleed')
  const laterEvents = state.log.slice(dotIndex + 1)
  assert.ok(dotIndex >= 0)
  assert.equal(state.log[dotIndex].amount, 15)
  assert.equal(laterEvents.some(event => event.type === 'skill' && event.sourceId === 'bleeding-target'), false)
})

test('Hemorrhage deals True Damage directly to Health and ignores Defence and shields', () => {
  const actor = makeUnit('hemorrhaging-unit', {
    stats: { speed: 1000, defence: 400 },
    shield: 250,
    statuses: [{
      id: 'Hemorrhage',
      category: 'debuff',
      turnsRemaining: 1,
      appliedAtAction: -1,
      effects: { trueDamage: true },
    }],
    skills: { basic: makeDamageSkill() },
  })
  const opponent = makeUnit('opponent', { stats: { speed: 1 } })

  const state = advanceBattle(makeBattle(actor, [opponent]), { rng: () => 0.99 })
  const unit = state.units.find(item => item.id === 'hemorrhaging-unit')
  assert.equal(unit.health, 900)
  assert.equal(unit.shield, 250)
  assert.ok(state.log.some(event => event.type === 'dot' && event.statusId === 'Hemorrhage'))
})

test('Jammed halves both Basic Attack gauge and incoming-hit gauge gain', () => {
  const actor = makeUnit('jammed-actor', {
    stats: { speed: 1000 },
    statuses: [{
      id: 'Jammed',
      category: 'debuff',
      turnsRemaining: 1,
      appliedAtAction: -1,
    }],
    skills: { basic: makeDamageSkill() },
  })
  const target = makeUnit('jammed-target', {
    stats: { speed: 1 },
    statuses: [{
      id: 'Jammed',
      category: 'debuff',
      turnsRemaining: 1,
      appliedAtAction: -1,
    }],
  })

  const state = advanceBattle(makeBattle(actor, [target]), { rng: () => 0.99 })
  assert.equal(state.units.find(unit => unit.id === 'jammed-actor').gauge, 12.5)
  assert.equal(state.units.find(unit => unit.id === 'jammed-target').gauge, 5)
})

test('Soulmarked returns 10% of actual damage dealt as Health to the attacker', () => {
  const actor = makeUnit('attacker', {
    stats: { speed: 1000, health: 1000, criticalRate: 0 },
    health: 500,
    skills: { basic: makeDamageSkill({ damageCoefficients: [100] }) },
  })
  const target = makeUnit('marked-target', {
    stats: { speed: 1, defence: 0 },
    statuses: [{
      id: 'Soulmarked',
      category: 'debuff',
      turnsRemaining: 1,
      appliedAtAction: -1,
    }],
  })

  const state = advanceBattle(makeBattle(actor, [target]), { rng: () => 0.99 })
  assert.equal(state.units.find(unit => unit.id === 'attacker').health, 510)
})

test('Moss Ultimate damages all enemies and shields all living allies', () => {
  const moss = demoHeroes.find(hero => hero.id === 'moss')
  const tessa = demoHeroes.find(hero => hero.id === 'tessa')
  const actor = makeUnit('moss', {
    hero: moss,
    position: 'F1',
    gauge: 100,
    stats: { ...moss, speed: 1000, criticalRate: 0 },
  })
  const ally = makeUnit('tessa', {
    hero: tessa,
    position: 'F2',
    stats: { ...tessa, speed: 1 },
  })
  const enemy = makeUnit('enemy', { stats: { speed: 1 } })

  const state = advanceBattle(createBattleState({ allies: [actor, ally], enemies: [enemy] }), { rng: () => 0.99 })
  const mossUnit = state.units.find(unit => unit.id === 'moss')
  const tessaUnit = state.units.find(unit => unit.id === 'tessa')
  const skillEvent = state.log.find(event => event.type === 'skill' && event.sourceId === 'moss')

  assert.equal(skillEvent.skillSlot, 'ultimate')
  assert.equal(mossUnit.shield, Math.round(moss.power * 0.95))
  assert.equal(tessaUnit.shield, Math.round(moss.power * 0.95))
  assert.ok(state.units.find(unit => unit.id === 'enemy').health < 1000)
})

test('Rooted and Soaked modify the effective Speed and Defence stats', () => {
  const actor = makeUnit('debuffed', {
    statuses: [
      { id: 'Rooted', category: 'debuff', turnsRemaining: 1, appliedAtAction: -1 },
      { id: 'Soaked', category: 'debuff', turnsRemaining: 1, appliedAtAction: -1 },
    ],
  })
  const state = createBattleState({ allies: [actor], enemies: [makeUnit('enemy')] })
  const unit = state.units.find(item => item.id === 'debuffed')
  const effective = getEffectiveStats(unit)

  assert.equal(effective.speed, 90)
  assert.equal(effective.defence, 90)
})

test('simulation stops when one side is defeated or its action limit is reached', () => {
  const actor = makeUnit('actor', {
    stats: { speed: 1000, power: 1000, criticalRate: 0 },
    skills: { basic: makeDamageSkill({ damageCoefficients: [100] }) },
  })
  const enemy = makeUnit('enemy', {
    stats: { speed: 1, health: 20, defence: 0 },
  })
  const result = simulateBattle(makeBattle(actor, [enemy]), { rng: () => 0.99, maximumActions: 10 })

  assert.equal(result.state.status, 'victory')
  assert.equal(result.state.winner, 'ally')
  assert.equal(result.reachedActionLimit, false)
})
 

test('starting statuses receive default duration and turn metadata', () => {
  const actor = makeUnit('rooted-unit', {
    statuses: [{ id: 'Rooted' }],
  })
  const state = createBattleState({ allies: [actor], enemies: [makeUnit('enemy')] })
  const unit = state.units.find(item => item.id === 'rooted-unit')
  const rooted = unit.statuses.find(status => status.id === 'Rooted')

  assert.equal(rooted.turnsRemaining, 1)
  assert.equal(rooted.appliedAtAction, -1)
  assert.equal(getEffectiveStats(unit).speed, 90)
})

test('Soultide converts damage to its reacted target into a shield even after Soulmarked is consumed', () => {
  const actor = makeUnit('soultide-trigger', {
    stats: { speed: 1000, criticalRate: 0 },
    skills: {
      basic: makeDamageSkill({
        status: { id: 'Soaked', chance: 100 },
      }),
    },
  })
  const target = makeUnit('marked-target', {
    stats: { speed: 1, defence: 0 },
    statuses: [{ id: 'Soulmarked' }],
  })

  let state = advanceBattle(makeBattle(actor, [target]), { rng: () => 0.99 })
  let source = state.units.find(unit => unit.id === 'soultide-trigger')
  assert.ok(state.log.some(event => event.type === 'reaction' && event.reaction === 'Soultide'))
  assert.equal(source.statuses.find(status => status.id === 'Soultide')?.targetId, 'marked-target')

  source.basicSkill = makeDamageSkill({
    damageCoefficients: [100],
    status: { id: 'Soaked', chance: 100 },
  })
  state = advanceBattle(state, { rng: () => 0.99 })
  source = state.units.find(unit => unit.id === 'soultide-trigger')
  assert.equal(source.shield, 10)
})
 

test('bounce targets are selected after each hit and can skip enemies defeated by a reaction', () => {
  const actor = makeUnit('bouncer', {
    stats: { speed: 10000, power: 1000, criticalRate: 0 },
    gauge: 100,
    skills: {
      ultimate: {
        name: 'Sequential Chain',
        scaling: 'Power',
        targetPattern: 'bounce-three',
        damageCoefficients: [0, 0, 0],
        status: { id: 'Bleed', chance: 100 },
      },
    },
  })
  const enemies = [
    makeUnit('front-primary', {
      position: 'F1',
      stats: { speed: 1, health: 1000, defence: 0 },
      statuses: [{ id: 'Soaked' }],
    }),
    makeUnit('front-secondary', {
      position: 'F2',
      stats: { speed: 1, health: 50, defence: 0 },
    }),
    makeUnit('back-one', {
      position: 'B1',
      stats: { speed: 1, health: 1000, defence: 0 },
    }),
    makeUnit('back-two', {
      position: 'B2',
      stats: { speed: 1, health: 1000, defence: 0 },
    }),
  ]

  const state = advanceBattle(makeBattle(actor, enemies), { rng: () => 0.99 })
  const skill = state.log.find(event => event.type === 'skill' && event.sourceId === 'bouncer')

  assert.deepEqual(skill.targetIds, ['front-primary', 'back-one', 'back-two'])
  assert.equal(state.units.find(unit => unit.id === 'front-secondary').health, 0)
  assert.ok(state.log.some(event => event.type === 'reaction' && event.reaction === 'Breaker Wave'))
})
 

test('Rooted rescales the pending action delay when applied between turns', () => {
  const actor = makeUnit('rooting-actor', {
    stats: { speed: 1000 },
    skills: {
      basic: makeDamageSkill({ status: { id: 'Rooted', chance: 100 } }),
    },
  })
  const target = makeUnit('rooted-target', {
    stats: { speed: 100, health: 1000, defence: 0 },
    skills: { basic: makeDamageSkill() },
  })

  const initial = makeBattle(actor, [target])
  assert.equal(initial.units.find(unit => unit.id === 'rooted-target').nextActionAt, 100)
  const state = advanceBattle(initial, { rng: () => 0.99 })
  const rooted = state.units.find(unit => unit.id === 'rooted-target')

  assert.equal(getEffectiveStats(rooted).speed, 90)
  assert.equal(rooted.nextActionAt, 110)
})

test('Neri approved skill coefficients and conditional bonus are executable',()=>{
 const hero=demoHeroes.find(h=>h.id==='neri')
 assert.equal(hero.power+hero.magic+hero.focus,90)
 const basic=getHeroSkillDefinition(hero,'basic'),ultimate=getHeroSkillDefinition(hero,'ultimate')
 assert.deepEqual(basic.damageCoefficients,[125])
 assert.equal(basic.status.chance,50)
 assert.deepEqual(ultimate.damageCoefficients,[110])
 assert.deepEqual(ultimate.damageBonus,{targetStatus:'Soaked',percent:25})
 const run=bonus=>{
  const actor=makeUnit('neri',{gauge:100,stats:{speed:1000},skills:{basic,ultimate:{...ultimate,damageBonus:bonus}}})
  const target=makeUnit('target',{stats:{speed:1,defence:0},statuses:[{id:'Soaked',turnsRemaining:2}]})
  return 1000-advanceBattle(makeBattle(actor,[target]),{rng:()=>.99}).units.find(u=>u.id==='target').health
 }
 assert.ok(run(ultimate.damageBonus)>run(undefined))
})
test('queue preview is nonmutating, repeats fast units and excludes defeated units',()=>{
 const state=makeBattle(makeUnit('fast',{stats:{speed:1000}}),[makeUnit('slow',{stats:{speed:1}}),makeUnit('dead',{health:0})])
 const snapshot=JSON.stringify(state)
 const order=previewActionOrder(state,5)
 assert.equal(order[0].id,nextBattleActor(state).id)
 assert.deepEqual(order.map(u=>u.id),Array(5).fill('fast'))
 assert.equal(JSON.stringify(state),snapshot)
 assert.deepEqual(previewActionOrder({...state,status:'victory'}),[])
})
