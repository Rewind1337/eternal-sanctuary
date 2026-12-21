import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { createCombatSession, advanceCombatSession, createRosterEncounter, summarizeCombat } from '../src/game/combat/battleSession.js'
import { skillPresentation, resolveSkillPresentation, impactEffect, projectileEffect } from '../src/playground/combat/skillPresentation.js'
import { buildCombatPlayback, createPlaybackState, advancePlaybackPhase, tickPlayback, currentPlaybackFrame, groupSkillEvents, visualEffectForEvent } from '../src/playground/combat/combatPlayback.js'

const roster = new Map(demoHeroes.map(hero=>[hero.id,hero]))
const enemy = (id, hp=10000) => ({ id, stats:{ health:hp, speed:1, defence:0, criticalRate:0 } })
function action(id, ultimate=false, opponents=3, extra={}) {
  const hero = roster.get(id)
  const session = createCombatSession({allies:[{id:'ally:'+id, hero, gauge:ultimate?100:0,...extra}],waves:[Array.from({length:opponents},(_,i)=>enemy('enemy:'+i))],seed:123})
  const next = advanceCombatSession(session)
  return {session,next,frames:buildCombatPlayback(session,next)}
}
const damage = frame => frame.events.filter(e=>e.type==='damage'&&e.damageKind==='direct')
const impactFrames = frames => frames.filter(f=>f.kind==='impact')
const exists = sprite => existsSync(new URL('../src/assets/combat-effects/'+sprite+'.webp',import.meta.url))

test('all 50 canonical skills have deliberate art profiles and the assigned sprites exist',()=>{
  assert.equal(Object.keys(skillPresentation).length,25)
  for(const hero of demoHeroes) for(const slot of ['basic','ultimate']){
    const profile=resolveSkillPresentation({id:'enemy:0:'+hero.id,aspect:hero.aspect},slot)
    assert.equal(profile,skillPresentation[hero.id][slot])
    assert.ok(exists(impactEffect(profile)))
    if(profile.delivery==='projectile') assert.ok(exists(projectileEffect(profile)))
  }
  assert.equal(resolveSkillPresentation({id:'ally:garrick',aspect:'Verdant'},'basic').family,'physical')
  assert.equal(resolveSkillPresentation({id:'ally:unknown',aspect:'Tidal'},'basic').family,'tidal')
})

test('projectile keeps target health unchanged until actual impact, then displays resolved values',()=>{
  const {session,next,frames}=action('garrick')
  assert.equal(frames[0].kind,'approach')
  assert.equal(frames[0].travels.length,1)
  assert.equal(frames[0].travels[0].sprite,'physical_projectile')
  assert.deepEqual(frames[0].units,session.battle.units)
  const hit=impactFrames(frames)[0]
  assert.ok(damage(hit).length)
  assert.deepEqual(hit.units,next.battle.units)
  assert.equal(visualEffectForEvent(damage(hit)[0],hit.profile,hit.area),'physical_impact')
})

test('melee lunges toward the selected target without a travelling projectile',()=>{
  const {frames}=action('aric')
  assert.equal(frames[0].lungeTargetId,frames[0].skill.targetIds[0])
  assert.deepEqual(frames[0].travels,[])
  assert.equal(impactEffect(frames[0].profile),'physical_slash')
})

test('AoE and random-two hit all actual targets simultaneously, with separate target effects',()=>{
  for (const [hero,ultimate,count] of [['vexa',true,3],['maren',false,2]]) {
    const {frames,next}=action(hero,ultimate)
    const impacts=impactFrames(frames)
    assert.equal(impacts.length,1)
    assert.equal(damage(impacts[0]).length,count)
    assert.equal(new Set(damage(impacts[0]).map(e=>e.targetId)).size,count)
    assert.deepEqual(impacts[0].units,next.battle.units)
    if(hero==='vexa') {
      assert.equal(frames[0].travels.length,3)
      assert.equal(visualEffectForEvent(damage(impacts[0])[0],impacts[0].profile,true),'machine_area')
    }
  }
})

test('bounce begins at caster and each subsequent projectile travels from the previous resolved target',()=>{
  const {frames}=action('rook',true)
  const approaches=frames.filter(f=>f.kind==='approach')
  assert.equal(approaches.length,3)
  const [first,second,third]=approaches.map(f=>f.travels[0])
  assert.equal(first.fromId,'ally:rook')
  assert.equal(second.fromId,first.toId)
  assert.equal(third.fromId,second.toId)
  assert.equal(new Set([first.toId,second.toId,third.toId]).size,3)
  assert.ok(impactFrames(frames).every(f=>damage(f).length===1))
})

test('three-hit skill publishes separate damage events and incremental health, without mutating input',()=>{
  const {session,next,frames}=action('pip',true)
  const initialHealth=session.battle.units.find(u=>u.id==='enemy:0').health
  const hits=impactFrames(frames)
  assert.equal(hits.length,3)
  let health=initialHealth
  for(const hit of hits){
    const [event]=damage(hit)
    assert.equal(damage(hit).length,1)
    health-=event.healthDamage
    assert.equal(hit.units.find(u=>u.id===event.targetId).health,health)
  }
  assert.equal(session.battle.units.find(u=>u.id==='enemy:0').health,initialHealth)
  assert.deepEqual(hits.at(-1).units,next.battle.units)
})

test('future multi-hit AoE groups the same hit index together even with target-major event order',()=>{
  const skill={sourceId:'a'}
  const hit=id=>({type:'damage',damageKind:'direct',sourceId:'a',targetId:id})
  const groups=groupSkillEvents([hit('x'),hit('x'),hit('x'),hit('y'),{type:'gauge',unitId:'a',amount:25},{type:'skill',sourceId:'a'}],skill,'three-hit-all-enemies')
  assert.deepEqual(groups.map(g=>g.filter(e=>e.type==='damage').map(e=>e.targetId)),[['x','y'],['x'],['x']])
  assert.ok(groups.at(-1).some(e=>e.type==='gauge'))
})

test('turn-start damage is shown before a cast; support-only Ultimate spends gauge without targeting enemies',()=>{
  const a=action('tessa',false,1,{statuses:[{id:'Bleed',turnsRemaining:1}]})
  assert.equal(a.frames[0].kind,'impact')
  assert.equal(a.frames[0].skill,null)
  assert.ok(a.frames[0].events.some(e=>e.damageKind==='bleed'))
  assert.equal(a.frames[1].kind,'approach')
  const b=action('orla',true)
  assert.equal(b.frames[0].units.find(u=>u.id==='ally:orla').gauge,0)
  assert.equal(b.frames[0].travels.length,0)
  assert.ok(impactFrames(b.frames)[0].events.some(e=>e.type==='shield'))
  assert.deepEqual(b.frames.at(-1).units,b.next.battle.units)
})

test('reduced motion disables lunge and projectile travel while retaining the same impact events',()=>{
  for(const id of ['garrick','aric','rook']){
    const {session,next,frames}=action(id,id==='rook')
    const reduced=buildCombatPlayback(session,next,{reducedMotion:true})
    assert.ok(reduced.every(f=>!f.lungeTargetId&&!f.travels.length))
    assert.deepEqual(reduced.flatMap(f=>f.events),frames.flatMap(f=>f.events))
    assert.deepEqual(reduced.at(-1).units,next.battle.units)
  }
})

test('resolver victory remains pending until final impact phase completes',()=>{
  const session=createCombatSession({allies:[{id:'ally:tessa',hero:roster.get('tessa')}],waves:[[enemy('foe',1)]]})
  let p=advancePlaybackPhase(createPlaybackState(session))
  assert.equal(p.session.status,'ongoing')
  assert.equal(p.plan.next.status,'victory')
  assert.equal(currentPlaybackFrame(p).kind,'approach')
  p=advancePlaybackPhase(p)
  assert.equal(currentPlaybackFrame(p).units.find(u=>u.id==='foe').health,0)
  assert.equal(p.session.status,'ongoing')
  p=advancePlaybackPhase(p)
  assert.equal(p.session.status,'victory')
  assert.equal(p.plan,null)
})

test('playback speed and reduced-motion choices never change seeded simulation outcomes',()=>{
  const create=()=>createRosterEncounter({roster:demoHeroes,teamIds:['tessa','corin','pip','rook','solenne'],stage:{stage:3,enemiesPerWave:2,waves:2},seed:72})
  let direct=create()
  while(direct.status==='ongoing')direct=advanceCombatSession(direct)
  for(const [delta,reducedMotion] of [[16,false],[32,false],[50,true]]){
    let state=createPlaybackState(create())
    let steps=0
    while(state.session.status==='ongoing' && steps++<200000)state=tickPlayback(state,delta,{reducedMotion})
    assert.ok(steps<200000)
    assert.deepEqual(state.session,direct)
    assert.deepEqual(summarizeCombat(state.session),summarizeCombat(direct))
  }
})
