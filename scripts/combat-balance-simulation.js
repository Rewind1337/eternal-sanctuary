import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { advanceBattle, createBattleState } from '../src/game/combat/combatEngine.js'
import { getHeroSkillDefinition } from '../src/game/combat/heroSkillData.js'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import process from 'node:process'

export const COMPARISON_TEAM_SIZES = [1, 3, 5]

export const COMPARISON_FORMATIONS = [
  { id: 'front-one', label: 'One Front', positions: ['F1'] },
  { id: 'front-pair', label: 'Front Pair', positions: ['F1', 'F2'] },
  { id: 'front-one-three-back', label: 'One Front + 3 Back', positions: ['F1', 'B1', 'B2', 'B3'] },
  { id: 'compact-five', label: 'Full Formation', positions: ['F1', 'F2', 'B1', 'B2', 'B3'] },
  { id: 'backline-three', label: 'Back Row Only', positions: ['B1', 'B2', 'B3'] },
]

export const COMPARISON_SKILLS = [
  { id: 'single', label: 'Single target', heroId: 'sable', slot: 'ultimate' },
  { id: 'two-target', label: 'Two random targets', heroId: 'ilyra', slot: 'basic' },
  { id: 'adjacent', label: 'Adjacent', heroId: 'dax', slot: 'ultimate' },
  { id: 'bounce', label: 'Bounce (up to 3)', heroId: 'rook', slot: 'ultimate' },
  { id: 'all-enemies', label: 'All enemies', heroId: 'neri', slot: 'ultimate' },
]

const BASELINE_UNIT_STATS = {
  power: 100,
  magic: 100,
  focus: 100,
  health: 10000,
  defence: 50,
  speed: 1000,
  criticalRate: 0,
  criticalDamage: 150,
  effectAccuracy: 0,
  effectResistance: 0,
}

const ENEMY_STATS = {
  power: 10,
  magic: 10,
  focus: 10,
  health: 1000000,
  defence: 50,
  speed: 1,
  criticalRate: 0,
  criticalDamage: 150,
  effectAccuracy: 0,
  effectResistance: 0,
}

const ALLY_POSITIONS = ['F1', 'F2', 'B1', 'B2', 'B3']

function roundToTwo(value) {
  return Math.round(value * 100) / 100
}

function runTeamCycle(profile, formation, teamSize) {
  const hero = demoHeroes.find(item => item.id === profile.heroId)
  if (!hero) throw new Error('Unknown comparison hero: ' + profile.heroId)

  const skill = getHeroSkillDefinition(hero, profile.slot)
  const actorIds = new Set(Array.from({ length: teamSize }, (_, index) => hero.id + '-copy-' + (index + 1)))
  const allies = [...actorIds].map((id, index) => ({
    id,
    name: hero.name + ' · Test ' + (index + 1),
    hero,
    aspect: 'Neutral',
    position: ALLY_POSITIONS[index],
    gauge: profile.slot === 'ultimate' ? 100 : 0,
    stats: { ...BASELINE_UNIT_STATS },
    skills: { basic: skill, ultimate: skill },
  }))
  const enemies = formation.positions.map(position => ({
    id: formation.id + '-' + position.toLowerCase(),
    name: 'Neutral test target ' + position,
    aspect: 'Neutral',
    position,
    stats: { ...ENEMY_STATS },
  }))

  let state = createBattleState({ allies, enemies })
  for (let action = 0; action < teamSize; action += 1) {
    state = advanceBattle(state, { rng: () => 0.99 })
  }

  const skillEvents = state.log.filter(event => event.type === 'skill' && actorIds.has(event.sourceId))
  if (skillEvents.length !== teamSize) {
    throw new Error(
      profile.label + ' expected ' + teamSize + ' team actions but resolved ' + skillEvents.length
      + ' against ' + formation.label
    )
  }

  const damageByTarget = {}
  for (const event of state.log) {
    if (event.type !== 'damage' || event.damageKind !== 'direct' || !actorIds.has(event.sourceId)) continue
    damageByTarget[event.targetId] = (damageByTarget[event.targetId] ?? 0) + event.amount
  }
  const totalDamage = Object.values(damageByTarget).reduce((total, amount) => total + amount, 0)
  const uniqueTargets = Object.keys(damageByTarget).length
  const targetsPerAction = skillEvents.reduce((total, event) => total + event.targetIds.length, 0) / teamSize

  return {
    actions: skillEvents.length,
    totalDamage,
    damagePerAction: roundToTwo(totalDamage / teamSize),
    targetsPerAction: roundToTwo(targetsPerAction),
    uniqueTargets,
    averageDamagePerTarget: uniqueTargets ? roundToTwo(totalDamage / uniqueTargets) : 0,
    damageByTarget,
  }
}

export function runCombatBalanceSimulation() {
  const results = []
  for (const formation of COMPARISON_FORMATIONS) {
    for (const profile of COMPARISON_SKILLS) {
      const byTeamSize = Object.fromEntries(COMPARISON_TEAM_SIZES.map(teamSize => [
        teamSize,
        runTeamCycle(profile, formation, teamSize),
      ]))
      results.push({
        formationId: formation.id,
        formationLabel: formation.label,
        enemyCount: formation.positions.length,
        patternId: profile.id,
        patternLabel: profile.label,
        heroId: profile.heroId,
        slot: profile.slot,
        skillName: getHeroSkillDefinition(demoHeroes.find(hero => hero.id === profile.heroId), profile.slot).name,
        byTeamSize,
      })
    }
  }
  return results
}

export function renderCombatBalanceReport(results = runCombatBalanceSimulation()) {
  const lines = [
    '# Combat Balance Comparison',
    '',
    'Controlled damage comparison using real roster skill coefficients and target patterns.',
    '',
    'Fixture: each attacker has 100 in Power / Magic / Focus, 0% Critical Rate and Neutral Aspect. Each enemy has 1,000,000 Health, 50 Defence, Neutral Aspect and no active statuses. Critical hits are disabled; the deterministic random source makes Ilyra’s 60% status chance fail so the comparison isolates direct damage.',
    '',
    'Team sizes use 1, 3 or 5 identical neutralized copies of the reference skill holder, each taking one action. They are test actors, not a recommended or legal roster composition. Damage values are rounded per hit using the engine’s normal resolution.',
    '',
  ]

  for (const formation of COMPARISON_FORMATIONS) {
    lines.push('## ' + formation.label + ' (' + formation.positions.length + ' enemies)', '')
    lines.push('| Skill pattern | Reference skill | Targets / action | Avg. damage / action | 1-unit total | 3-unit total | 5-unit total |')
    lines.push('|---|---|---:|---:|---:|---:|---:|')
    for (const result of results.filter(item => item.formationId === formation.id)) {
      const one = result.byTeamSize[1]
      lines.push(
        '| ' + result.patternLabel
        + ' | ' + result.skillName
        + ' (' + result.heroId + ')'
        + ' | ' + one.targetsPerAction
        + ' | ' + one.damagePerAction.toLocaleString('en-US')
        + ' | ' + result.byTeamSize[1].totalDamage.toLocaleString('en-US')
        + ' | ' + result.byTeamSize[3].totalDamage.toLocaleString('en-US')
        + ' | ' + result.byTeamSize[5].totalDamage.toLocaleString('en-US')
        + ' |'
      )
    }
    lines.push('')
  }

  lines.push(
    '## Interpretation',
    '',
    '- This is a targeting / coefficient baseline, not a campaign difficulty estimate. Enemy Health is intentionally too high to end the test early.',
    '- Defence and Aspect are held constant so the table compares skill patterns rather than hero-vs-enemy matchup quality.',
    '- The 1-, 3- and 5-unit totals show how many applications a team can produce when every test actor gets exactly one action; they are not full-battle DPS or time-to-kill measurements.',
    '- Front Row protection limits ordinary random / lowest-Health targeting to living Front Row units while any Front unit remains. All-enemy skills ignore that restriction; adjacent skills can also hit adjacent Back Row units.',
    '- Run this script with npm run simulate:combat. GitHub Actions also executes it on pushes and pull requests.',
    '',
  )
  return lines.join('\n')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(renderCombatBalanceReport())
}
