import { buildingUpgradeRequirements } from './prototypeEconomy.js'
import { buildingAccess } from './buildingWorkspaces.js'
import { featureAccess } from './featureUnlocks.js'

const definitions = [
 ['wins','Win campaign stages',3,20],['summons','Summon heroes',1,10],
 ['training','Use hero experience items',1,10],['idle','Collect campaign idle rewards',1,5],
 ['equipment','Upgrade or craft equipment',1,5],['expeditions','Complete expeditions',0,5],
 ['breakthroughs','Complete hero breakthroughs',0,2],['upgrades','Upgrade hero skills or enhancements',0,3],
 ['buildings','Upgrade sanctuary buildings',0,1],['bosses','Win boss challenges',0,3],
]
const standard=[1,5,10,20,30,40,50,75,100]
const milestones={summons:[1,10,20,30,40,50,75,100],wins:[2,5,10,20,30,40,50],idleMinutes:[15,60,120,240,480,720,1080,1440,2160,2880,4320],breakthroughs:[1,2,3,4,6,8,10,12,14],upgrades:[1,2,3,4,6,8,10,12,14],buildings:[1,2,3,4,6,8,10,12,14],bosses:[1,2,3,4,5,10,15,20,25,30,35,40,45,50,60]}
const increment=key=>({wins:10,summons:100,idleMinutes:1440,breakthroughs:2,upgrades:2,buildings:2,bosses:10}[key]??25)
export function achievementGoal(key,tier){
 const list=milestones[key]??standard
 return list[tier]??(list.at(-1)+(tier-list.length+1)*increment(key))
}
const clean=map=>Object.fromEntries(Object.entries(map??{}).filter(([,v])=>Number.isSafeInteger(v)&&v>=0))
export function normalizeQuests(q={},state={}){
 const lifetime=clean(q.lifetime)
 lifetime.summons=Math.max(lifetime.summons??0,state.gacha?.totalSummons??0)
 const c=state.campaign
 const cleared=(c?.clearedStages?.length??0)+Object.entries(c?.clearedByChapter??{}).filter(([k])=>k!=='1').reduce((n,[,v])=>n+(Array.isArray(v)?v.length:0),0)
 lifetime.wins=Math.max(lifetime.wins??0,cleared)
 return {progress:{},claimedIds:[],lifetime,tiers:clean(q.tiers),daily:q.daily??{},weekly:q.weekly??{}}
}
function period(now,weekly){
 const day=Math.floor(now/86400000)
 return weekly?Math.floor((day+3)/7):day
}
const gates={equipment:['forge','Crafting'],expeditions:['harbour','Expeditions'],upgrades:['hero-hall','Skills'],bosses:['harbour','Boss Challenges']}
function objectives(state,group){
 const weekly=group==='weekly'
 let replacementGoal=weekly?20:3
 return definitions.filter(row=>row[weekly?3:2]>0).map(([key,title,d,w])=>{
   const goal=weekly?w:d
   const gate=gates[key]
   const available=(!gate||featureAccess(state,...gate).unlocked)&&
     (key!=='buildings'||state.sanctuary.buildings.some(b=>{const cost=buildingUpgradeRequirements(b.level);return cost&&buildingAccess(state,b.buildingId).unlocked&&state.account.level>=cost.accountLevel}))&&
     (key!=='breakthroughs'||state.heroes?.ownedHeroIds?.some(id=>(state.heroes.levels[id]??1)>=10))
   return available?{key,title,goal,event:key}:{key,title:'Win additional campaign stages',goal:(replacementGoal+=goal),event:'wins'}
 })
}
function validatedObjectives(saved,state,group){
 const defaults=objectives(state,group)
 if(!Array.isArray(saved)||saved.length!==defaults.length)return defaults
 let replacementGoal=group==='weekly'?20:3
 const canonical=[]
 for(const [key,title,d,w] of definitions.filter(row=>row[group==='weekly'?3:2]>0)){
   const goal=group==='weekly'?w:d
   const entry=saved.find(o=>o?.key===key)
   if(entry?.event===key&&entry.goal===goal)canonical.push({key,title,goal,event:key})
   else if(entry?.event==='wins'&&key!=='wins'&&entry.goal===replacementGoal+goal){
     replacementGoal+=goal
     canonical.push({key,title:'Win additional campaign stages',goal:replacementGoal,event:'wins'})
   }else return defaults
 }
 return canonical
}
function current(q,group,now,state){
 const key=period(now,group==='weekly'),old=q[group]
 return old?.key===key?{key,counts:clean(old.counts),claimed:Array.isArray(old.claimed)?[...new Set(old.claimed.filter(id=>/^reward-[1-5]$/.test(id)))]:[],objectives:validatedObjectives(old.objectives,state,group)}:{key,counts:{},claimed:[],objectives:objectives(state,group)}
}
export function questRows(state,group,now){
 const q=normalizeQuests(state.quests,state)
 const p=current(q,group,now,state)
 if(group!=='achievements')return p.objectives.map(o=>({id:group+':'+o.key,key:o.key,title:o.title,goal:o.goal,progress:p.counts[o.event]??0,claimed:false,tier:0,amount:100,resource:'starseal'}))
 const rows=definitions.map(([key,title,d,w])=>{
 const achievement=group==='achievements'
 if(achievement){key=({training:'heroLevels',idle:'idleMinutes',equipment:'equipmentLevels'}[key]??key);title=({heroLevels:'Level up heroes',idleMinutes:'Collect idle time (minutes)',equipmentLevels:'Level up equipment'}[key]??title)}
 const tier=q.tiers[key]??0
 const goal=achievement?achievementGoal(key,tier):group==='daily'?d:w
 return {id:group+':'+key,key,title,goal,progress:achievement?q.lifetime[key]??0:p.counts[key]??0,claimed:!achievement&&p.claimed.includes(key),tier,amount:100,resource:'starseal'}
 }).filter(row=>row.goal>0)
 return rows
}
export function recordQuestProgress(before,after,action,now){
 if(before===after)return after
 const type=action.type
 const q=normalizeQuests(before.quests,before)
 const events={}
 const add=(k,n=1)=>{if(n>0)events[k]=n}
 if(type==='gacha/record-pulls')add('summons',after.gacha.totalSummons-before.gacha.totalSummons)
 if(type==='campaign/clear-stage')add('wins')
 if(type==='hero/use-experience')add('training')
 if(type==='campaign/collect-idle')add('idle')
 if(['equipment/craft','equipment/level-up','equipment/enhance','equipment/rarity'].includes(type))add('equipment')
 if(type==='expedition/claim-preview')add('expeditions')
 if(['hero/purchase-breakthrough','hero/preview-breakthrough'].includes(type))add('breakthroughs')
 if(['hero/purchase-upgrade','hero/preview-upgrade'].includes(type))add('upgrades')
 if(['sanctuary/upgrade-building','sanctuary/upgrade-forge'].includes(type))add('buildings')
 if(type==='boss/clear')add('bosses')
 if(!Object.keys(events).length&&type!=='campaign/clear-stage')return after
 for(const [k,n] of Object.entries(events))q.lifetime[k]=(q.lifetime[k]??0)+n
 const sumLevels=s=>Object.values(s.heroes.levels).reduce((a,b)=>a+b,0)
 const extra={heroLevels:Math.max(0,sumLevels(after)-sumLevels(before)-(after.heroes.ownedHeroIds.length-before.heroes.ownedHeroIds.length)),idleMinutes:type==='campaign/collect-idle'?Math.min(720,Math.floor((after.campaign.idle.lastCollectedAt-before.campaign.idle.lastCollectedAt)/60000)):0,equipmentLevels:type==='equipment/level-up'?after.equipment.instances.reduce((n,i)=>n+Math.max(0,i.itemLevel-(before.equipment.instances.find(j=>j.id===i.id)?.itemLevel??i.itemLevel)),0):0}
 for(const [k,n] of Object.entries(extra))q.lifetime[k]=(q.lifetime[k]??0)+n
 for(const group of ['daily','weekly']){
 const p=current(q,group,now,before)
 for(const [k,n] of Object.entries(events))p.counts[k]=(p.counts[k]??0)+n
 q[group]=p
 }
 return {...after,quests:q}
}
export function completionRewards(state,group,now){
 if(!['daily','weekly'].includes(group))return []
 const rows=questRows(state,group,now), done=rows.filter(r=>r.progress>=r.goal).length
 const p=current(normalizeQuests(state.quests,state),group,now,state)
 const weekly=group==='weekly'
 return [['aether',weekly?2500:500],['experienceWisp',weekly?25:5],['experienceTome',weekly?5:1],['summonToken',weekly?3:1],['starseal',weekly?500:100]].map(([resource,amount],i)=>({id:group+':reward-'+(i+1),resource,amount,percent:(i+1)*20,ready:done*5>=rows.length*(i+1),claimed:p.claimed.includes('reward-'+(i+1))}))
}
export function claimQuest(state,id,now){
 if(typeof id!=='string')return state
 const group=id.split(':')[0],q=normalizeQuests(state.quests,state)
 if(group==='achievements'){
 const row=questRows(state,group,now).find(r=>r.id===id)
 if(!row||row.progress<row.goal)return state
 q.tiers[row.key]=row.tier+1
 return {...state,quests:q,resources:{...state.resources,starseal:(state.resources.starseal??0)+100}}
 }
 const reward=completionRewards(state,group,now).find(r=>r.id===id)
 if(!reward||!reward.ready||reward.claimed)return state
 const p=current(q,group,now,state);p.claimed.push(id.split(':')[1]);q[group]=p
 return {...state,quests:q,resources:{...state.resources,[reward.resource]:(state.resources[reward.resource]??0)+reward.amount}}
}
