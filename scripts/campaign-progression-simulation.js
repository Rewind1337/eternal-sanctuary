import process from 'node:process'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { campaignChapters } from '../src/playground/data/demoHarbourActivities.js'
import { createPlaygroundScenario } from '../src/game/state/playgroundTools.js'
import gameReducer from '../src/game/state/gameReducer.js'
import { deriveOwnedHeroStats } from '../src/game/data/progression.js'
import { createRosterEncounter, advanceCombatSession } from '../src/game/combat/battleSession.js'
import { buildingAccess } from '../src/game/data/buildingWorkspaces.js'
import { collectPassive, passiveOutputs } from '../src/game/data/passiveProduction.js'
import { equipmentById } from '../src/game/data/equipmentRoster.js'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const profiles=[['active',2,30],['moderate',6,15],['balanced',12,10],['idle',24,5]]
const ranks=['C','B','A','S']
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
export function simulateProgression(start,profile,seed=1,days=14){
 const rng=random(seed),[name,hours,budget]=profile,epoch=Date.now()
 let state=createPlaygroundScenario('fresh',epoch),chapter=1,stage=1,attempts=0,wins=0,now=epoch
 const failures={},milestones=[],breakthroughBlocks={}
 const dispatch=(type,payload)=>{state=gameReducer(state,{type,payload})}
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
  summon()
  const team=state.heroes.ownedHeroIds.map(id=>demoHeroes.find(h=>h.id===id)).sort((a,b)=>(state.heroes.levels[b.id]-state.heroes.levels[a.id])+3*(ranks.indexOf(b.rank)-ranks.indexOf(a.rank))).slice(0,5)
  team.forEach((h,i)=>dispatch('team/set-slot',{presetId:'Campaign',slotIndex:i,heroId:h.id}))
  for(const h of team){
   for(let i=0;i<200;i++){
    const before=state
    dispatch('hero/purchase-breakthrough',h.id)
    if(state===before&&state.heroes.levels[h.id]%10===0&&state.heroes.levels[h.id]/10>(state.heroes.upgradePreviews[h.id]?.breakthroughs??0))breakthroughBlocks[h.aspect]=(breakthroughBlocks[h.aspect]??0)+1
    for(const resource of ['experienceWisp','experienceTome','experienceCodex'])if(state.resources[resource]>0){dispatch('hero/use-experience',{heroId:h.id,resource});break}
    if(state===before)break
   }
   for(const item of state.equipment.instances.filter(i=>!i.equippedHeroId&&equipmentById[i.definitionId].primary===h.primary)){
    const slot=equipmentById[item.definitionId].slot
    if(!state.equipment.instances.some(i=>i.equippedHeroId===h.id&&equipmentById[i.definitionId].slot===slot))dispatch('equipment/equip',{id:item.id,heroId:h.id})
   }
  }
  for(const id of ['forge','grand-archive','conservatory','lighthouse','alchemical-laboratory'])if(buildingAccess(state,id).eligible)dispatch('sanctuary/unlock-building',id)
 }
 for(let session=0;session<days*24/hours&&chapter<=5;session++){
  now=epoch+session*hours*3600000
  if(session)dispatch('playground/advance-time',{milliseconds:hours*3600000})
  dispatch('campaign/collect-idle',{now})
  for(const id of Object.keys(passiveOutputs))state=collectPassive(state,id,now)
  for(let a=0;a<budget&&chapter<=5;a++){
   prepare()
   const teamIds=state.teams.presets.Campaign
   const c=campaignChapters[chapter-1]
   let battle=createRosterEncounter({roster:demoHeroes.map(h=>({...deriveOwnedHeroStats(h,state),level:state.heroes.levels[h.id]??1})),teamIds,stage:{...c.stages[stage-1],chapter:c},seed:Math.floor(rng()*4294967296)})
   while(battle.status==='ongoing')battle=advanceCombatSession(battle)
   attempts++
   if(battle.status!=='victory'){const key=chapter+'-'+stage;failures[key]=(failures[key]??0)+1;continue}
   const before=state
   dispatch('campaign/clear-stage',{chapter,stage,teamIds,seed:Math.floor(rng()*4294967296)})
   if(state===before)throw Error('Victory rejected '+chapter+'-'+stage)
   wins++
   if(chapter===1&&stage===2)dispatch('mailbox/claim',{messageId:'keepers-gift'})
   if(stage===c.stages.length){milestones.push({chapter,day:session*hours/24,attempts,levels:teamIds.filter(Boolean).map(id=>state.heroes.levels[id])});chapter++;stage=1}else stage++
  }
 }
 return {profile:name,start:start.id,seed,days,wins,attempts,nextStage:chapter+'-'+stage,milestones,failures,breakthroughBlocks,summons:state.gacha.totalSummons,gear:state.equipment.instances.length,aether:state.resources.aether,levels:state.heroes.levels}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const days=Number(process.argv[2]??14),seeds=Number(process.argv[3]??1)
 if(!Number.isInteger(days)||days<1||days>90||!Number.isInteger(seeds)||seeds<1||seeds>100)throw Error('Usage: script [days 1–90] [seeds 1–100]')
 for(const profile of profiles)for(const hero of demoHeroes.filter(h=>h.rank==='C'))for(let seed=1;seed<=seeds;seed++)console.log(JSON.stringify(simulateProgression(hero,profile,seed,days)))
}
