import test from 'node:test'
import assert from 'node:assert/strict'
import { spriteMetrics } from '../src/playground/combat/spriteMetrics.js'
import { getCombatPoseGeometry, poseScaleCorrections } from '../src/playground/combat/spriteGeometry.js'

test('all 50 units have five measured poses; standing poses respect individual calibration',()=>{
  const keys=Object.keys(spriteMetrics)
  assert.equal(keys.length,250)
  const idles=keys.filter(key=>key.endsWith('_side'))
  assert.equal(idles.length,50)
  for(const key of idles){
    const poses=[key,key+'_attack',key+(key.startsWith('heroes/')?'_hurt':'_recoil')]
    for(const rear of [false,true]){
      const idle=getCombatPoseGeometry(key,key,{rear})
      for(const pose of poses){
        const g=getCombatPoseGeometry(key,pose,{rear})
        const mirrored=getCombatPoseGeometry(key,pose,{rear,mirrored:true})
        assert.ok(g && mirrored,pose)
        assert.ok(Math.abs(g.visibleHeight-idle.visibleHeight*(spriteMetrics[pose][7]??poseScaleCorrections[pose]??1))<1e-8)
        assert.ok(Math.abs(g.offsetX+mirrored.offsetX+g.width)<1e-8)
        assert.equal(g.offsetBottom,mirrored.offsetBottom)
        const [w,h,l,t,r,b,anchor]=spriteMetrics[pose]
        assert.ok(w>0&&h>0&&r>l&&b>t&&anchor>=l&&anchor<=r)
        assert.ok(Math.abs(g.width/g.height-w/h)<1e-8)
        assert.ok(Math.abs(g.offsetBottom+g.height*(h-b)/h)<1e-8)
      }
    }
  }
})
test('unknown future sprite falls back to original rendering',()=>assert.equal(getCombatPoseGeometry('unknown','unknown'),null))

test('all defeat poses preserve their collapsed height relative to the same-sheet Ultimate',()=>{
 for(const key of Object.keys(spriteMetrics).filter(k=>k.endsWith('_side'))){
   const ult=spriteMetrics[key+'_ultimate'],def=spriteMetrics[key+'_defeat']
   assert.ok(ult&&def,key)
   const upright=getCombatPoseGeometry(key,key+'_ultimate'),fallen=getCombatPoseGeometry(key,key+'_defeat')
   assert.ok(Math.abs(fallen.visibleHeight/upright.visibleHeight-(def[5]-def[3])/(ult[5]-ult[3])*(def[7]??poseScaleCorrections[key+'_defeat']??ult[7]??poseScaleCorrections[key+'_ultimate']??1)/(ult[7]??poseScaleCorrections[key+'_ultimate']??1))<1e-8)
   assert.ok(fallen.visibleHeight>0,key)
   assert.ok(Math.abs(getCombatPoseGeometry(key,key+'_defeat',{mirrored:true}).offsetX+fallen.offsetX+fallen.width)<1e-8)
 }
})
