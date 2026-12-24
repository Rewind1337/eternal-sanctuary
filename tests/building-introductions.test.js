import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizeIntroductions,introductionStep,advanceIntroductions} from '../src/game/data/buildingIntroductions.js'
const fixture=()=>({tutorial:{version:1,completed:true},playground:{scenario:'fresh'},sanctuary:{unlockedBuildingIds:['conservatory','grand-archive']},resources:{aether:0}})
test('legacy saves show optional introductions only after onboarding and unlock',()=>{
 const s=fixture()
 assert.equal(introductionStep(s,'conservatory'),'start')
 assert.equal(introductionStep({...s,tutorial:{version:1,completed:false}},'conservatory'),null)
 assert.equal(introductionStep({...s,sanctuary:{unlockedBuildingIds:[]}},'conservatory'),null)
 assert.deepEqual(normalizeIntroductions({conservatory:'invalid'}),{conservatory:'pending','grand-archive':'pending'})
})
test('plant and harvest progress; dismissal persists',()=>{
 let s=fixture()
 s=advanceIntroductions(s,{...s},{type:'garden/plant'})
 assert.equal(introductionStep(s,'conservatory'),'collect')
 s=advanceIntroductions(s,{...s},{type:'garden/harvest'})
 assert.equal(introductionStep(s,'conservatory'),null)
 s=advanceIntroductions(s,s,{type:'introduction/dismiss',payload:{id:'grand-archive'}})
 assert.equal(normalizeIntroductions(s.buildingIntroductions)['grand-archive'],'dismissed')
 assert.equal(introductionStep(s,'grand-archive'),null)
})
test('archive collection requires actual resource gain',()=>{
 let s=fixture()
 s=advanceIntroductions(s,{...s},{type:'production/selectable',payload:{id:'grand-archive',selection:'aether'}})
 assert.equal(introductionStep(s,'grand-archive'),'collect')
 s=advanceIntroductions(s,{...s},{type:'production/selectable',payload:{id:'grand-archive',collect:true}})
 assert.equal(introductionStep(s,'grand-archive'),'collect')
 s=advanceIntroductions(s,{...s,resources:{aether:1}},{type:'production/selectable',payload:{id:'grand-archive',collect:true}})
 assert.equal(introductionStep(s,'grand-archive'),null)
})
