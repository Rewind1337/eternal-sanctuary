import test from 'node:test'
import assert from 'node:assert/strict'
import {latestVisualFeedback,artworkFeedback,visualSuites,visualStepIndex} from '../src/playground/data/visualTesting.js'
test('visual feedback sequence has unique steps and bounded navigation',()=>{
 assert.equal(latestVisualFeedback.length,13)
 assert.equal(new Set(latestVisualFeedback.map(s=>s.id)).size,13)
 assert.equal(visualStepIndex(0,-1),0)
 assert.equal(visualStepIndex(12,1),13)
 assert.equal(visualStepIndex(13,1),13)
 assert.equal(visualStepIndex(13,-1),12)
})

test('archived artwork suite retains six screens',()=>{assert.equal(artworkFeedback.length,6);assert.deepEqual(visualSuites.map(s=>s.id),['latest','trading-post']);assert.equal(visualStepIndex(5,1,6),6)})

import {createVisualFixture,createVisualCombat} from '../src/playground/data/visualFixtures.js'
test('visual fixtures are deterministic and isolated',()=>{const a=createVisualFixture(),b=createVisualFixture();assert.deepEqual(a,b);a.resources.aether=0;assert.notEqual(a.resources.aether,b.resources.aether);assert.equal(createVisualCombat('formation',b).session.battle.units.length,10)})

import {nextBattleActor} from '../src/game/combat/combatEngine.js'
test('manual visual fixture stops on a friendly decision',()=>{const p=createVisualCombat('targeting',createVisualFixture());assert.ok(p);assert.equal(p.plan,null);assert.equal(nextBattleActor(p.session.battle).side,'ally')})

 test('both current screenshot suites have unique available fixtures',()=>{for(const suite of visualSuites){assert.equal(suite.steps.length,suite.id==='latest'?13:10);assert.equal(new Set(suite.steps.map(s=>s.id)).size,suite.steps.length);assert.ok(suite.steps.every(s=>!s.unavailable))}})
