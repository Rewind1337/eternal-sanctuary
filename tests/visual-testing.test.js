import test from 'node:test'
import assert from 'node:assert/strict'
import {latestVisualFeedback,artworkFeedback,archivedHeroHallSuite,archivedSummoningHallSuite,archivedForgeSuite,archivedConservatorySuite,archivedHarbourSuite,archivedLighthouseSuite,allVisualSuites,ornamentVisualSuite,mobilePortraitSuite,combatFeedback,visualViewportReadout,visualSuites,visualStepIndex,resolveVisualSuite,visualInventoryItemId} from '../src/playground/data/visualTesting.js'
test('visual feedback sequence has unique steps and bounded navigation',()=>{
 assert.equal(latestVisualFeedback.length,13)
 assert.equal(new Set(latestVisualFeedback.map(s=>s.id)).size,13)
 assert.equal(visualStepIndex(0,-1),0)
 assert.equal(visualStepIndex(12,1),13)
 assert.equal(visualStepIndex(13,1),13)
 assert.equal(visualStepIndex(13,-1),12)
})

test('archived artwork suite retains six screens',()=>{assert.equal(artworkFeedback.length,6);assert.deepEqual(visualSuites,[mobilePortraitSuite,ornamentVisualSuite]);assert.equal(visualStepIndex(5,1,6),6)})

import {createVisualFixture,createVisualCombat,VISUAL_FIXTURE_TIME} from '../src/playground/data/visualFixtures.js'
test('visual fixtures are deterministic and isolated',()=>{const a=createVisualFixture(),b=createVisualFixture();assert.deepEqual(a,b);a.resources.aether=0;assert.notEqual(a.resources.aether,b.resources.aether);assert.equal(createVisualCombat('formation',b).session.battle.units.length,10)})

import {nextBattleActor} from '../src/game/combat/combatEngine.js'
test('manual visual fixture stops on a friendly decision',()=>{const p=createVisualCombat('targeting',createVisualFixture());assert.ok(p);assert.equal(p.plan,null);assert.equal(nextBattleActor(p.session.battle).side,'ally')})

 test('VT06 screenshot suite has unique available fixtures',()=>{for(const suite of allVisualSuites.slice(1,11)){assert.equal(suite.steps.length,[7,7,5,8,4,14,4,4,4,5][allVisualSuites.indexOf(suite)-1]);assert.ok(suite.steps.some(s=>s.tab==='Workspaces'));assert.ok(suite.steps.some(s=>s.tab?.endsWith(' Upgrade')));assert.equal(new Set(suite.steps.map(s=>s.id)).size,suite.steps.length);assert.ok(suite.steps.every(s=>!s.unavailable))}})

test('VT06.1 retains eight Hero Hall screens and a mailbox regression',()=>{const {steps}=archivedHeroHallSuite;assert.equal(steps.filter(s=>s.building==='hero-hall').length,8);assert.equal(steps.at(-1).mailbox,true);assert.equal(visualSuites.length,2);assert.ok(!visualSuites.some(s=>s.id===archivedHeroHallSuite.id));assert.equal(steps.length,9)})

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
test('VT06.2–VT06.6 remain archived',()=>{
 for(const suite of [archivedSummoningHallSuite,archivedForgeSuite]){
  assert.equal(suite.steps.length,7)
  assert.ok(!visualSuites.some(s=>s.id===suite.id))
 }
 assert.deepEqual(archivedConservatorySuite.steps.map(s=>s.tab),['Garden','Market','Stock','Workspaces','Conservatory Upgrade'])
 assert.equal(archivedHarbourSuite.steps.length,8)
 assert.deepEqual(archivedLighthouseSuite.steps.map(s=>s.tab),['Beacon','Records','Workspaces','Lighthouse Upgrade'])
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
 const s=createVisualFixture(archivedLighthouseSuite.steps[0]),upgrade=createVisualFixture(archivedLighthouseSuite.steps[3])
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
test('VT06.7 retains fourteen isolated populated fixtures and real manual recipes',()=>{
 const suite=allVisualSuites[6]
 assert.equal(suite.id,'vt06-7')
 assert.deepEqual(suite.steps.slice(0,8).map(s=>s.archiveCategory),['Heroes','Enemies','Equipment','Companions','Aspects','Buildings','Materials','Statuses'])
 assert.deepEqual(suite.steps.slice(8).map(s=>s.tab),['Bestiary','Discoveries','Reference','Workspaces','Grand Archive Upgrade','Reference'])
 assert.ok(suite.steps.every(s=>s.archiveReview))
 const bestiary=createVisualFixture(suite.steps.find(s=>s.tab==='Bestiary'))
 assert.ok(bestiary.campaign.discoveredEnemyIds.length>0&&bestiary.campaign.discoveredEnemyIds.length<enemyRoster.length)
 assert.ok(bestiary.campaign.discoveredEnemyIds.every(id=>enemyRoster.some(e=>e.id===id)))
 const workspace=createVisualFixture(suite.steps.find(s=>s.tab==='Workspaces')),upgrade=createVisualFixture(suite.steps.find(s=>s.tab.endsWith(' Upgrade')))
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

import {accruedPassive,collectPassive} from '../src/game/data/passiveProduction.js'
test('VT06.8 and VT06.9 have deterministic mixed workforce, actual output and funded upgrades',()=>{
 for(const [suite,buildingId,preferred] of [[allVisualSuites[7],'alchemical-laboratory','rook'],[allVisualSuites[8],'spirit-sanctuary','moss']]){
  const workspace=suite.steps.find(s=>s.tab==='Workspaces'),upgrade=suite.steps.find(s=>s.tab.endsWith(' Upgrade'))
  const state=createVisualFixture(workspace),up=createVisualFixture(upgrade)
  assert.deepEqual(state,createVisualFixture(workspace))
  const b=s=>s.sanctuary.buildings.find(b=>b.buildingId===buildingId)
  assert.equal(b(state).level,7)
  assert.deepEqual(b(state).workspaces.map(w=>w.assignedHeroId),[preferred,'corin',null])
  assert.ok(preferredWorkplaceRole(demoHeroes.find(h=>h.id===preferred),suite.label.split(' — ')[1]))
  const cost=buildingUpgradeRequirements(b(up).level)
  assert.equal(b(up).level,6)
  assert.ok(up.account.level>=cost.accountLevel&&up.resources.aether>=cost.aether&&up.resources.buildingSupplies>=cost.buildingSupplies)
  if(buildingId==='alchemical-laboratory'){
   const output=accrueSelectable(state,buildingId,VISUAL_FIXTURE_TIME)
   assert.equal(output.selected,'equipmentAlloy')
   assert.ok(output.bank.equipmentAlloy>8.5)
   assert.equal(output.bank.enchantedFibre,2)
   const collected=reduceSelectable(state,buildingId,VISUAL_FIXTURE_TIME,null,true)
   assert.equal(collected.resources.equipmentAlloy-state.resources.equipmentAlloy,Math.floor(output.bank.equipmentAlloy))
   const before=productionOptions(up,buildingId).length
   b(up).level=7
   assert.equal(productionOptions(up,buildingId).length,before+5)
  }else{
   const output=accruedPassive(state,buildingId,VISUAL_FIXTURE_TIME)
   assert.ok(output.pending>5.5)
   assert.equal(collectPassive(state,buildingId,VISUAL_FIXTURE_TIME).resources.companionFeed-state.resources.companionFeed,Math.floor(output.pending))
  }
  assert.equal(b(createVisualFixture()).level,1)
 }
})

import {archiveMatches,previewCompanionOwnedIds} from '../src/playground/data/archivePresentation.js'
test('Archive search and filters do not disclose the identity or category of concealed entries',()=>{
 const entries=[{id:'recorded',name:'Known blade',group:'Weapon',discovered:true},{id:'private1',name:'Hidden tome',group:'Weapon',discovered:false},{id:'private2',name:'Hidden armour',group:'Armour',discovered:false}]
 assert.deepEqual(archiveMatches(entries,{category:'Equipment'}).visible,[entries[0],{id:'undiscovered-group',discovered:false,count:2}])
 assert.equal(archiveMatches(entries,{category:'Equipment',query:'Hidden'}).matches.length,0)
 assert.equal(archiveMatches(entries,{category:'Equipment',group:'Weapon'}).matches.length,1)
 assert.equal(archiveMatches(entries,{category:'Heroes',mode:'Undiscovered'}).visible.length,2)
 assert.deepEqual(previewCompanionOwnedIds(createVisualFixture()),['mossling','tidekit'])
 assert.deepEqual(previewCompanionOwnedIds({playground:{scenario:'fresh'}}),[])
})

import {REACTION_NAMES} from '../src/game/combat/combatEngine.js'
import {reactionReference} from '../src/playground/data/reactionReference.js'
import {townShopOffers,shopOfferAvailability} from '../src/game/data/townShop.js'
test('reaction reference covers every canonical pair and is fully searchable without discoveries',()=>{
 assert.equal(reactionReference.length,21)
 assert.deepEqual(reactionReference.map(r=>r.name),Object.values(REACTION_NAMES))
 assert.ok(reactionReference.every(r=>r.discovered&&r.description&&r.sprite==='status-icons:'+r.name))
 assert.equal(new Set(reactionReference.map(r=>r.id)).size,21)
 assert.equal(archiveMatches(reactionReference,{category:'Reactions',query:'Mirebloom'}).matches.length,1)
 assert.equal(archiveMatches(reactionReference,{category:'Reactions',query:'Bleed'}).matches.length,6)
 assert.equal(allVisualSuites[6].steps.at(-1).archiveCategory,'Reactions')
})
test('Shrine and Trading Post review states are isolated, funded and use real production/stock rules',()=>{
 const shrine=allVisualSuites[9],shop=allVisualSuites[10],b=(state,id)=>state.sanctuary.buildings.find(b=>b.buildingId===id)
 const work=createVisualFixture(shrine.steps.find(s=>s.tab==='Workspaces'))
 assert.deepEqual(b(work,'shrine').workspaces.map(w=>w.assignedHeroId),['lumi','corin',null])
 assert.ok(preferredWorkplaceRole(demoHeroes.find(h=>h.id==='lumi'),'Shrine'))
 const stored=accrueSelectable(work,'shrine',VISUAL_FIXTURE_TIME)
 assert.equal(stored.selected,'tessa')
 assert.ok(stored.bank.tessa>4.5)
 assert.equal(reduceSelectable(work,'shrine',VISUAL_FIXTURE_TIME,null,true).heroes.fragments.tessa-work.heroes.fragments.tessa,Math.floor(stored.bank.tessa))
 const daily=createVisualFixture(shop.steps[0])
 const offers=townShopOffers.filter(o=>o.period==='daily')
 const available=id=>shopOfferAvailability(offers.find(o=>o.id===id),daily.resources,daily.shopPurchases,VISUAL_FIXTURE_TIME,b(daily,'trading-post').level)
 assert.equal(available('wisps').remaining,0)
 assert.equal(available('alloy').remaining,2)
 assert.equal(available('feed').affordable,false)
 assert.deepEqual(daily,createVisualFixture(shop.steps[0]))
 assert.equal(b(createVisualFixture(), 'shrine').level,1)
 assert.equal(b(createVisualFixture(), 'trading-post').level,1)
})

test('all VT06 suites remain selectable and have distinct stable step IDs',()=>{
 assert.equal(allVisualSuites.length,15)
 assert.deepEqual(allVisualSuites.filter(s=>s.status==='done').map(s=>s.steps.length),[9,7,7,5,8,4,14,4,4,4,5,10,7])
 assert.equal(allVisualSuites.filter(s=>s.status==='done').length,13)
 const steps=allVisualSuites.filter(s=>s.status==='done').flatMap(s=>s.steps)
 assert.equal(new Set(steps.map(s=>s.id)).size,88)
 assert.ok(steps.every(s=>!s.unavailable))
})
test('global VT06 fixtures are deterministic, contain real items and isolate claimed mail',()=>{
 const steps=allVisualSuites.slice(11,13).flatMap(s=>s.steps)
 for(const step of steps){
  const state=createVisualFixture(step)
  assert.deepEqual(state,createVisualFixture(step))
  assert.equal(state.heroes.fragments.tessa,38)
  assert.equal(state.mailbox.claimedMessageIds.includes('keepers-gift'),!!step.mailClaimed)
  assert.equal(state.selectableProduction.shrine.selected,'tessa')
  assert.equal(state.account.level,35)
  assert.equal(state.quests.daily.counts.wins,3)
 }
 assert.deepEqual(createVisualFixture().heroes.fragments,{})
})

test('VT06.12 and VT06.13 open the intended global panel and preserve archived navigation',()=>{
 assert.equal(resolveVisualSuite().id,'vt06-mobile-portrait')
 for(const suite of allVisualSuites)assert.equal(resolveVisualSuite(suite.id),suite)
 const [global,overview]=allVisualSuites.slice(11,13)
 assert.deepEqual(global.steps.map(s=>[s.globalPanel,s.globalTab??null]),[
  ['profile',null],['inventory',null],['inventory','hero-shards'],['inventory','equipment'],
  ['mailbox',null],['mailbox',null],['settings','General'],['settings','Audio'],['settings','Gameplay'],['settings','Data']])
 assert.deepEqual(overview.steps.map(s=>[s.globalPanel,s.globalTab??null]),[
  ['town',null],['sanctuary','overview'],['sanctuary','shrine'],['quests','daily'],['quests','weekly'],['quests','achievements'],['events',null]])
 const shards=global.steps[2],gear=global.steps[3]
 assert.equal(visualInventoryItemId(shards,createVisualFixture(shards)),'hero-shard:tessa')
 const state=createVisualFixture(gear)
 assert.equal(gear.inventoryView,'list')
 assert.equal(state.equipment.instances.find(i=>i.id===visualInventoryItemId(gear,state)).definitionId,'militia-greatsword')
 assert.equal(visualStepIndex(global.steps.length-1,1,global.steps.length),global.steps.length)
})

test('ornament review is selectable and additive to all 88 desktop fixtures',()=>{
 assert.equal(resolveVisualSuite(ornamentVisualSuite.id),ornamentVisualSuite)
 assert.equal(ornamentVisualSuite.steps.length,19)
 const allSteps=allVisualSuites.flatMap(s=>s.steps)
 assert.equal(new Set(allSteps.map(s=>s.id)).size,145)
 assert.ok(allSteps.every(s=>!s.unavailable))
 const state=createVisualFixture()
 for(const step of ornamentVisualSuite.steps){
  const fixture=createVisualFixture(step)
  assert.deepEqual(fixture,createVisualFixture(step),step.id)
  if(step.glossHero)assert.ok(fixture.heroes.ownedHeroIds.includes(step.glossHero))
  if(step.forgeEnhancementCount!==undefined)assert.equal(fixture.equipment.instances[0].enhancement,step.forgeEnhancementCount)
  if(step.profileHero){
   assert.equal(fixture.profile.showcaseHeroId,step.profileHero)
   assert.deepEqual(fixture.heroes.upgradePreviews[step.profileHero].enhancements,[0,1])
  }
  if(step.summonResultCount){
   const results=fixture.gacha.history.slice(-step.summonResultCount)
   assert.equal(results.length,step.summonResultCount)
   if(step.summonResultCount===1)assert.equal(results[0].rank,'S')
   else assert.ok(results.some(r=>r.isNew)&&results.some(r=>!r.isNew))
  }
  if(step.combat)assert.equal(createVisualCombat(step.combat,fixture)?.session.status,step.combat)
 }
 assert.deepEqual(createVisualFixture(),state)
})

test('portrait review covers each building, global UI and combat without changing source fixtures',()=>{
 assert.equal(resolveVisualSuite(mobilePortraitSuite.id),mobilePortraitSuite)
 const steps=mobilePortraitSuite.steps
 assert.equal(steps.length,38)
 assert.equal(new Set(steps.map(s=>s.id)).size,38)
 assert.equal(new Set(steps.filter(s=>s.building).map(s=>s.building)).size,11)
 assert.deepEqual(new Set(steps.filter(s=>s.globalPanel).map(s=>s.globalPanel)),new Set(['town','profile','inventory','mailbox','settings','sanctuary','quests','events']))
 assert.equal(steps[0].globalPanel,'town')
 assert.equal(steps.at(-1).combat,'victory')
 const sources=[...allVisualSuites.filter(s=>s!==mobilePortraitSuite).flatMap(s=>s.steps),...combatFeedback]
 const baseline=createVisualFixture()
 for(const step of steps){
  const source=sources.find(s=>s.id===step.sourceFixtureId)
  assert.ok(source,step.id)
  const {id,label,sourceFixtureId,...parameters}=step
  const {id:sourceId,label:sourceLabel,...sourceParameters}=source
  assert.equal(id,'mobile-'+sourceId)
  assert.ok(label)
  assert.equal(sourceFixtureId,sourceId)
  assert.ok(sourceLabel)
  assert.deepEqual(parameters,sourceParameters)
  assert.deepEqual(createVisualFixture(step),createVisualFixture(source),step.id)
  if(step.combat)assert.ok(createVisualCombat(step.combat,createVisualFixture(step)))
 }
 assert.deepEqual(createVisualFixture(),baseline)
})
test('viewport metadata distinguishes CSS viewport, visual viewport and device pixel ratio',()=>{
 assert.deepEqual(visualViewportReadout({width:393,height:873,dpr:2.75}),{layout:'393 × 873 CSS px',visible:null,dpr:'DPR 2.75'})
 assert.deepEqual(visualViewportReadout({width:393,height:873,visibleWidth:392.8,visibleHeight:725.4,dpr:2.75}),{layout:'393 × 873 CSS px',visible:'393 × 725 visible',dpr:'DPR 2.75'})
 assert.deepEqual(visualViewportReadout({width:873,height:393,dpr:3}),{layout:'873 × 393 CSS px',visible:null,dpr:'DPR 3'})
})
