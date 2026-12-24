import { enemyRoster, scaleEnemyStats } from '../data/enemyRoster.js'
import { advanceBattle, createBattleState, FORMATION_ORDER } from './combatEngine.js'

// One deterministic random stream per action: safe to replay and to use in React state updaters.
function actionRng(seed, wave, action) {
  let value = (seed ^ Math.imul(wave + 1, 0x9e3779b9) ^ Math.imul(action + 1, 0x85ebca6b)) >>> 0
  return () => {
    value = (value + 0x6d2b79f5) >>> 0
    let x = Math.imul(value ^ (value >>> 15), value | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

export function createCombatSession({ allies, waves, seed = 42, maximumActions = 500 }) {
  if (!waves?.length || waves.some(wave => !wave.length)) throw new Error('Combat requires nonempty waves.')
  const battle = createBattleState({ allies, enemies: waves[0] })
  return { battle, waves, seed, maximumActions, waveIndex: 0, status: 'ongoing', completedLogs: [], latestEvents: [], allies: battle.units.filter(unit => unit.side === 'ally') }
}

export function advanceCombatSession(session, options = {}) {
  if (session.status !== 'ongoing') return session
  const { battle, waves, waveIndex } = session
  if (battle.status === 'victory') {
    // Carry surviving units' combat state; rebase action and status timestamps for the new wave.
    const allies = battle.units.filter(unit => unit.side === 'ally' && unit.health > 0).map(unit => ({
      ...unit, currentHealth: unit.health, statuses: unit.statuses.map(status => ({ ...status, appliedAtAction: -1 })),
      skills: { basic: unit.basicSkill, ultimate: unit.ultimateSkill },
    }))
    const nextBattle = createBattleState({ allies, enemies: waves[waveIndex + 1], baseActionInterval: battle.config.baseActionInterval })
    for (const unit of nextBattle.units.filter(unit => unit.side === 'ally')) {
      const previous = battle.units.find(old => old.id === unit.id)
      unit.nextActionAt = Math.max(0, previous.nextActionAt - battle.currentTime)
      unit.passiveTriggered = previous.passiveTriggered
    }
    return { ...session, battle: nextBattle, waveIndex: waveIndex + 1,
      completedLogs: [...session.completedLogs, battle.log], latestEvents: [] }
  }
  const next = advanceBattle(battle, { ...options, rng: actionRng(session.seed, waveIndex, battle.actionCount) })
  if (next === battle) return session
  let status = next.status
  if (status === 'victory' && waveIndex + 1 < waves.length) status = 'ongoing'
  if (next.status === 'ongoing' && next.actionCount >= session.maximumActions) status = 'timeout'
  return { ...session, battle: next, status, latestEvents: next.log.slice(battle.log.length) }
}

// Prototype creature encounters use canonical base kits; authored scaling remains pending.
export function createRosterEncounter({ roster, teamIds, stage, sandbox = false, seed = 42 }) {
  const heroById = new Map(roster.map(hero => [hero.id, hero]))
  const used = new Set()
  const allies = teamIds.slice(0, 5).flatMap((id, index) => {
    if (!heroById.has(id) || used.has(id)) return []
    used.add(id)
    return [{ id: 'ally:' + id, hero: heroById.get(id), position: FORMATION_ORDER[index] }]
  })
  const waves = createEncounterWaves(stage, sandbox)
  return createCombatSession({ allies, waves, seed })
}

export function createEncounterWaves(stage, sandbox = false) {
  if(stage.bossChallenge){
    const hero=enemyRoster.find(enemy=>enemy.id===stage.bossId&&enemy.classification==='Boss')
    if(!hero)throw Error('Boss encounter unavailable.')
    return [[{id:'enemy:boss:'+hero.id,hero,level:stage.encounterLevel,stats:scaleEnemyStats(hero,stage.encounterLevel),position:FORMATION_ORDER[0]}]]
  }
  const aspect = stage.chapter?.aspect
  const regulars = enemyRoster.filter(enemy => enemy.classification === 'Regular' && !['Hollow','Radiant'].includes(enemy.aspect))
  const specialAspect = [5,10].includes(stage.stage) ? ({4:'Hollow',5:'Radiant'})[stage.chapter?.number] : undefined
  const elites = enemyRoster.filter(enemy => enemy.classification === 'Elite' && (specialAspect ? enemy.aspect===specialAspect : !['Hollow','Radiant'].includes(enemy.aspect)))
  const preferred = pool => [...pool.filter(enemy => enemy.aspect === aspect), ...pool.filter(enemy => enemy.aspect !== aspect)]
  const opponents = sandbox ? preferred(enemyRoster.filter(enemy => enemy.classification !== 'Boss')) : preferred(regulars)
  const count = sandbox ? 5 : stage.enemiesPerWave
  const waveCount = sandbox ? 1 : stage.waves
  if (!Number.isInteger(count) || count < 1 || count > 5 || !Number.isInteger(waveCount) || waveCount < 1 || opponents.length < count) {
    throw new Error('Encounter formation is not available.')
  }
  return Array.from({ length: waveCount }, (_, wave) => Array.from({ length: count }, (_, index) => {
    const pool = !sandbox && stage.stage % 5 === 0 && wave === waveCount - 1 && index === 0 ? preferred(elites) : opponents
    const hero = pool[((stage.stage - 1 + wave) * count + index) % pool.length]
    // Campaign enemies use two-thirds of their base combat stats; sandbox remains unmodified.
    const level = sandbox ? 1 : Math.min(100, ((stage.chapter?.number ?? 1)-1)*5 + Math.ceil(stage.stage*5/(stage.chapter?.stages?.length ?? 10)))
    const factor = stage.chapter?.number===1 && stage.stage===5 ? 0.4 : stage.chapter?.number===1 && stage.stage===4 ? 0.5 : 2/3
    const stats = sandbox ? undefined : scaleEnemyStats(hero, level, { health: factor, power: factor, magic: factor, focus: factor, defence: factor })
    return { id: 'enemy:' + wave + ':' + hero.id, hero, level, ...(stats ? { stats } : {}), position: FORMATION_ORDER[index] }
  }))
}

export function summarizeCombat(session) {
  const contributions = session.allies.map(unit => ({ id: unit.id, name: unit.name, damage: 0, healing: 0, shielding: 0, weaponProcs: 0 }))
  const byId = new Map(contributions.map(row => [row.id, row]))
  let statuses = 0
  let reactions = 0
  for (const log of [...session.completedLogs, session.battle.log]) {
    for (const event of log) {
      const row = byId.get(event.sourceId)
      if (!row) continue
      if (event.type === 'damage') row.damage += event.amount
      if (event.type === 'healing') row.healing += event.amount
      if (event.type === 'shield') row.shielding += event.amount
      if (event.type === 'status') statuses++
      if (event.type === 'reaction') reactions++
      if (event.type === 'weapon-proc' && event.success) row.weaponProcs++
    }
  }
  return { contributions, statuses, reactions, damage: contributions.reduce((sum, row) => sum + row.damage, 0), healing: contributions.reduce((sum, row) => sum + row.healing, 0) }
}

