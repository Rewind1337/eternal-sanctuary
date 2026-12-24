import test from 'node:test'
import assert from 'node:assert/strict'
import { tutorialStep, advanceTutorial, normalizeTutorial } from '../src/game/data/tutorial.js'
import { normalizeGameState } from '../src/game/state/saveService.js'
import { weaponCraftCompatible, craftingCost, craftingLevel } from '../src/game/data/equipment.js'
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

test('save recovery tops up compatible recipes only once',()=>{
 const s=fixture('Power')
 const recipe=equipmentRoster.find(d=>d.slot==='Weapon'&&d.family==='starter'&&d.primary==='Power')
 const cost=craftingCost(recipe,craftingLevel(s),'exact')
 for(const key of Object.keys(cost))s.resources[key]=0
 const recovered=normalizeGameState(s)
 assert.equal(recovered.tutorial.craftingRecovery,true)
 for(const [key,n] of Object.entries(cost))assert.ok(recovered.resources[key]>=n)
 for(const key of Object.keys(cost))recovered.resources[key]=0
 const reloaded=normalizeGameState(recovered)
 for(const key of Object.keys(cost))assert.equal(reloaded.resources[key],0)
})
test('non-deployed compatible hero can fulfill weapon milestone',()=>{
 const s=fixture('Power')
 const other=demoHeroes.find(h=>h.primary==='Magic')
 s.heroes.ownedHeroIds.push(other.id)
 const recipe=equipmentRoster.find(d=>d.slot==='Weapon'&&d.family==='starter'&&d.primary==='Magic')
 assert.equal(weaponCraftCompatible(s,recipe),true)
 const crafted={...s,equipment:{...s.equipment,instances:[{id:'gear-999',definitionId:recipe.id}]}}
 const next=advanceTutorial(s,crafted,{type:'equipment/craft'})
 assert.equal(tutorialStep(next),'equip')
 const equipped={...next,equipment:{...next.equipment,instances:[{...next.equipment.instances[0],equippedHeroId:other.id}]}}
 assert.equal(tutorialStep(advanceTutorial(next,equipped,{type:'equipment/equip'})),'stage4')
})
test('leveling and second-slot milestones persist after completion',()=>{
 const s=fixture('Power'),id=s.heroes.ownedHeroIds[0],other=demoHeroes.find(h=>h.primary==='Magic').id
 s.heroes.ownedHeroIds.push(other)
 s.heroes.levels[id]=1
 s.campaign.clearedStages.push(4)
 assert.equal(tutorialStep(s),'level')
 const leveled={...s,heroes:{...s.heroes,levels:{...s.heroes.levels,[id]:2}}}
 const next=advanceTutorial(s,leveled,{type:'hero/use-experience',payload:{heroId:id}})
 assert.equal(tutorialStep(next),'stage5')
 const cleared={...next,campaign:{...next.campaign,clearedStages:[1,2,3,4,5]}}
 const assigned={...cleared,teams:{...cleared.teams,presets:{...cleared.teams.presets,Campaign:[id,other]}}}
 const complete=advanceTutorial(cleared,assigned,{type:'team/set-slot'})
 assert.equal(tutorialStep(complete),'complete')
 assert.equal(normalizeTutorial(complete).completed,true)
})
