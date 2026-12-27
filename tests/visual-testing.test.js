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

test('archived artwork suite retains six screens',()=>{assert.equal(artworkFeedback.length,6);assert.deepEqual(visualSuites.map(s=>s.id),Array.from({length:11},(_,i)=>'vt06-'+(i+1)));assert.equal(visualStepIndex(5,1,6),6)})

import {createVisualFixture,createVisualCombat} from '../src/playground/data/visualFixtures.js'
test('visual fixtures are deterministic and isolated',()=>{const a=createVisualFixture(),b=createVisualFixture();assert.deepEqual(a,b);a.resources.aether=0;assert.notEqual(a.resources.aether,b.resources.aether);assert.equal(createVisualCombat('formation',b).session.battle.units.length,10)})

import {nextBattleActor} from '../src/game/combat/combatEngine.js'
test('manual visual fixture stops on a friendly decision',()=>{const p=createVisualCombat('targeting',createVisualFixture());assert.ok(p);assert.equal(p.plan,null);assert.equal(nextBattleActor(p.session.battle).side,'ally')})

 test('VT06 screenshot suite has unique available fixtures',()=>{for(const suite of visualSuites){assert.equal(suite.steps.length,[9,5,7,5,8,4,6,4,4,4,5][visualSuites.indexOf(suite)]);assert.ok(suite.steps.some(s=>s.tab==='Workspaces'));assert.ok(suite.steps.some(s=>s.tab?.endsWith(' Upgrade')));assert.equal(new Set(suite.steps.map(s=>s.id)).size,suite.steps.length);assert.ok(suite.steps.every(s=>!s.unavailable))}})

test('VT06.1 retains eight Hero Hall screens and a mailbox regression',()=>{const {steps}=visualSuites[0];assert.equal(steps.filter(s=>s.building==='hero-hall').length,8);assert.equal(steps.at(-1).mailbox,true);assert.equal(visualSuites[1].id,'vt06-2')})

test('VT06.1 populated visual fixtures do not mutate a normal preview',()=>{const {steps}=visualSuites[0];const teams=createVisualFixture(steps.find(s=>s.allHeroes));assert.equal(teams.heroes.ownedHeroIds.length,25);const hall=createVisualFixture(steps.find(s=>s.workspaceReview)).sanctuary.buildings.find(b=>b.buildingId==='hero-hall');assert.equal(hall.workspaces.length,3);assert.equal(hall.workspaces.filter(w=>w.assignedHeroId).length,2);const equipped=createVisualFixture(steps.find(s=>s.equipped));assert.ok(equipped.equipment.instances.some(i=>i.equippedHeroId==='tessa'));assert.equal(createVisualFixture().heroes.ownedHeroIds.length,5)})
