import { advanceSummonPity, rollSummonRank, summonPity } from '../../game/data/summoning.js'
import {shopPeriodKey} from '../../game/data/townShop.js'
import {nextBattleActor} from '../../game/combat/combatEngine.js'
import {createInitialGameState} from '../../game/state/initialGameState.js'
import {compatibleEquipment,seededRandom,reduceEquipment} from '../../game/data/equipment.js'
import {normalizeExpeditionOffers} from '../../game/data/expeditionOffers.js'
import {demoHeroes} from './demoHeroes.js'
import {enemyRoster} from '../../game/data/enemyRoster.js'
import {normalizeGarden} from '../../game/data/conservatory.js'
import {demoPlants} from './demoPlants.js'
import {buildingUpgradeRequirements,economy} from '../../game/data/prototypeEconomy.js'
import {demoHarbourActivities} from './demoHarbourActivities.js'
import {createRosterEncounter,createCombatSession,createEncounterWaves} from '../../game/combat/battleSession.js'
import {advancePlaybackPhase,createPlaybackState,currentPlaybackFrame,playbackDuration} from '../combat/combatPlayback.js'
export const VISUAL_FIXTURE_TIME=1767225600000
export function createVisualFixture(step={}){
 let demo=createInitialGameState(VISUAL_FIXTURE_TIME)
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
  for(let i=0;i<(step.forgeEnhancementCount??4);i++)demo=reduceEquipment(demo,{type:'equipment/enhance',payload:{id:first,seed:42+i}})
  demo=reduceEquipment(demo,{type:'equipment/level-up',payload:{id:first,itemLevel:8}})
  demo=reduceEquipment(demo,{type:'equipment/equip',payload:{id:demo.equipment.instances.find(i=>i.definitionId==='apprentice-staff').id,heroId:'tessa'}})
  demo=reduceEquipment(demo,{type:'equipment/lock',payload:{id:demo.equipment.instances.find(i=>i.definitionId==='hunters-bow').id}})
 }
 if(step.conservatoryReview){
  const garden=demo.sanctuary.buildings.find(b=>b.buildingId==='conservatory')
  garden.level=step.conservatoryUpgradeReview?9:8
  garden.workspaces=[{...garden.workspaces[0],assignedHeroId:'tessa'},{id:'conservatory-workspace-2',assignedHeroId:'corin'},{id:'conservatory-workspace-3',assignedHeroId:null}]
  const cost=buildingUpgradeRequirements(garden.level)
  demo.account.level=Math.max(45,cost.accountLevel)
  demo.resources={...demo.resources,aether:cost.aether+25000,buildingSupplies:cost.buildingSupplies+15}
  demo.buildingIntroductions.conservatory='completed'
  // Review only: display every crop-art stage, an empty replantable plot and a locked plot.
  const plot=(id,plantId,fraction)=>({id,plantId,progress:demoPlants.find(p=>p.id===plantId).growthSeconds*1000*fraction,updatedAt:VISUAL_FIXTURE_TIME})
  demo.garden=normalizeGarden({
   plots:[plot(1,'moonleaf',1),plot(2,'glass-orchid',.45),plot(3,'sunroot',.75),{id:4,lastPlantId:'tide-reed'},plot(5,'tide-reed',.12)],
   stock:{moonleaf:12,'glass-orchid':8,sunroot:0,'tide-reed':4},
   marketFactors:{moonleaf:1.65,'glass-orchid':.7,sunroot:1.1,'tide-reed':1.25},
   marketUpdatedAt:VISUAL_FIXTURE_TIME-15*60000
  },VISUAL_FIXTURE_TIME)
 }
 if(step.harbourReview){
  const harbour=demo.sanctuary.buildings.find(b=>b.buildingId==='harbour')
  harbour.level=step.tab==='Workspaces'?7:3
  if(step.tab==='Workspaces')harbour.workspaces=[{...harbour.workspaces[0],assignedHeroId:'corin'},{id:'harbour-workspace-2',assignedHeroId:null},{id:'harbour-workspace-3',assignedHeroId:'tessa'}]
  demo.account.level=20
  demo.resources={...demo.resources,aether:80000,buildingSupplies:100,starseal:125,expeditionEnergy:7}
  demo.campaign.idle.lastCollectedAt=VISUAL_FIXTURE_TIME-720*60000
  if(step.tab==='Expeditions'){
   demo.expeditions=[
    {id:'visual-ready',expeditionId:'15-aether',heroIds:['dorian'],readyAt:VISUAL_FIXTURE_TIME-1000,rewardPackage:{guaranteed:[{id:'aether',quantity:300}],bonus:[],configured:true}},
    {id:'visual-travelling',expeditionId:'30-equipment-alloy',heroIds:['serin'],readyAt:VISUAL_FIXTURE_TIME+17*60000,rewardPackage:{guaranteed:[{id:'equipment-alloy',quantity:7}],bonus:[],configured:true}}
   ]
   harbour.workspaces[0].assignedHeroId='solenne'
   demo.expeditionOffers=['15-aether','B-90-equipment-alloy','480-aether']
  }
 }
 if(step.lighthouseReview){
  const lighthouse=demo.sanctuary.buildings.find(b=>b.buildingId==='lighthouse')
  lighthouse.level=step.tab==='Lighthouse Upgrade'?6:7
  lighthouse.workspaces=[{...lighthouse.workspaces[0],assignedHeroId:'corin'},{id:'lighthouse-workspace-2',assignedHeroId:null},...(lighthouse.level===7?[{id:'lighthouse-workspace-3',assignedHeroId:'tessa'}]:[])]
  demo.account.level=35
  demo.resources={...demo.resources,aether:100000,buildingSupplies:100,expeditionEnergy:6}
  demo.energyUpdatedAt=VISUAL_FIXTURE_TIME-8*60000
 }
 if(step.archiveReview){
  // Use only canonical entries, with a mix of recorded and concealed enemies.
  demo.campaign.discoveredEnemyIds=['Verdant','Tidal','Machine'].flatMap((aspect,i)=>enemyRoster.filter(e=>e.aspect===aspect).slice(0,i===1?3:2).map(e=>e.id))
  demo.buildingIntroductions['grand-archive']='completed'
  if(step.tab==='Workspaces'||step.tab==='Grand Archive Upgrade'){
   const archive=demo.sanctuary.buildings.find(b=>b.buildingId==='grand-archive')
   archive.level=step.tab==='Workspaces'?7:3
   demo.heroes.ownedHeroIds.push('elowen')
   demo.heroes.levels.elowen=1
   archive.workspaces=[{...archive.workspaces[0],assignedHeroId:'elowen'},...(archive.level===7?[{id:'grand-archive-workspace-2',assignedHeroId:'corin'},{id:'grand-archive-workspace-3',assignedHeroId:null}]:[])]
   demo.account.level=35
   demo.resources={...demo.resources,aether:100000,buildingSupplies:100}
   const target=archive.level===7?'magicSkillManualVol2':'magicSkillManualVol1'
   demo.selectableProduction['grand-archive']={...demo.selectableProduction['grand-archive'],selected:target,bank:{[target]:2.5},lastUpdatedAt:VISUAL_FIXTURE_TIME-7200000}
  }
 }
 if(step.labReview||step.spiritReview){
  const id=step.labReview?'alchemical-laboratory':'spirit-sanctuary'
  const b=demo.sanctuary.buildings.find(b=>b.buildingId===id)
  const preferred=step.labReview?'rook':'moss'
  b.level=step.tab.endsWith(' Upgrade')?6:7
  if(!demo.heroes.ownedHeroIds.includes(preferred))demo.heroes.ownedHeroIds.push(preferred)
  demo.heroes.levels[preferred]=1
  b.workspaces=[{...b.workspaces[0],assignedHeroId:preferred},{id:id+'-workspace-2',assignedHeroId:'corin'},...(b.level===7?[{id:id+'-workspace-3',assignedHeroId:null}]:[])]
  demo.account.level=35
  demo.resources={...demo.resources,aether:100000,buildingSupplies:100}
  if(step.labReview)demo.selectableProduction[id]={...demo.selectableProduction[id],selected:'equipmentAlloy',bank:{equipmentAlloy:8.5,enchantedFibre:2},lastUpdatedAt:VISUAL_FIXTURE_TIME-7200000}
  else demo.passiveProduction[id]={...demo.passiveProduction[id],pending:5.5,lastUpdatedAt:VISUAL_FIXTURE_TIME-7200000}
 }
 if(step.shrineReview){
  const b=demo.sanctuary.buildings.find(b=>b.buildingId==='shrine')
  b.level=step.tab==='Shrine Upgrade'?6:7
  if(!demo.heroes.ownedHeroIds.includes('lumi'))demo.heroes.ownedHeroIds.push('lumi')
  demo.heroes.levels.lumi=1
  b.workspaces=[{...b.workspaces[0],assignedHeroId:'lumi'},{id:'shrine-workspace-2',assignedHeroId:'corin'},...(b.level===7?[{id:'shrine-workspace-3',assignedHeroId:null}]:[])]
  demo.account.level=35
  demo.resources={...demo.resources,aether:100000,buildingSupplies:100,remembranceSigil:86}
  demo.heroes.fragments={...demo.heroes.fragments,tessa:38,lumi:12}
  demo.selectableProduction.shrine={...demo.selectableProduction.shrine,selected:'tessa',bank:{tessa:4.5,lumi:2},lastUpdatedAt:VISUAL_FIXTURE_TIME-7200000}
 }
 if(step.shopReview){
  const b=demo.sanctuary.buildings.find(b=>b.buildingId==='trading-post')
  b.level=step.shopLevel
  demo.account.level=35
  demo.resources={...demo.resources,aether:100000,buildingSupplies:100,starseal:1250}
  for(const id of ['elowen','vaela']){if(!demo.heroes.ownedHeroIds.includes(id))demo.heroes.ownedHeroIds.push(id);demo.heroes.levels[id]=1}
  b.workspaces=economy.workforceLevels.filter(l=>l<=b.level).map((_,i)=>({id:'trading-post-workspace-'+(i+1),assignedHeroId:step.tab==='Workspaces'?['tessa','corin',null][i]??null:null}))
  if(step.tab==='Daily')demo.shopPurchases={wisps:{period:shopPeriodKey('daily',VISUAL_FIXTURE_TIME),quantity:5},alloy:{period:shopPeriodKey('daily',VISUAL_FIXTURE_TIME),quantity:1}}
 }
 if(step.globalPanel){
  demo.account.level=35
  demo.account.experience=100
  demo.campaign.clearedStages=Array.from({length:10},(_,i)=>i+1)
  demo.campaign.clearedByChapter[2]=Array.from({length:10},(_,i)=>i+1)
  demo.campaign.maxUnlockedStage=10
  demo.resources={...demo.resources,aether:100000,starseal:1250,buildingSupplies:100}
  demo.heroes.fragments={tessa:38,corin:12,solenne:6}
  demo.heroes.levels.solenne=25
  const day=Math.floor(VISUAL_FIXTURE_TIME/86400000)
  demo.quests.daily={key:day,counts:{wins:3,summons:1,training:1,idle:1},claimed:['reward-1']}
  demo.quests.weekly={key:Math.floor((day+3)/7),counts:{wins:12,summons:10,training:3,idle:2},claimed:[]}
  demo.quests.lifetime={wins:20,summons:10,heroLevels:24,equipmentLevels:3}
  for(const [i,id] of ['hero-hall','grand-archive','alchemical-laboratory','shrine'].entries()){
   const b=demo.sanctuary.buildings.find(b=>b.buildingId===id)
   b.level=4
   b.workspaces=[{...b.workspaces[0],assignedHeroId:demo.heroes.ownedHeroIds[i]},{id:id+'-workspace-2',assignedHeroId:null}]
  }
  for(const [id,target] of [['grand-archive','magicSkillManualVol1'],['alchemical-laboratory','equipmentAlloy'],['shrine','tessa']]){
   demo.selectableProduction[id]={...demo.selectableProduction[id],selected:target,bank:{[target]:4.5},lastUpdatedAt:VISUAL_FIXTURE_TIME-7200000}
  }
  if(step.mailClaimed){demo.mailbox.readMessageIds=['keepers-gift'];demo.mailbox.claimedMessageIds=['keepers-gift']}
 }
 if(step.allHeroes){demo.heroes.ownedHeroIds=demoHeroes.map(hero=>hero.id);demo.heroes.levels=Object.fromEntries(demoHeroes.map(hero=>[hero.id,1]))}
 if(step.workspaceReview){const hall=demo.sanctuary.buildings.find(b=>b.buildingId==='hero-hall');hall.level=7;hall.workspaces=[{...hall.workspaces[0],assignedHeroId:'tessa'},{id:'hero-hall-workspace-2',assignedHeroId:null},{id:'hero-hall-workspace-3',assignedHeroId:'corin'}]}
 if(step.profileHero&&demo.heroes.ownedHeroIds.includes(step.profileHero))demo.profile.showcaseHeroId=step.profileHero
 if(step.level)demo.heroes.levels.tessa=step.level
 demo.heroes.upgradePreviews.tessa={breakthroughs:step.breakthroughs??0,enhancements:step.enhancements??[],basicSkillUpgrades:step.basicSkillUpgrades??[],ultimateSkillUpgrades:step.ultimateSkillUpgrades??[]}
 if(step.funded){for(const key of Object.keys(demo.resources))if(!key.startsWith('expeditionEnergy'))demo.resources[key]=1000000;demo.heroes.fragments.tessa=500}
 if(step.equipment||step.equipped){const hero=demoHeroes.find(h=>h.id==='tessa');const choices=compatibleEquipment(demo.equipment.instances,hero,'Weapon');if(choices.length<2)throw Error('Missing compatible preview weapons');choices[0].equippedHeroId=hero.id}
 if(step.shopLevel){const building=demo.sanctuary.buildings.find(b=>b.buildingId==='trading-post');if(building)building.level=step.shopLevel}
 if(step.shopPoor){demo.resources.aether=0;demo.resources.starseal=0}
 if(step.shopSoldOut)demo.shopPurchases={...demo.shopPurchases,wisps:{period:shopPeriodKey('daily',VISUAL_FIXTURE_TIME),quantity:5}}
 demo.expeditionOffers=normalizeExpeditionOffers({...demo,expeditionOffers:step.harbourReview&&step.tab==='Expeditions'?demo.expeditionOffers:[]},seededRandom(42))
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
