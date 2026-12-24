import test from 'node:test'
import assert from 'node:assert/strict'
import { createPlaygroundScenario } from '../src/game/state/playgroundTools.js'
import { featureAccess, actionFeatureAllowed } from '../src/game/data/featureUnlocks.js'
function fresh(){
 const s=createPlaygroundScenario('fresh',0)
 return {...s,gacha:{...s.gacha,totalSummons:2},sanctuary:{...s.sanctuary,unlockedBuildingIds:['forge','grand-archive','alchemical-laboratory']}}
}
test('campaign gates require exact chapter and stage',()=>{
 const s=fresh()
 assert.equal(featureAccess(s,'hero-hall','Skills').unlocked,false)
 assert.equal(featureAccess(s,'hero-hall','Equipment').unlocked,false)
 s.campaign={...s.campaign,clearedStages:[3,4,5,10],clearedByChapter:{3:[10]}}
 assert.equal(featureAccess(s,'hero-hall','Skills').unlocked,true)
 assert.equal(featureAccess(s,'hero-hall','Equipment').unlocked,true)
 assert.equal(featureAccess(s,'forge','Crafting').unlocked,true)
 assert.equal(actionFeatureAllowed(s,{type:'expedition/dispatch'}),false)
 s.campaign.clearedByChapter[2]=[10]
 assert.equal(actionFeatureAllowed(s,{type:'expedition/dispatch'}),true)
 assert.equal(featureAccess(s,'harbour','Events').unlocked,false)
})
test('tutorial gates require onboarding completion',()=>{
 const s=fresh()
 assert.equal(featureAccess(s,'forge','Salvage').unlocked,false)
 s.mailbox.claimedMessageIds=['keepers-gift']
 s.tutorial={version:1,completed:true}
 assert.equal(featureAccess(s,'forge','Salvage').unlocked,true)
 assert.equal(featureAccess(s,'forge','Forge Upgrade').unlocked,true)
})
test('demo bypasses gates and skill upgrades are distinct from training',()=>{
 const s=fresh()
 assert.equal(actionFeatureAllowed(s,{type:'hero/purchase-upgrade',payload:{track:'basicSkillUpgrades'}}),false)
 assert.equal(actionFeatureAllowed(s,{type:'hero/purchase-upgrade',payload:{track:'enhancements'}}),true)
 assert.equal(featureAccess(createPlaygroundScenario('demo',0),'harbour','Expeditions').unlocked,true)
})

test('unrelated actions and inherited names do not accidentally resolve feature rules',()=>{
 const s=fresh()
 assert.equal(actionFeatureAllowed(s,{type:'toString'}),true)
 assert.equal(featureAccess(s,'forge','constructor').unlocked,true)
})
test('workspace assignments remain gated even when accessed outside the building',()=>{
 const s=fresh()
 for(const buildingId of ['summoning-hall','harbour']){
   assert.equal(actionFeatureAllowed(s,{type:'sanctuary/assign-hero',payload:{buildingId}}),false)
 }
 s.mailbox.claimedMessageIds=['keepers-gift']
 s.tutorial={version:1,completed:true}
 for(const buildingId of ['summoning-hall','harbour']){
   assert.equal(actionFeatureAllowed(s,{type:'sanctuary/assign-hero',payload:{buildingId}}),true)
 }
})
