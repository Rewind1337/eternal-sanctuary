import test from 'node:test'
import assert from 'node:assert/strict'
import {latestVisualFeedback,visualStepIndex} from '../src/playground/data/visualTesting.js'
test('visual feedback sequence has unique steps and bounded navigation',()=>{
 assert.equal(latestVisualFeedback.length,6)
 assert.equal(new Set(latestVisualFeedback.map(s=>s.id)).size,6)
 assert.equal(visualStepIndex(0,-1),0)
 assert.equal(visualStepIndex(5,1),6)
 assert.equal(visualStepIndex(6,1),6)
 assert.equal(visualStepIndex(6,-1),5)
})
