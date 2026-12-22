import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createCombatSession } from '../src/game/combat/battleSession.js'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { enemyRoster } from '../src/game/data/enemyRoster.js'
import { createPlaybackState, advancePlaybackPhase, currentPlaybackFrame, tickPlayback } from '../src/playground/combat/combatPlayback.js'
import { battleRosterSlots, ultimateCutIn } from '../src/playground/combat/battleHud.js'
import { abilityArtworkKey, abilitySlot, unitAbilities } from '../src/data/skillArtwork.js'

const hero = id => demoHeroes.find(h=>h.id===id)
const creature = id => enemyRoster.find(e=>e.id===id)
const foe = (id,position) => ({id,position,stats:{health:10000,speed:1,defence:0,criticalRate:0}})

test('both rails keep exact formation order and retain defeated units and vacancies',()=>{
  const units=[
    {id:'enemy:1',side:'enemy',position:'B3',health:0},
    {id:'ally:1',side:'ally',position:'B2',health:200},
    {id:'enemy:2',side:'enemy',position:'F1',health:100},
    {id:'ally:2',side:'ally',position:'F2',health:0},
  ]
  assert.deepEqual(battleRosterSlots(units,'ally').map(u=>u?.id??null),[null,'ally:2',null,'ally:1',null])
  assert.deepEqual(battleRosterSlots(units,'enemy').map(u=>u?.id??null),['enemy:2',null,null,null,'enemy:1'])
  assert.equal(battleRosterSlots(units,'enemy')[4].health,0)
})

test('Ultimate cut-in follows all beats of one multi-hit action and vanishes before next action',()=>{
  const session=createCombatSession({allies:[{id:'ally:pip',hero:hero('pip'),gauge:100}],waves:[[foe('enemy:1','F1')]],seed:12})
  let p=createPlaybackState(session)
  assert.equal(ultimateCutIn(p),null)
  p=advancePlaybackPhase(p)
  assert.equal(ultimateCutIn(p).actor.id,'ally:pip')
  const key=ultimateCutIn(p).key
  let last=-1, beats=0
  while(p.plan) {
    const cut=ultimateCutIn(p)
    assert.equal(cut.key,key)
    assert.ok(cut.progress>last)
    last=cut.progress
    beats++
    p=advancePlaybackPhase(p)
  }
  assert.equal(beats,6)
  assert.equal(ultimateCutIn(p),null)
  assert.equal(ultimateCutIn(advancePlaybackPhase(p)),null)
})

test('an enemy Ultimate uses its own normalized identity and respects reduced-motion frames',()=>{
  const boss=creature('iron-foundry')
  const session=createCombatSession({allies:[foe('ally:1','F1')],waves:[[{id:'enemy:boss:iron-foundry',hero:boss,gauge:100}]],seed:15})
  const p=advancePlaybackPhase(createPlaybackState(session),{reducedMotion:true})
  const cut=ultimateCutIn(p)
  assert.equal(cut.actor.side,'enemy')
  assert.equal(cut.actor.definitionId,boss.id)
  assert.equal(cut.skillName,boss.skills.ultimate.name)
  assert.equal(abilityArtworkKey(cut.actor,cut.actor.ultimateSkill),'enemies/machine/iron-foundry-pressure-vent')
  assert.equal(abilitySlot(cut.actor,cut.actor.ultimateSkill),'ultimate')
  assert.ok(ultimateCutIn(tickPlayback(p,35,{reducedMotion:true})).progress>cut.progress)
  assert.equal(currentPlaybackFrame(p).units.find(u=>u.id===cut.actor.id).gauge,0)
})

test('turn-start damage and basic actions do not publish Ultimate cut-ins',()=>{
  const session=createCombatSession({allies:[{id:'ally:tessa',hero:hero('tessa'),gauge:100,statuses:[{id:'Bleed',turnsRemaining:1}]}],waves:[[foe('enemy:1','F1')]],seed:12})
  let p=advancePlaybackPhase(createPlaybackState(session))
  assert.equal(currentPlaybackFrame(p).skill,null)
  assert.equal(ultimateCutIn(p),null)
  p=advancePlaybackPhase(p)
  assert.equal(ultimateCutIn(p).progress,0)
  assert.equal(ultimateCutIn(advancePlaybackPhase(createPlaybackState(createCombatSession({allies:[{hero:hero('tessa')}],waves:[[foe('enemy:2','F1')]]})))),null)
})

test('ability slots include only defined enemy abilities and use unique canonical paths',()=>{
  const keys=[]
  for(const enemy of enemyRoster){
    const abilities=unitAbilities(enemy)
    assert.equal(abilities.length,{Regular:1,Elite:2,Boss:3}[enemy.classification])
    for(const {slot,skill} of abilities){
      assert.equal(abilitySlot(enemy,skill),slot)
      keys.push(abilityArtworkKey(enemy,skill))
    }
  }
  assert.equal(keys.length,45)
  assert.equal(new Set(keys).size,45)
})
