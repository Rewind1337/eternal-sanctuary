import test from 'node:test'
import assert from 'node:assert/strict'
import { tutorialStep, advanceTutorial, normalizeTutorial } from '../src/game/data/tutorial.js'
import { weaponCraftCompatible } from '../src/game/data/equipment.js'
import { equipmentRoster } from '../src/game/data/equipmentRoster.js'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { createPlaygroundScenario } from '../src/game/state/playgroundTools.js'

function fixture(primary){
 const hero=demoHeroes.find(h=>h.primary===primary)
 const s=createPlaygroundScenario('fresh',0)
 return {...s,heroes:{...s.heroes,ownedHeroIds:[hero.id]},teams:{...s.teams,presets:{...s.teams.presets,Campaign:[hero.id,null]}},gacha:{...s.gacha,totalSummons:2},campaign:{...s.campaign,clearedStages:[1,2,3]},mailbox:{...s.mailbox,claimedMessageIds:['keepers-gift']}}
}
for(const primary of ['Power','Magic','Focus'])test('tutorial weapon compatibility: '+primary,()=>{
 const s=fixture(primary)
 const recipe=equipmentRoster.find(d=>d.slot==='Weapon'&&d.family==='starter'&&d.primary===primary)
 const wrong=equipmentRoster.find(d=>d.slot==='Weapon'&&d.family==='starter'&&d.primary!==primary)
 assert.equal(tutorialStep(s),'craft')
 assert.equal(weaponCraftCompatible(s,wrong),false)
 assert.equal(weaponCraftCompatible(s,recipe),true)
 const crafted={...s,equipment:{...s.equipment,instances:[{id:'gear-999',definitionId:recipe.id}]}}
 const next=advanceTutorial(s,crafted,{type:'equipment/craft'})
 assert.equal(tutorialStep(next),'equip')
 const equipped={...next,equipment:{...next.equipment,instances:[{...next.equipment.instances[0],equippedHeroId:s.heroes.ownedHeroIds[0]}]}}
 assert.equal(tutorialStep(advanceTutorial(next,equipped,{type:'equipment/equip'})),'stage4')
})
test('recovery marker survives tutorial normalization',()=>{
 const s=fixture('Power')
 assert.equal(normalizeTutorial({...s,tutorial:{...normalizeTutorial(s),craftingRecovery:true}}).craftingRecovery,true)
})
