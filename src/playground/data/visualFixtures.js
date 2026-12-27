import { advanceSummonPity, rollSummonRank, summonPity } from '../../game/data/summoning.js'
import {shopPeriodKey} from '../../game/data/townShop.js'
import {nextBattleActor} from '../../game/combat/combatEngine.js'
import {createInitialGameState} from '../../game/state/initialGameState.js'
import {compatibleEquipment,seededRandom,reduceEquipment} from '../../game/data/equipment.js'
import {normalizeExpeditionOffers} from '../../game/data/expeditionOffers.js'
import {demoHeroes} from './demoHeroes.js'
import {economy} from '../../game/data/prototypeEconomy.js'
import {demoHarbourActivities} from './demoHarbourActivities.js'
import {createRosterEncounter,createCombatSession,createEncounterWaves} from '../../game/combat/battleSession.js'
import {advancePlaybackPhase,createPlaybackState,currentPlaybackFrame,playbackDuration} from '../combat/combatPlayback.js'
export function createVisualFixture(step={}){
 let demo=createInitialGameState(1767225600000)
 // Review-only legal summon history, including late-intro and permanent banner checkpoints.
 if(step.summonReview){
  const owned=new Set(demo.heroes.ownedHeroIds)
  const ids=['tessa','garrick','lumi','corin','tessa','aric','lumi','elowen','corin','tessa']
  const rankIds={C:'tessa',B:'garrick',A:'elowen',S:'vaela'}
  const history=Array.from({length:step.summonCount??ids.length},(_,index)=>{
   const heroId=ids[index]??rankIds[rollSummonRank(demo.gacha,0)]
   const {name,title,rank,aspect}=demoHeroes.find(hero=>hero.id===heroId)
   demo.gacha=advanceSummonPity(demo.gacha,rank)
   const isNew=!owned.has(heroId)
   if(isNew){owned.add(heroId);demo.heroes.levels[heroId]=1}
   else{
    demo.gacha.duplicateCounts[heroId]=(demo.gacha.duplicateCounts[heroId]??0)+1
    demo.heroes.fragments[heroId]=(demo.heroes.fragments[heroId]??0)+economy.duplicateFragments[rank]
   }
   return {id:'visual-summon-'+(index+1),pullNumber:index+1,banner:index+1<=summonPity.introduction?'Introduction Banner':'Permanent Banner',heroId,name,title,rank,aspect,isNew}
  })
  demo.heroes.ownedHeroIds=[...owned]
  demo.gacha.history=history
  demo.resources.summonToken=18
  demo.quests.lifetime.summons=history.length
 }
 if(step.forgeReview){
  // Isolated, legal review data: partially upgraded gear, locked/equipped items,
  // an affordable Forge upgrade, and mixed workforce slots where requested.
  const forge=demo.sanctuary.buildings.find(b=>b.buildingId==='forge')
  forge.level=step.forgeWorkspaceReview?7:3
  if(step.forgeWorkspaceReview)forge.workspaces=[{...forge.workspaces[0],assignedHeroId:'corin'},{id:'forge-workspace-2',assignedHeroId:null},{id:'forge-workspace-3',assignedHeroId:'tessa'}]
  demo.account.level=20
  demo.resources={...demo.resources,aether:100000,buildingSupplies:100,equipmentAlloy:500,enchantedFibre:500,temperingDust:1000,temperingDust2:500,temperingDust3:200,temperingDust4:100}
  const first=demo.equipment.instances[0].id
  for(let i=0;i<4;i++)demo=reduceEquipment(demo,{type:'equipment/enhance',payload:{id:first,seed:42+i}})
  demo=reduceEquipment(demo,{type:'equipment/level-up',payload:{id:first,itemLevel:8}})
  demo=reduceEquipment(demo,{type:'equipment/equip',payload:{id:demo.equipment.instances.find(i=>i.definitionId==='apprentice-staff').id,heroId:'tessa'}})
  demo=reduceEquipment(demo,{type:'equipment/lock',payload:{id:demo.equipment.instances.find(i=>i.definitionId==='hunters-bow').id}})
 }
 if(step.allHeroes){demo.heroes.ownedHeroIds=demoHeroes.map(hero=>hero.id);demo.heroes.levels=Object.fromEntries(demoHeroes.map(hero=>[hero.id,1]))}
 if(step.workspaceReview){const hall=demo.sanctuary.buildings.find(b=>b.buildingId==='hero-hall');hall.level=7;hall.workspaces=[{...hall.workspaces[0],assignedHeroId:'tessa'},{id:'hero-hall-workspace-2',assignedHeroId:null},{id:'hero-hall-workspace-3',assignedHeroId:'corin'}]}
 if(step.level)demo.heroes.levels.tessa=step.level
 demo.heroes.upgradePreviews.tessa={breakthroughs:step.breakthroughs??0,enhancements:step.enhancements??[],basicSkillUpgrades:step.basicSkillUpgrades??[],ultimateSkillUpgrades:step.ultimateSkillUpgrades??[]}
 if(step.funded){for(const key of Object.keys(demo.resources))if(!key.startsWith('expeditionEnergy'))demo.resources[key]=1000000;demo.heroes.fragments.tessa=500}
 if(step.equipment||step.equipped){const hero=demoHeroes.find(h=>h.id==='tessa');const choices=compatibleEquipment(demo.equipment.instances,hero,'Weapon');if(choices.length<2)throw Error('Missing compatible preview weapons');choices[0].equippedHeroId=hero.id}
 if(step.shopLevel){const building=demo.sanctuary.buildings.find(b=>b.buildingId==='trading-post');if(building)building.level=step.shopLevel}
 if(step.shopPoor){demo.resources.aether=0;demo.resources.starseal=0}
 if(step.shopSoldOut)demo.shopPurchases={...demo.shopPurchases,wisps:{period:shopPeriodKey('daily',Date.now()),quantity:5}}
 demo.expeditionOffers=normalizeExpeditionOffers(demo,seededRandom(42))
 return demo
}
export function createVisualBoss(stage,state){
 const [boss]=createEncounterWaves(stage)[0]
 const regular=createEncounterWaves(visualCombatStage,true)[0].filter(u=>u.position!==boss.position)
 const allies=state.teams.presets.Favourites.map((id,index)=>({id:'ally:'+id,hero:demoHeroes.find(h=>h.id===id),position:regular.concat(boss).map(u=>u.position)[index]}))
 // Preview only: use all five distinct formation positions, with the boss in its canonical slot.
 return createPlaybackState(createCombatSession({allies,waves:[[...regular,boss]],seed:42}))
}
export const visualCombatStage={stage:6,waves:1,enemiesPerWave:5,chapter:demoHarbourActivities.chapter}
export function createVisualCombat(mode,state){
 let session=createRosterEncounter({roster:demoHeroes,teamIds:state.teams.presets.Favourites,stage:visualCombatStage,sandbox:true,seed:42})
 if(mode==='victory'||mode==='defeat'){
  const losing=mode==='victory'?'enemy':'ally'
  session={...session,battle:{...session.battle,units:session.battle.units.map(u=>u.side===losing?{...u,health:1,nextActionAt:u.nextActionAt+100000}:u)}}
 }
 let playback=createPlaybackState(session)
 if(mode==='formation')return playback
 for(let i=0;i<3000;i++){
  const frame=currentPlaybackFrame(playback)
  const match=mode==='melee'?frame?.lungeTargetId&&frame.kind==='approach':mode==='ranged'?frame?.travels.length:mode==='ultimate'?frame?.skill?.skillSlot==='ultimate':mode==='reaction'?frame?.events.some(e=>e.type==='reaction'):mode==='victory'||mode==='defeat'? !playback.plan&&playback.session.status===mode:false
  if(match)return {...playback,elapsed:playbackDuration(playback)*(mode==='melee'?.95:.5)}
  if(mode==='targeting'&&!playback.plan&&nextBattleActor(playback.session.battle)?.side==='ally')return playback
  const next=advancePlaybackPhase(playback,{manual:false,reducedMotion:false})
  if(next===playback)break
  playback=next
 }
 return null
}
