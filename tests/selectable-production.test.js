import test from 'node:test'
import assert from 'node:assert/strict'
import {createInitialGameState} from '../src/game/state/initialGameState.js'
import {reduceSelectable,productionOptions} from '../src/game/data/selectableProduction.js'
const hour=3600000
test('archive preserves separate fractional balances when switching',()=>{
 let s=createInitialGameState(0)
 s=reduceSelectable(s,'grand-archive',0,'powerSkillManualVol1')
 s=reduceSelectable(s,'grand-archive',hour/2,'magicSkillManualVol1')
 assert.equal(s.selectableProduction['grand-archive'].bank.powerSkillManualVol1,.5)
 s=reduceSelectable(s,'grand-archive',hour,'powerSkillManualVol1')
 assert.equal(s.selectableProduction['grand-archive'].bank.magicSkillManualVol1,.5)
 assert.equal(reduceSelectable(s,'grand-archive',hour,'powerSkillManualVol4'),s)
})
test('shrine collection ceiling is shared across targets',()=>{
 let s=createInitialGameState(0)
 const options=productionOptions(s,'shrine'),id=options[0].id
 s=reduceSelectable(s,'shrine',0,id)
 s.selectableProduction.shrine.bank[id]=150
 s=reduceSelectable(s,'shrine',0,null,true)
 assert.equal(s.selectableProduction.shrine.claimed,100)
 assert.equal(s.selectableProduction.shrine.bank[id],50)
 const next=reduceSelectable(s,'shrine',0,null,true)
 assert.equal(next.heroes.fragments[id],s.heroes.fragments[id])
})

test('Shrine generation allowance resets at UTC midnight without resetting stored fragments',()=>{
 const midnight=86400000
 let s=createInitialGameState(0)
 const id=productionOptions(s,'shrine')[0].id
 s=reduceSelectable(s,'shrine',midnight-hour,id)
 s.selectableProduction.shrine.generated=100
 s=reduceSelectable(s,'shrine',midnight+hour,id)
 assert.ok(s.selectableProduction.shrine.generated>0)
 assert.equal(s.selectableProduction.shrine.bank[id],s.selectableProduction.shrine.generated)
 assert.equal(s.selectableProduction.shrine.day,'1970-01-02')
 assert.equal(reduceSelectable(s,'shrine',midnight+hour,'invalid'),s)
})

test('invalid output and backwards time cannot change selectable production',()=>{
 let s=createInitialGameState(0)
 s=reduceSelectable(s,'grand-archive',hour,'powerSkillManualVol1')
 assert.equal(reduceSelectable(s,'grand-archive',hour-1,'magicSkillManualVol1'),s)
 assert.equal(reduceSelectable(s,'grand-archive',hour,'starseal'),s)
 assert.equal(reduceSelectable(s,'alchemical-laboratory',hour,'starseal'),s)
})
