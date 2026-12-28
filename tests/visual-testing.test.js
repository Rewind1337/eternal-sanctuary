import test from 'node:test'
import assert from 'node:assert/strict'
import {latestVisualFeedback,artworkFeedback,archivedHeroHallSuite,archivedSummoningHallSuite,archivedForgeSuite,archivedConservatorySuite,archivedHarbourSuite,visualSuites,visualStepIndex} from '../src/playground/data/visualTesting.js'
test('visual feedback sequence has unique steps and bounded navigation',()=>{
 assert.equal(latestVisualFeedback.length,13)
 assert.equal(new Set(latestVisualFeedback.map(s=>s.id)).size,13)
 assert.equal(visualStepIndex(0,-1),0)
 assert.equal(visualStepIndex(12,1),13)
 assert.equal(visualStepIndex(13,1),13)
 assert.equal(visualStepIndex(13,-1),12)
})

test('archived artwork suite retains six screens',()=>{assert.equal(artworkFeedback.length,6);assert.deepEqual(visualSuites.map(s=>s.id),Array.from({length:6},(_,i)=>'vt06-'+(i+6)));assert.equal(visualStepIndex(5,1,6),6)})

import {createVisualFixture,createVisualCombat,VISUAL_FIXTURE_TIME} from '../src/playground/data/visualFixtures.js'
test('visual fixtures are deterministic and isolated',()=>{const a=createVisualFixture(),b=createVisualFixture();assert.deepEqual(a,b);a.resources.aether=0;assert.notEqual(a.resources.aether,b.resources.aether);assert.equal(createVisualCombat('formation',b).session.battle.units.length,10)})

import {nextBattleActor} from '../src/game/combat/combatEngine.js'
test('manual visual fixture stops on a friendly decision',()=>{const p=createVisualCombat('targeting',createVisualFixture());assert.ok(p);assert.equal(p.plan,null);assert.equal(nextBattleActor(p.session.battle).side,'ally')})

 test('VT06 screenshot suite has unique available fixtures',()=>{for(const suite of visualSuites){assert.equal(suite.steps.length,[4,6,4,4,4,5][visualSuites.indexOf(suite)]);assert.ok(suite.steps.some(s=>s.tab==='Workspaces'));assert.ok(suite.steps.some(s=>s.tab?.endsWith(' Upgrade')));assert.equal(new Set(suite.steps.map(s=>s.id)).size,suite.steps.length);assert.ok(suite.steps.every(s=>!s.unavailable))}})

test('VT06.1 retains eight Hero Hall screens and a mailbox regression',()=>{const {steps}=archivedHeroHallSuite;assert.equal(steps.filter(s=>s.building==='hero-hall').length,8);assert.equal(steps.at(-1).mailbox,true);assert.equal(visualSuites[0].id,'vt06-6');assert.ok(!visualSuites.some(s=>s.id===archivedHeroHallSuite.id));assert.equal(steps.length,9)})

test('VT06.1 populated visual fixtures do not mutate a normal preview',()=>{const {steps}=archivedHeroHallSuite;const teams=createVisualFixture(steps.find(s=>s.allHeroes));assert.equal(teams.heroes.ownedHeroIds.length,25);const hall=createVisualFixture(steps.find(s=>s.workspaceReview)).sanctuary.buildings.find(b=>b.buildingId==='hero-hall');assert.equal(hall.workspaces.length,3);assert.equal(hall.workspaces.filter(w=>w.assignedHeroId).length,2);const equipped=createVisualFixture(steps.find(s=>s.equipped));assert.ok(equipped.equipment.instances.some(i=>i.equippedHeroId==='tessa'));assert.equal(createVisualFixture().heroes.ownedHeroIds.length,5)})

test('VT06.2 retains five core screens plus two banner boundary checks',()=>{
 const suite=archivedSummoningHallSuite
 assert.equal(suite.id,'vt06-2')
 assert.deepEqual(suite.steps.slice(0,5).map(s=>s.tab),['Banners','History','Rates','Workspaces','Summoning Hall Upgrade'])
 assert.ok(suite.steps.every(s=>s.building==='summoning-hall'))
 assert.deepEqual(suite.steps.slice(5).map(s=>s.summonCount),[21,25])
})
test('VT06.2 review history contains legal mixed pulls without changing normal preview state',()=>{
 const step=archivedSummoningHallSuite.steps.find(s=>s.tab==='History')
 const state=createVisualFixture(step)
 assert.deepEqual(state,createVisualFixture(step))
 assert.equal(state.gacha.totalSummons,10)
 assert.equal(state.gacha.history.length,10)
 assert.equal(state.gacha.history[0].rank,'C')
 assert.equal(state.gacha.history[1].rank,'B')
 assert.equal(state.gacha.history[7].rank,'A')
 assert.equal(state.gacha.history[9].rank,'C')
 assert.equal(state.gacha.aPity,2)
 assert.equal(state.gacha.permanentPity,10)
 assert.ok(state.gacha.history.some(p=>p.isNew))
 assert.ok(state.gacha.history.some(p=>!p.isNew))
 assert.ok(state.heroes.fragments.tessa>0)
 assert.equal(state.gacha.introAPlusObtained,true)
 assert.equal(state.gacha.introSObtained,false)
 assert.equal(createVisualFixture().gacha.history.length,0)
 assert.equal(createVisualFixture().resources.summonToken,3)
})

import { summonBatchLimit, summonProgress } from '../src/game/data/summoning.js'
import { isSalvageEligible, levelCap } from '../src/game/data/equipment.js'
test('VT06.2 boundary fixtures provide exact counts and valid pity progress',()=>{
 const [intro,permanent]=archivedSummoningHallSuite.steps.slice(5).map(createVisualFixture)
 assert.equal(intro.gacha.totalSummons,21)
 assert.equal(summonBatchLimit(intro.gacha),4)
 assert.equal(summonProgress(intro.gacha).sRemaining,4)
 assert.equal(permanent.gacha.totalSummons,25)
 assert.equal(permanent.gacha.history.at(-1).rank,'S')
 assert.equal(summonBatchLimit(permanent.gacha),10)
 assert.equal(summonProgress(permanent.gacha).sRemaining,100)
 assert.equal(summonProgress(permanent.gacha).aRemaining,10)
})
test('VT06.3 Forge fixtures cover mixed gear, affordable upgrade and workforce without changing normal state',()=>{
 const suite=archivedForgeSuite
 assert.equal(suite.steps.length,7)
 assert.ok(suite.steps.every(s=>s.forgeReview))
 const inventory=createVisualFixture(suite.steps[0])
 assert.deepEqual(inventory,createVisualFixture(suite.steps[0]))
 assert.equal(inventory.equipment.instances[0].itemLevel,8)
 assert.equal(inventory.equipment.instances[0].enhancement,4)
 assert.ok(inventory.equipment.instances.some(i=>i.locked))
 assert.ok(inventory.equipment.instances.some(i=>i.equippedHeroId==='tessa'))
 assert.ok(inventory.equipment.instances.some(isSalvageEligible))
 assert.equal(levelCap(inventory),30)
 const workspace=createVisualFixture(suite.steps.find(s=>s.forgeWorkspaceReview)).sanctuary.buildings.find(b=>b.buildingId==='forge')
 assert.equal(workspace.level,7)
 assert.equal(workspace.workspaces.length,3)
 assert.equal(workspace.workspaces.filter(w=>w.assignedHeroId).length,2)
 const normal=createVisualFixture()
 assert.equal(normal.equipment.instances[0].itemLevel,1)
 assert.equal(normal.equipment.instances[0].enhancement,0)
 assert.equal(normal.sanctuary.buildings.find(b=>b.buildingId==='forge').level,1)
})


import {accrueGarden,gardenPlotCapacity,gardenSpeed,reduceGarden} from '../src/game/data/conservatory.js'
import {buildingUpgradeRequirements} from '../src/game/data/prototypeEconomy.js'
test('VT06.2–VT06.5 are archived; VT06.6 is first active',()=>{
 for(const suite of [archivedSummoningHallSuite,archivedForgeSuite]){
  assert.equal(suite.steps.length,7)
  assert.ok(!visualSuites.some(s=>s.id===suite.id))
 }
 assert.deepEqual(archivedConservatorySuite.steps.map(s=>s.tab),['Garden','Market','Stock','Workspaces','Conservatory Upgrade'])
 assert.equal(archivedHarbourSuite.steps.length,8)
 assert.deepEqual(visualSuites[0].steps.map(s=>s.tab),['Beacon','Records','Workspaces','Lighthouse Upgrade'])
 assert.ok(archivedConservatorySuite.steps.every(s=>s.conservatoryReview))
})
test('VT06.4 garden fixture has deterministic crop stages, ready harvest and legal replant',()=>{
 const step=archivedConservatorySuite.steps[0],state=createVisualFixture(step),now=VISUAL_FIXTURE_TIME
 assert.deepEqual(state,createVisualFixture(step))
 const g=accrueGarden(state,now)
 assert.deepEqual(g.plots.map(p=>Math.round(p.progress)),[300000,270000,1350000,0,108000,0])
 assert.deepEqual(g.plots.map(p=>p.plantId),['moonleaf','glass-orchid','sunroot',null,'tide-reed',null])
 assert.equal(gardenPlotCapacity(state.sanctuary.buildings.find(b=>b.buildingId==='conservatory').level),5)
 assert.equal(g.marketUpdatedAt,now-900000)
 const harvested=reduceGarden(state,{type:'garden/collect-all'},now)
 assert.equal(harvested.garden.stock.moonleaf,14)
 const replanted=reduceGarden(harvested,{type:'garden/replant-all'},now)
 assert.equal(replanted.garden.plots[0].plantId,'moonleaf')
 assert.equal(replanted.garden.plots[3].plantId,'tide-reed')
 assert.equal(replanted.garden.plots[5].plantId,null)
 const sold=reduceGarden(state,{type:'garden/sell',payload:{plantId:'moonleaf',amount:2}},now)
 assert.equal(sold.resources.aether,state.resources.aether+118)
 assert.equal(sold.garden.stock.moonleaf,10)
 assert.equal(createVisualFixture().garden.stock.moonleaf,0)
})
test('VT06.4 workforce and upgrade fixtures show real growth and capacity benefits',()=>{
 const steps=archivedConservatorySuite.steps
 const state=createVisualFixture(steps[3]),upgrade=createVisualFixture(steps[4])
 const building=s=>s.sanctuary.buildings.find(b=>b.buildingId==='conservatory')
 assert.deepEqual(building(state).workspaces.map(w=>w.assignedHeroId),['tessa','corin',null])
 assert.equal(gardenSpeed(state),1.6)
 const b=building(upgrade),cost=buildingUpgradeRequirements(b.level)
 assert.equal(b.level,9)
 assert.ok(upgrade.account.level>=cost.accountLevel)
 assert.ok(upgrade.resources.aether>=cost.aether)
 assert.ok(upgrade.resources.buildingSupplies>=cost.buildingSupplies)
 assert.equal(gardenPlotCapacity(b.level+1),6)
})

 test('VT06.5 expedition review shows legal mixed offers, travelling and ready returns',()=>{
 const s=createVisualFixture(archivedHarbourSuite.steps[1])
 assert.deepEqual(s.expeditionOffers,['15-aether','B-90-equipment-alloy','480-aether'])
 assert.equal(s.expeditions.length,2)
 assert.equal(s.expeditions.filter(e=>e.readyAt<=VISUAL_FIXTURE_TIME).length,1)
 assert.equal(s.expeditionOffers.length+s.expeditions.length,5)
 assert.deepEqual(s,createVisualFixture(archivedHarbourSuite.steps[1]))
 })
 test('VT06.6 fixtures have partial energy and funded upgrade',()=>{
 const s=createVisualFixture(visualSuites[0].steps[0]),upgrade=createVisualFixture(visualSuites[0].steps[3])
 assert.ok(s.resources.expeditionEnergy<s.resources.expeditionEnergyCap)
 assert.equal(s.energyUpdatedAt,VISUAL_FIXTURE_TIME-480000)
 const b=upgrade.sanctuary.buildings.find(b=>b.buildingId==='lighthouse')
 const cost=buildingUpgradeRequirements(b.level)
 assert.equal(b.level,6)
 assert.ok(upgrade.resources.aether>=cost.aether && upgrade.resources.buildingSupplies>=cost.buildingSupplies && upgrade.account.level>=cost.accountLevel)
 })

import {productionOptions,accrueSelectable,reduceSelectable} from '../src/game/data/selectableProduction.js'
import {enemyRoster} from '../src/game/data/enemyRoster.js'
import {preferredWorkplaceRole} from '../src/game/data/buildingWorkspaces.js'
import {demoHeroes} from '../src/playground/data/demoHeroes.js'
test('VT06.7 remains active with six isolated populated fixtures and real manual recipes',()=>{
 const suite=visualSuites[1]
 assert.equal(suite.id,'vt06-7')
 assert.deepEqual(suite.steps.map(s=>s.tab),['Catalogue','Bestiary','Discoveries','Reference','Workspaces','Grand Archive Upgrade'])
 assert.ok(suite.steps.every(s=>s.archiveReview))
 const bestiary=createVisualFixture(suite.steps[1])
 assert.ok(bestiary.campaign.discoveredEnemyIds.length>0&&bestiary.campaign.discoveredEnemyIds.length<enemyRoster.length)
 assert.ok(bestiary.campaign.discoveredEnemyIds.every(id=>enemyRoster.some(e=>e.id===id)))
 const workspace=createVisualFixture(suite.steps[4]),upgrade=createVisualFixture(suite.steps[5])
 const b=s=>s.sanctuary.buildings.find(b=>b.buildingId==='grand-archive')
 assert.deepEqual(b(workspace).workspaces.map(w=>w.assignedHeroId),['elowen','corin',null])
 assert.ok(preferredWorkplaceRole(demoHeroes.find(h=>h.id==='elowen'),'Grand Archive'))
 const output=accrueSelectable(workspace,'grand-archive',VISUAL_FIXTURE_TIME)
 assert.equal(output.selected,'magicSkillManualVol2')
 assert.ok(output.bank[output.selected]>2.5)
 const collected=reduceSelectable(workspace,'grand-archive',VISUAL_FIXTURE_TIME,null,true)
 assert.equal(collected.resources[output.selected]-workspace.resources[output.selected],Math.floor(output.bank[output.selected]))
 assert.equal(b(upgrade).level,3)
 assert.equal(productionOptions(upgrade,'grand-archive').length,3)
 b(upgrade).level=4
 assert.equal(productionOptions(upgrade,'grand-archive').length,6)
 assert.deepEqual(createVisualFixture().campaign.discoveredEnemyIds,[])
})
