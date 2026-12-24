import reducer from '../src/game/state/gameReducer.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { ensureTutorialExperience, tutorialStep, advanceTutorial, normalizeTutorial } from '../src/game/data/tutorial.js'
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

test('deterministic reducer onboarding from fresh account through second slot',()=>{
 let s=createPlaygroundScenario('fresh',1000)
 const first=demoHeroes.find(h=>h.rank==='C'),second=demoHeroes.find(h=>h.rank==='B'&&h.primary!==first.primary)
 const act=(type,payload)=>{s=reducer(s,{type,payload})}
 const summon=(hero,n)=>act('gacha/record-pulls',{count:1,introAPlusObtained:false,introSObtained:false,pulls:[{id:'intro-'+n,pullNumber:n,banner:'Introduction Banner',heroId:hero.id,name:hero.name,title:hero.title,rank:hero.rank,aspect:hero.aspect,isNew:true}]})
 const clear=stage=>act('campaign/clear-stage',{chapter:1,stage,teamIds:[first.id],seed:1})
 assert.equal(tutorialStep(s),'summon')
 summon(first,1);assert.equal(tutorialStep(s),'stage1')
 clear(1);assert.equal(tutorialStep(s),'summon')
 summon(second,2);assert.equal(tutorialStep(s),'stage2')
 clear(2);assert.equal(tutorialStep(s),'mailbox')
 act('mailbox/claim',{messageId:'keepers-gift'});assert.equal(tutorialStep(s),'team-intro');act('tutorial/team-intro');assert.equal(tutorialStep(s),'stage3')
 clear(3);assert.equal(tutorialStep(s),'craft')
 const recipe=equipmentRoster.find(d=>d.family==='starter'&&d.slot==='Weapon'&&d.primary===second.primary)
 act('equipment/craft',{definitionId:recipe.id});assert.equal(tutorialStep(s),'equip')
 act('equipment/equip',{id:s.tutorial.weaponId,heroId:second.id});assert.equal(tutorialStep(s),'stage4')
 clear(4);assert.equal(tutorialStep(s),'level')
 for(let i=0;i<100&&tutorialStep(s)==='level';i++)act('hero/use-experience',{heroId:first.id,resource:'experienceWisp'})
 assert.equal(tutorialStep(s),'stage5')
 clear(5);assert.equal(tutorialStep(s),'team')
 act('team/set-slot',{presetId:'Campaign',slotIndex:1,heroId:second.id})
 assert.equal(tutorialStep(s),'complete')
 assert.equal(tutorialStep(normalizeGameState(s)),'complete')
})

test('level objective recovers missing experience once and permits real leveling',()=>{
 let s=fixture('Power')
 const id=s.heroes.ownedHeroIds[0]
 s.campaign.clearedStages.push(4)
 s.heroes.levels[id]=1
 s.resources.experienceWisp=0
 s=normalizeGameState(s)
 assert.ok(s.resources.experienceWisp>0)
 assert.equal(s.tutorial.levelRecovery,true)
 const spent={...s,resources:{...s.resources,experienceWisp:0}}
 assert.equal(normalizeGameState(spent).resources.experienceWisp,0)
 for(let i=0;i<100&&tutorialStep(s)==='level';i++)s=reducer(s,{type:'hero/use-experience',payload:{heroId:id,resource:'experienceWisp'}})
 assert.equal(tutorialStep(s),'stage5')
})
test('level objective cannot trap a breakthrough-capped hero',()=>{
 const s=fixture('Power'),id=s.heroes.ownedHeroIds[0]
 s.campaign.clearedStages.push(4)
 s.heroes.levels[id]=10
 assert.equal(tutorialStep(ensureTutorialExperience(s)),'stage5')
})

test('first combat introduction persists and does not repeat',async()=>{
 const {needsCombatIntroduction}=await import('../src/game/data/tutorial.js')
 const s=fixture('Power');s.campaign={...s.campaign,clearedStages:[]};s.gacha={...s.gacha,totalSummons:1}
 assert.equal(needsCombatIntroduction(s,1,1),true)
 assert.equal(needsCombatIntroduction(s,1,2),false)
 const next=reducer(s,{type:'tutorial/combat-intro'})
 assert.equal(normalizeTutorial(next).combatIntroduced,true)
 assert.equal(needsCombatIntroduction(next,1,1),false)
 assert.equal(needsCombatIntroduction({...s,campaign:{...s.campaign,clearedStages:[1]}},1,1),false)
})
