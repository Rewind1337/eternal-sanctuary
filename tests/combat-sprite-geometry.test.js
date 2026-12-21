import test from 'node:test'
import assert from 'node:assert/strict'
import { spriteMetrics } from '../src/playground/combat/spriteMetrics.js'
import { getCombatPoseGeometry } from '../src/playground/combat/spriteGeometry.js'

test('all 50 units have three measured combat poses, matching idle visible heights',()=>{
  const keys=Object.keys(spriteMetrics)
  assert.equal(keys.length,150)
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
        assert.ok(Math.abs(g.visibleHeight-idle.visibleHeight)<1e-8)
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
