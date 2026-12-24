import test from 'node:test'
import assert from 'node:assert/strict'
import { createBattleState, previewActionOrder } from '../src/game/combat/combatEngine.js'
import { playbackActionOrder, advancePlaybackPhase } from '../src/playground/combat/combatPlayback.js'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
test('pending action appears once across visual phases, forecast uses resolved schedule',()=>{
 const battle=createBattleState({allies:[{id:'a',hero:demoHeroes[0]}],enemies:[{id:'b',hero:demoHeroes[1]}]})
 const actor=previewActionOrder(battle,1)[0]
 const next={...battle,units:battle.units.map(u=>u.id===actor.id?{...u,nextActionAt:u.nextActionAt+100000}:u)}
 const session={battle,status:'ongoing'}
 const state={session,plan:{next:{...session,battle:next},frames:[{kind:'approach',skill:{sourceId:actor.id}},{kind:'impact',skill:{sourceId:actor.id}}]},index:0,elapsed:0}
 const expected=[actor.id,...previewActionOrder(next,4).map(u=>u.id)]
 assert.deepEqual(playbackActionOrder(state).map(u=>u.id),expected)
 const impact=advancePlaybackPhase(state)
 assert.deepEqual(playbackActionOrder(impact).map(u=>u.id),expected)
 const settled=advancePlaybackPhase(impact)
 assert.deepEqual(playbackActionOrder(settled).map(u=>u.id),previewActionOrder(next,5).map(u=>u.id))
 assert.equal(expected[0],actor.id)
 assert.notEqual(expected[1],actor.id)
 assert.ok(new Set(expected).size<expected.length)
})
