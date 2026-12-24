import test from 'node:test'
import assert from 'node:assert/strict'
import { impactPresentation, cutInPresentation } from '../src/playground/combat/feedbackPresentation.js'
test('impact flash decays and recoil mirrors by side',()=>{
 assert.equal(impactPresentation(0,{hit:true}).flash,.65)
 assert.equal(impactPresentation(.3,{hit:true}).flash,0)
 assert.equal(impactPresentation(.3,{hit:true}).recoil,-impactPresentation(.3,{hit:true,enemy:true}).recoil)
 assert.equal(impactPresentation(.3).recoil,0)
})
test('reduced motion preserves readable feedback without displacement',()=>{
 for(const p of [0,.25,.5,1]){
  const v=impactPresentation(p,{hit:true,reducedMotion:true})
  assert.equal(v.flash,0);assert.equal(v.recoil,0);assert.equal(v.numberOffset,0);assert.equal(v.effectOpacity,.85)
  assert.deepEqual(cutInPresentation(p,true),{opacity:1,offset:0})
 }
})
test('cut-in fades at both boundaries and remains visible mid-phase',()=>{
 assert.equal(cutInPresentation(0).opacity,0)
 assert.equal(cutInPresentation(.5).opacity,1)
 assert.equal(cutInPresentation(1).opacity,0)
 assert.equal(cutInPresentation(-1).offset,-36)
 assert.equal(cutInPresentation(0,false,true).offset,36)
})
