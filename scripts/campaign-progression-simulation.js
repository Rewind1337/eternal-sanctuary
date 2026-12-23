import process from 'node:process'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { campaignChapters, demoHarbourActivities } from '../src/playground/data/demoHarbourActivities.js'
import { createPlaygroundScenario } from '../src/game/state/playgroundTools.js'
import gameReducer from '../src/game/state/gameReducer.js'
import { deriveOwnedHeroStats } from '../src/game/data/progression.js'
import { createCombatSession, createEncounterWaves, advanceCombatSession } from '../src/game/combat/battleSession.js'
import { heroBreakthroughRequirements } from '../src/game/data/prototypeEconomy.js'
import { getResource } from '../src/data/resources.js'
import { buildingAccess } from '../src/game/data/buildingWorkspaces.js'
import { collectPassive, passiveOutputs } from '../src/game/data/passiveProduction.js'
import { completionRewards, questRows } from '../src/game/data/quests.js'
import { equipmentRoster, equipmentById } from '../src/game/data/equipmentRoster.js'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { restrictFormation } from '../src/game/data/formationUnlocks.js'

export const profiles=[['active',2,30],['moderate',6,15],['balanced',12,10],['idle',24,5]]
export const expandedProfiles=[["beginner",12,10,20,0.6,0.45,0.5,0.5,0.7,0.8,4],["casual",12,15,30,0.85,0.8,0.85,0.8,0.9,0.9,2],["idle-collector",8,5,10,0.8,0.6,0.7,0.8,1,0.8,4],["active",6,25,30,0.95,0.95,0.95,0.95,0.95,1,1],["optimizer",6,35,45,1,1,1,1,1,1,1],["hardcore",4,60,60,1,0.95,1,0.95,1,1,1],["hero-collector",8,15,25,0.75,0.7,0.7,0.9,0.9,1,2],["favourite-hero",8,20,30,0.95,0.95,0.95,0.85,0.85,0.6,2],["resource-hoarder",12,15,20,0.3,0.4,0.6,1,1,0.3,3],["experimental",6,25,30,0.9,0.9,0.8,0.85,0.85,0.95,1]]
const ranks=['C','B','A','S']
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
export function simulateProgression(start,profile,seed=1,days=14,variant='baseline',growth={health:[.14,.019],offence:[.11,.013],defence:[.06,.0035]}){
 const tutorialComparison=['live-1-5','elite-1-5'].includes(variant)
 const experimental=['level-curve','polynomial'].includes(variant)
 const multiplier=chapter=>variant==='ramp'?1+0.1*(chapter-1):1
 const rng=random(seed),behaviour=random(seed^0x9e3779b9),combatRng=random(seed^0x85ebca6b),[name,hours,budget,minutes=hours*60,xp=1,gear=1,breakthrough=1,quest=1,idle=1,summoning=1,cadence]=profile,epoch=Date.now()
 const chance=p=>behaviour()<p
 let state=createPlaygroundScenario('fresh',epoch),chapter=1,stage=1,attempts=0,wins=0
 const failures={},milestones=[],breakthroughBlocks={},shortages=new Set(),traces=[]
 let combatMs=0,repeatWins=0
 const checkpoints=[], stageResults=[], formationUnlocks=[], tutorialTimeline=[]
 const targetStages=campaignChapters.reduce((sum,c)=>sum+c.stages.length,0)
 const decisionInterval=cadence??({beginner:4,casual:2,active:1,optimizer:1}[name]??1)
 function fight(c,stage,teamIds){
  const roster=demoHeroes.map(h=>({...deriveOwnedHeroStats(h,state),level:state.heroes.levels[h.id]??1}))
  const allies=teamIds.flatMap((id,index)=>id?[{id:'ally:'+id,hero:roster.find(h=>h.id===id),position:['F1','F2','B1','B2','B3'][index]}]:[])
  const waves=createEncounterWaves({...c.stages[stage-1],chapter:c,...(variant==='elite-1-5'&&c.number===1&&stage===5?{enemiesPerWave:1}:{})}).map(w=>w.map(e=>({...e,stats:Object.fromEntries(Object.entries(e.stats).map(([k,v])=>[k,['health','power','magic','focus','defence'].includes(k)?v*(experimental?((variant==='polynomial'?1+growth[k==='health'?'health':k==='defence'?'defence':'offence'][0]*(e.level-1)+growth[k==='health'?'health':k==='defence'?'defence':'offence'][1]*(e.level-1)**2:1.10**(e.level-1)))/(1+0.03*(e.level-1)):multiplier(c.number))*((experimental||variant==='ramp')&&c.number===1&&stage===1&&['power','magic','focus'].includes(k)?0.85:1):v]))})))
  let battle=createCombatSession({allies,waves,seed:Math.floor(combatRng()*4294967296)})
  let duration=0,actions=0
  while(battle.status==='ongoing'){const old=battle;battle=advanceCombatSession(battle);if(old.waveIndex!==battle.waveIndex){duration+=old.battle.currentTime;actions+=old.battle.actionCount}}
  duration+=battle.battle.currentTime;actions+=battle.battle.actionCount;combatMs+=profile.length>3?3000+actions*1000+battle.waveIndex*1500:duration
  if(seed===1&&traces.length<2)traces.push({chapter:c.number,stage,status:battle.status,duration,logs:[...battle.completedLogs,battle.battle.log]})
  return battle
 }
 const policy=experimental?{repeatRewardMultiplier:0.20,firstDropChance:0.20,repeatDropChance:0.10,namedChance:0.10,idleAetherMultiplier:1.25,idleHeroXpMultiplier:1.25,passiveMultiplier:1.15,expeditionMultiplier:1.15,rng}:undefined
 const dispatch=(type,payload)=>{const before=state;state=gameReducer(state,{type,payload},policy);if(chapter===1&&stage<=5&&state!==before){const resources=Object.fromEntries(Object.entries(state.resources).filter(([k,v])=>typeof v==='number'&&v!==before.resources[k]).map(([k,v])=>[k,v-(before.resources[k]??0)]));tutorialTimeline.push({stage,type,payload,resources,levels:state.heroes.levels,team:state.teams.presets.Campaign})}}
 function summon(){
  while(state.resources.summonToken>0){
   const n=state.gacha.totalSummons+1
   if(n===2&&!state.campaign.clearedStages.includes(1))break
   const roll=rng()
   const rank=n===1?'C':n===2?'B':n===10||n===20?'A':n===25||state.gacha.permanentPity>=99?'S':roll<.45?'C':roll<.8?'B':roll<.99?'A':'S'
   const pool=demoHeroes.filter(h=>h.rank===rank),h=n===1?start:pool[Math.floor(rng()*pool.length)]
   const before=state
   dispatch('gacha/record-pulls',{count:1,introAPlusObtained:state.gacha.introAPlusObtained||['A','S'].includes(rank),introSObtained:state.gacha.introSObtained||rank==='S',pulls:[{...h,id:'sim-'+n,heroId:h.id,pullNumber:n,banner:n<=25?'Introduction Banner':'Permanent Banner',isNew:!state.heroes.ownedHeroIds.includes(h.id)}]})
   if(state===before)throw Error('Summon rejected '+n)
  }
 }
 function prepare(){
  if(!state.heroes.ownedHeroIds.length||chance(summoning))summon()
  const team=state.heroes.ownedHeroIds.map(id=>demoHeroes.find(h=>h.id===id)).map(h=>({h,score:(state.heroes.levels[h.id]??1)+3*ranks.indexOf(h.rank)+(name==='favourite-hero'&&h.id===start.id?10000:0)+(name==='beginner'&&state.teams.presets.Campaign.includes(h.id)?100:0)+(name==='experimental'?behaviour()*20:0)+(name==='hero-collector'?state.heroes.ownedHeroIds.indexOf(h.id)*3:0)})).sort((a,b)=>b.score-a.score).map(x=>x.h).slice(0,restrictFormation(state,[1,2,3,4,5]).filter(Boolean).length)
  team.forEach((h,i)=>dispatch('team/set-slot',{presetId:'Campaign',slotIndex:i,heroId:h.id}))
  for(const h of team){
   const useXp=chance(xp),useBreakthrough=chance(breakthrough)
   for(let i=0;i<200;i++){
    const before=state
    if(useBreakthrough)dispatch('hero/purchase-breakthrough',h.id)
    if(state===before&&state.heroes.levels[h.id]%10===0&&state.heroes.levels[h.id]/10>(state.heroes.upgradePreviews[h.id]?.breakthroughs??0)){breakthroughBlocks[h.aspect]=(breakthroughBlocks[h.aspect]??0)+1;for(const req of heroBreakthroughRequirements(h,state.heroes.levels[h.id])??[]){const key=getResource(req.id)?.resourceKey;if(key&&(state.resources[key]??0)<req.amount)shortages.add(h.id+':'+state.heroes.levels[h.id]+':'+key)}}
    if(useXp)for(const resource of ['experienceWisp','experienceTome','experienceCodex'])if(state.resources[resource]>0){dispatch('hero/use-experience',{heroId:h.id,resource});break}
    if(state===before)break
   }
   if(chance(gear))for(const item of state.equipment.instances.filter(i=>!i.equippedHeroId&&equipmentById[i.definitionId].primary===h.primary)){
    const slot=equipmentById[item.definitionId].slot
    if(!state.equipment.instances.some(i=>i.equippedHeroId===h.id&&equipmentById[i.definitionId].slot===slot))dispatch('equipment/equip',{id:item.id,heroId:h.id})
   }
  }
  if(chance(quest))for(const group of ['daily','weekly'])for(const reward of completionRewards(state,group,epoch+state.playground.clockOffsetMs))if(reward.ready&&!reward.claimed)dispatch('quest/claim',reward.id)
  if(chance(quest))for(const row of questRows(state,'achievements',epoch+state.playground.clockOffsetMs))if(row.progress>=row.goal)dispatch('quest/claim',row.id)
  for(const id of ['forge','grand-archive','conservatory','lighthouse','alchemical-laboratory'])if(buildingAccess(state,id).eligible)dispatch('sanctuary/unlock-building',id)
  for(const b of state.sanctuary.buildings){
   if(!buildingAccess(state,b.buildingId).unlocked)continue
   for(const w of b.workspaces){if(w.assignedHeroId)continue;const h=state.heroes.ownedHeroIds.find(id=>!state.sanctuary.buildings.some(b=>b.workspaces.some(w=>w.assignedHeroId===id)));if(h)dispatch('sanctuary/assign-hero',{buildingId:b.buildingId,workspaceId:w.id,heroId:h})}
   if(state.resources.aether>(name==='resource-hoarder'?20000:5000)&&chance(gear))dispatch('sanctuary/upgrade-building',b.buildingId)
  }
  if(state.resources.aether>5000)for(const h of team){const d=equipmentRoster.find(d=>d.family==='starter'&&d.primary===h.primary&&!state.equipment.instances.some(i=>equipmentById[i.definitionId].slot===d.slot&&i.equippedHeroId===h.id));if(d)dispatch('equipment/craft',{definitionId:d.id})}
  if(state.resources.aether>5000)for(const item of state.equipment.instances.filter(i=>i.equippedHeroId))dispatch('equipment/level-up',{id:item.id,itemLevel:item.itemLevel+1})
 }
 let blockedSignature=null,blockedFarms=0
 const recoveryBudget={beginner:3,casual:2,'idle-collector':0,active:3,optimizer:2,hardcore:8,'hero-collector':2,'favourite-hero':4,'resource-hoarder':2,experimental:2}[name]??budget
 for(let session=0;session<=days*24/hours;session++){
  const now=epoch+session*hours*3600000
  if(session)dispatch('playground/advance-time',{milliseconds:hours*3600000})
  if(chance(idle))dispatch('campaign/collect-idle',{now})
  if(chance(idle))for(const id of Object.keys(passiveOutputs))state=collectPassive(state,id,now,policy?.passiveMultiplier)
  for(const entry of state.expeditions??[])if(entry.readyAt<=now)dispatch('expedition/claim-preview',{id:entry.id,now})
  if(session>0&&session*hours%24===0)checkpoints.push({day:session*hours/24,wins,aether:state.resources.aether,gear:state.equipment.instances.length,repeatWins,levels:{...state.heroes.levels}})
  if(session*hours===days*24)break
  if(chapter>=5){
   const busy=new Set([...state.sanctuary.buildings.flatMap(b=>b.workspaces.map(w=>w.assignedHeroId)),...(state.expeditions??[]).flatMap(e=>e.heroIds)])
   const available=state.heroes.ownedHeroIds.filter(id=>!busy.has(id))
   const definition=demoHarbourActivities.expeditions.filter(d=>d.minHeroes<=available.length&&d.durationSeconds<=hours*3600).sort((a,b)=>b.durationSeconds-a.durationSeconds)[0]
   if(definition)dispatch('expedition/dispatch',{expeditionId:definition.id,heroIds:available.slice(0,definition.maxHeroes),now})
  }
  const sessionStart=combatMs
  blockedFarms=0
  for(let a=0;a<budget&&combatMs-sessionStart<minutes*60000;a++){
   if(a===0||a%decisionInterval===0){prepare();combatMs+=profile.length>3?5000:0}
   const teamIds=restrictFormation(state,state.teams.presets.Campaign)
   const finished=chapter>(tutorialComparison?campaignChapters.length:5),c=campaignChapters[finished?4:chapter-1]
   const signature=JSON.stringify([chapter,stage,teamIds,teamIds.filter(Boolean).map(id=>deriveOwnedHeroStats(demoHeroes.find(h=>h.id===id),state))])
   if(!finished&&signature===blockedSignature){
    if(blockedFarms>=recoveryBudget)break
    blockedFarms++
    if(stage===1&&chapter===1)break
    const fc=stage>1?c:campaignChapters[chapter-2],fs=stage>1?stage-1:fc.stages.length
    const farm=fight(fc,fs,teamIds);attempts++
    if(farm.status==='victory'){dispatch('campaign/clear-stage',{chapter:fc.number,stage:fs,teamIds,seed:Math.floor(rng()*4294967296)});repeatWins++}else break
    continue
   }
   const battle=fight(c,finished?10:stage,teamIds)
   attempts++
   if(finished){if(battle.status==='victory'){dispatch('campaign/clear-stage',{chapter:5,stage:10,teamIds,seed:Math.floor(rng()*4294967296)});repeatWins++}continue}
   if(battle.status!=='victory'){blockedSignature=signature;const key=chapter+'-'+stage;failures[key]=(failures[key]??0)+1;if(blockedFarms<recoveryBudget&&a+1<budget&&(stage>1||chapter>1)){const fc=stage>1?c:campaignChapters[chapter-2],fs=stage>1?stage-1:fc.stages.length;const farm=fight(fc,fs,teamIds);attempts++;a++;blockedFarms++;if(farm.status==='victory'){dispatch('campaign/clear-stage',{chapter:fc.number,stage:fs,teamIds,seed:Math.floor(rng()*4294967296)});repeatWins++}}continue}
   const before=state
   dispatch('campaign/clear-stage',{chapter,stage,teamIds,seed:Math.floor(rng()*4294967296)})
   if(state===before)throw Error('Victory rejected '+chapter+'-'+stage)
   wins++;blockedFarms=0
   stageResults.push({chapter,stage,firstAttempt:!failures[chapter+'-'+stage],elapsedHours:session*hours+(combatMs-sessionStart)/3600000,failures:failures[chapter+'-'+stage]??0})
   if((chapter===1&&[5,10].includes(stage))||(chapter===4&&stage===10)||(chapter===7&&stage===15))formationUnlocks.push({slot:chapter===7?'B3':chapter===4?'B2':stage===5?'F2':'B1',elapsedHours:session*hours+(combatMs-sessionStart)/3600000})
   if(tutorialComparison&&wins===targetStages)return {variant,profile:name,start:start.id,seed,days,wins,attempts,repeatWins,combatMs,elapsedHours:session*hours+(combatMs-sessionStart)/3600000,stageResults,formationUnlocks,tutorialTimeline,failures,milestones,summons:state.gacha.totalSummons,gear:state.equipment.instances.length,breakthroughs:Object.fromEntries(Object.entries(state.heroes.upgradePreviews).map(([id,p])=>[id,p.breakthroughs??0])),levels:state.heroes.levels,resources:state.resources,nextStage:null}
   if(chapter===1&&stage>=2&&chance(quest))dispatch('mailbox/claim',{messageId:'keepers-gift'})
   if(stage===c.stages.length){milestones.push({chapter,day:session*hours/24,attempts,levels:teamIds.filter(Boolean).map(id=>state.heroes.levels[id])});chapter++;stage=1}else stage++
  }
 }
 return {variant,stageResults,formationUnlocks,tutorialTimeline,resources:state.resources,breakthroughs:Object.fromEntries(Object.entries(state.heroes.upgradePreviews).map(([id,p])=>[id,p.breakthroughs??0])),checkpoints,combatMs,repeatWins,shortages:[...shortages],traces,profile:name,start:start.id,seed,days,wins,attempts,nextStage:chapter+'-'+stage,milestones,failures,breakthroughBlocks,summons:state.gacha.totalSummons,gear:state.equipment.instances.length,aether:state.resources.aether,levels:state.heroes.levels}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const days=Number(process.argv[2]??14),seeds=Number(process.argv[3]??1)
 if(!Number.isInteger(days)||days<1||days>90||!Number.isInteger(seeds)||seeds<1||seeds>100)throw Error('Usage: script [days 1–90] [seeds 1–100]')
 if(['population','paired'].includes(process.argv[4])){
  const paired=process.argv[4]==='paired'
  for(const variant of paired?['live-1-5','elite-1-5']:['live-1-5'])for(const profile of expandedProfiles)for(const hero of demoHeroes.filter(h=>h.rank==='C'))for(let seed=1;seed<=(paired?2:4);seed++)console.log(JSON.stringify(simulateProgression(hero,profile,seed,days,variant)))
 }else if(process.argv[4]==='tutorial-comparison'){
  const starters=demoHeroes.filter(h=>h.rank==='C')
  for(const variant of ['live-1-5','elite-1-5'])for(const profile of [['beginner',12,5],['casual',8,10],['active',4,20],['optimizer',3,30]])for(let seed=1;seed<=25;seed++)console.log(JSON.stringify(simulateProgression(starters[(seed-1)%5],profile,seed,days,variant)))
 }else for(const profile of profiles)for(const hero of demoHeroes.filter(h=>h.rank==='C'))for(let seed=1;seed<=seeds;seed++)console.log(JSON.stringify(simulateProgression(hero,profile,seed,days,process.argv[4]??'baseline')))
}
