import {grantAccountXp,accountActivityXp} from './prototypeEconomy.js'

const definitions = [
 ['wins','Win campaign stages',3,20],['summons','Summon heroes',1,10],
 ['training','Use hero experience items',1,10],['idle','Collect campaign idle rewards',1,5],
 ['equipment','Upgrade or craft equipment',1,5],['expeditions','Complete expeditions',0,5],
 ['breakthroughs','Complete hero breakthroughs',0,2],['upgrades','Upgrade hero skills or enhancements',0,3],
 ['buildings','Upgrade sanctuary buildings',0,1],['bosses','Win boss challenges',0,3],
]
const standard=[1,5,10,20,30,40,50,75,100]
const milestones={summons:[1,10,20,30,40,50,75,100],wins:[2,5,10,20,30,40,50,75,100,125,150,175,200]}
const increment=key=>key==='wins'?25:100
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
function current(q,group,now){
 const key=period(now,group==='weekly'),old=q[group]
 return old?.key===key?{key,counts:clean(old.counts),claimed:Array.isArray(old.claimed)?old.claimed:[]}:{key,counts:{},claimed:[]}
}
export function questRows(state,group,now){
 const q=normalizeQuests(state.quests,state)
 const p=current(q,group,now)
 const rows=definitions.map(([key,title,d,w])=>{
 const achievement=group==='achievements',tier=q.tiers[key]??0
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
 if(!Object.keys(events).length)return after
 for(const [k,n] of Object.entries(events))q.lifetime[k]=(q.lifetime[k]??0)+n
 for(const group of ['daily','weekly']){
 const p=current(q,group,now)
 for(const [k,n] of Object.entries(events))p.counts[k]=(p.counts[k]??0)+n
 q[group]=p
 }
 return {...after,quests:q}
}
export function claimQuest(state,id,now){
 if(typeof id!=='string')return state
 const group=id.split(':')[0]
 if(!['daily','weekly','achievements'].includes(group))return state
 const row=questRows(state,group,now).find(r=>r.id===id)
 if(!row||row.claimed||row.progress<row.goal)return state
 const q=normalizeQuests(state.quests,state)
 if(group==='achievements')q.tiers[row.key]=row.tier+1
 else {const p=current(q,group,now);p.claimed.push(row.key);q[group]=p}
 return {...state,quests:q,resources:{...state.resources,starseal:(state.resources.starseal??0)+row.amount},account:group==='achievements'?state.account:grantAccountXp(state.account,group==='daily'?accountActivityXp.dailyQuest:accountActivityXp.weeklyQuest)}
}
