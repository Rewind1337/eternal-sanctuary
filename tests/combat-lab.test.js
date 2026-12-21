import { test } from 'node:test'
import assert from 'node:assert/strict'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { createLabConfig, createLabSession, runLabBatch, summarizeLabBattle, validateLabConfig } from '../src/game/combat/combatLab.js'
import { advanceCombatSession } from '../src/game/combat/battleSession.js'
import { advanceBattle, createBattleState } from '../src/game/combat/combatEngine.js'

const single = () => ({ ...createLabConfig(), runs: 1 })
const finish = input => {
  let session = input
  while (session.status === 'ongoing') session = advanceCombatSession(session)
  return session
}

test('lab permits empty slots and mirrored heroes but rejects duplicates within one team', () => {
  const config = single()
  config.ally = [null, 'tessa', null, null, null]
  config.enemy = [null, null, null, 'tessa', null]
  const session = createLabSession(config)
  assert.deepEqual(session.battle.units.map(unit => [unit.id,unit.position]), [['ally:tessa','F2'],['enemy:tessa','B2']])
  config.ally[0] = 'tessa'
  assert.throws(() => validateLabConfig(config), /one slot/)
})

test('lab rejects malformed setup rather than simulating invalid values', () => {
  const scenarios = [
    config => { config.ally = [null,null,null,null,null] },
    config => { config.enemy = ['unknown',null,null,null,null] },
    config => { config.ally = ['tessa'] },
    config => { config.seed = -1 },
    config => { config.seed = 4294967296 },
    config => { config.seed = 1.5 },
    config => { config.runs = 100000 },
    config => { config.maximumActions = 0 },
    config => { config.maximumActions = 1001 },
    config => { config.modifiers.ally.health = NaN },
    config => { config.modifiers.enemy.speed = 401 },
    config => { config.modifiers.enemy.offence = '' },
  ]
  for (const change of scenarios) {
    const config = single()
    change(config)
    assert.throws(() => validateLabConfig(config))
  }
})

test('test-only modifiers use independent team stats and do not mutate roster or setup', () => {
  const config = single()
  config.ally = ['tessa',null,null,null,null]
  config.enemy = ['tessa',null,null,null,null]
  config.modifiers.ally = {health:200,offence:150,defence:50,speed:125}
  const before = JSON.stringify(config)
  const rosterBefore = JSON.stringify(demoHeroes)
  const { battle } = createLabSession(config)
  const [a,b] = battle.units
  assert.equal(a.maxHealth,b.maxHealth*2)
  assert.equal(a.stats.power,Math.round(b.stats.power*1.5))
  assert.equal(a.stats.magic,Math.round(b.stats.magic*1.5))
  assert.equal(a.stats.focus,Math.round(b.stats.focus*1.5))
  assert.equal(a.stats.defence,Math.round(b.stats.defence*.5))
  assert.equal(a.stats.speed,Math.round(b.stats.speed*1.25))
  runLabBatch(config)
  assert.equal(JSON.stringify(config),before)
  assert.equal(JSON.stringify(demoHeroes),rosterBefore)
})

test('batch result exactly repeats for the same setup and seed', () => {
  const config = { ...single(), runs:10 }
  assert.deepEqual(runLabBatch(config),runLabBatch(config))
  const other = runLabBatch({...config,seed:43})
  assert.notDeepEqual(other.first.events,runLabBatch(config).first.events)
})

test('first trace is exactly the live session for its seed', () => {
  const config = {...single(),runs:10,seed:765}
  const result = runLabBatch(config)
  const session = finish(createLabSession(config))
  assert.equal(result.first.seed,765)
  assert.equal(result.first.status,session.status)
  assert.deepEqual(result.first.events,session.battle.log)
  assert.deepEqual(result.first.units,session.battle.units)
})

test('aggregate outcomes, average action count and progress reflect all trials', () => {
  const config = {...single(),runs:10,seed:4294967291}
  const progress = []
  const result = runLabBatch(config,{onProgress:(done,total)=>progress.push([done,total])})
  const sessions = Array.from({length:10},(_,i)=>finish(createLabSession(config,(config.seed+i)>>>0)))
  assert.equal(Object.values(result.outcomes).reduce((a,b)=>a+b),10)
  assert.equal(result.meanActions,sessions.reduce((sum,session)=>sum+session.battle.actionCount,0)/10)
  assert.equal(result.shortest,Math.min(...sessions.map(session=>session.battle.actionCount)))
  assert.equal(result.longest,Math.max(...sessions.map(session=>session.battle.actionCount)))
  assert.deepEqual(progress,[[10,10]])
  for (const [outcome,count] of Object.entries(result.outcomes)) assert.equal(count,sessions.filter(session=>session.status===outcome).length)
})

test('timeout remains separate from win/loss and every trial obeys action limit', () => {
  const result = runLabBatch({...single(),runs:10,maximumActions:1})
  assert.deepEqual(result.outcomes,{victory:0,defeat:0,draw:0,timeout:10})
  assert.equal(result.meanActions,1)
  assert.equal(result.longest,1)
})

test('damage totals reconcile HP and shield amounts, received and unattributed damage', () => {
  const result = runLabBatch({...single(),runs:10})
  for (const side of ['ally','enemy']) {
    const mine = result.average.filter(row=>row.side===side)
    const theirs = result.average.filter(row=>row.side!==side)
    const sum = (rows,field)=>rows.reduce((total,row)=>total+row[field],0)
    assert.ok(Math.abs(sum(mine,'damage')-sum(mine,'healthDamage')-sum(mine,'shieldDamage'))<1e-8)
    assert.ok(Math.abs(result.sides[side].damage-sum(theirs,'received'))<1e-8)
    assert.ok(Math.abs(result.sides[side].damage-sum(mine,'damage')-result.sides[side].unattributed)<1e-8)
    assert.ok(mine.every(row=>row.critRate>=0 && row.critRate<=1 && row.survived>=0 && row.survived<=1))
  }
})

test('one trial contribution and action counts equal actual events', () => {
  const config = single()
  const session = finish(createLabSession(config))
  const report = summarizeLabBattle(session)
  const result = runLabBatch(config)
  for (const row of report.rows) {
    const observed = result.average.find(item=>item.id===row.id)
    assert.equal(observed.damage,row.damage)
    assert.equal(observed.basics+observed.ultimates,session.battle.log.filter(event=>event.type==='skill' && event.sourceId===row.id).length)
    assert.equal(observed.survived,Number(session.battle.units.find(unit=>unit.id===row.id).health>0))
  }
})

test('damage trace records exact arithmetic and caps applied damage at remaining HP and shield', () => {
  const skill = {name:'Strike',scaling:'Power',targetPattern:'single',damageCoefficients:[100]}
  const state = createBattleState({
    allies:[{id:'a',aspect:'Verdant',stats:{power:100,speed:1000,criticalRate:100,criticalDamage:150},skills:{basic:skill}}],
    enemies:[{id:'b',aspect:'Tidal',stats:{health:10,defence:100,speed:1},shield:4}],
  })
  const next=advanceBattle(state,{rng:()=>0})
  const hit=next.log.find(event=>event.type==='damage')
  assert.equal(hit.calculation.raw,100)
  assert.equal(hit.calculation.aspectMultiplier,1.5)
  assert.equal(hit.calculation.defenceMultiplier,.5)
  assert.equal(hit.calculation.criticalMultiplier,1.5)
  assert.equal(hit.calculation.amount,112.5)
  assert.equal(hit.amount,14)
  assert.equal(hit.healthDamage,10)
  assert.equal(hit.shieldDamage,4)
  assert.equal(next.status,'victory')
})

test('battle with an already defeated side resolves without phantom action', () => {
  for (const [allyHealth,enemyHealth,expected] of [[0,0,'draw'],[0,100,'defeat'],[100,0,'victory']]) {
    const state=createBattleState({allies:[{id:'a',currentHealth:allyHealth}],enemies:[{id:'b',currentHealth:enemyHealth}]})
    const next=advanceBattle(state)
    assert.equal(next.status,expected)
    assert.equal(next.actionCount,0)
    assert.deepEqual(next.log.map(event=>event.type),['battle-end'])
    assert.equal(advanceBattle(next),next)
  }
})

test('all 25 heroes execute both Basic and Ultimate in real resolver actions', () => {
  for (const hero of demoHeroes) {
    for (const slot of ['basic','ultimate']) {
      const initial=createBattleState({
        allies:[{id:'actor',hero,stats:{...hero,speed:1000},gauge:slot==='ultimate'?100:0}],
        enemies:[{id:'target',stats:{health:10000,speed:1}}],
      })
      const state=advanceBattle(initial,{rng:()=>.1})
      const skill=state.log.find(event=>event.type==='skill')
      assert.equal(skill?.skillSlot,slot,hero.id)
      assert.equal(skill?.skillName,slot==='basic'?hero.basicSkill.name:hero.ultimateSkill.name,hero.id)
      for (const unit of state.units) {
        assert.ok(Number.isFinite(unit.health) && unit.health>=0 && unit.health<=unit.maxHealth,hero.id)
        assert.ok(Number.isFinite(unit.shield) && unit.shield>=0,hero.id)
        assert.ok(Number.isFinite(unit.gauge) && unit.gauge>=0 && unit.gauge<=100,hero.id)
      }
    }
  }
})

test('all 625 ordered one-versus-one roster matchups produce finite, bounded outcomes', () => {
  const config={...single(),maximumActions:200}
  for (const ally of demoHeroes) for (const enemy of demoHeroes) {
    const session=finish(createLabSession({...config,ally:[ally.id,null,null,null,null],enemy:[enemy.id,null,null,null,null]}))
    assert.ok(['victory','defeat','draw','timeout'].includes(session.status),ally.id+' vs '+enemy.id)
    assert.ok(session.battle.actionCount<=200)
    for (const unit of session.battle.units) {
      assert.ok(Number.isFinite(unit.health) && unit.health>=0 && unit.health<=unit.maxHealth)
      assert.ok(Number.isFinite(unit.gauge) && unit.gauge>=0 && unit.gauge<=100)
    }
    assert.ok(session.battle.log.every(event=>Number.isFinite(event.time) && (event.amount===undefined || Number.isFinite(event.amount))))
  }
})
