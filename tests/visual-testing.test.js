import test from 'node:test'
import assert from 'node:assert/strict'
import {latestVisualFeedback,artworkFeedback,visualSuites,visualStepIndex} from '../src/playground/data/visualTesting.js'
test('visual feedback sequence has unique steps and bounded navigation',()=>{
 assert.equal(latestVisualFeedback.length,10)
 assert.equal(new Set(latestVisualFeedback.map(s=>s.id)).size,10)
 assert.equal(visualStepIndex(0,-1),0)
 assert.equal(visualStepIndex(9,1),10)
 assert.equal(visualStepIndex(10,1),10)
 assert.equal(visualStepIndex(10,-1),9)
})

test('archived artwork suite retains six screens',()=>{assert.equal(artworkFeedback.length,6);assert.equal(visualSuites.length,2);assert.equal(visualStepIndex(5,1,6),6)})
