import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
import gameReducer from '../src/game/state/gameReducer.js'
import {serializeGameSave,parseGameSave} from '../src/game/state/saveService.js'
const now = Date.parse('2026-12-27T23:59:59.999Z')
test('special summoning scroll is a persistent developer-grantable resource',()=>{
 const s=createInitialGameState(now)
 assert.equal(s.resources.specialSummoningScroll,0)
 const next=gameReducer(s,{type:'playground/resource',payload:{resource:'specialSummoningScroll',amount:3,operation:'add'}})
 assert.equal(next.resources.specialSummoningScroll,3)
 assert.equal(parseGameSave(serializeGameSave(next)).resources.specialSummoningScroll,3)
})
