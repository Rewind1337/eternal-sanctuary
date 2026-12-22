import { getResource } from '../../data/resources.js'
import { buildingAccess } from './buildingWorkspaces.js'
import { workforceMultiplier } from './passiveProduction.js'
import { demoHeroes } from '../../playground/data/demoHeroes.js'
export const selectableBuildings=['shrine','grand-archive','alchemical-laboratory']
const names={'shrine':'Shrine','grand-archive':'Grand Archive','alchemical-laboratory':'Alchemical Laboratory'}
const aspects=['Verdant','Tidal','Machine','Hollow','Radiant']
const archive=['power','magic','focus'].flatMap(a=>[2,.5,.125,.03125].map((rate,i)=>({id:a+'SkillManualVol'+(i+1),name:a+' manual Vol. '+(i+1),rate,level:1+i*3})))
const lab=[['aether',90,1],['experienceWisp',10,1],['temperingDust',20,1],['equipmentAlloy',6,1],['enchantedFibre',6,1],['companionFeed',10,2],['experienceTome',.4,3],['temperingDust2',5,5],['temperingDust3',1.25,8],...aspects.flatMap(a=>[['faint'+a+'Shard',5,1],['greater'+a+'Shard',1.25,4],[a.toLowerCase()+'Orb',.3125,7]])].map(([id,rate,level])=>({id,name:id,rate,level}))
export function productionOptions(state,id){
 const level=state.sanctuary.buildings.find(b=>b.buildingId===id)?.level??1
 return (id==='shrine'?demoHeroes.filter(h=>state.heroes.ownedHeroIds.includes(h.id)).map(h=>({id:h.id,name:h.name,rate:({C:2,B:1,A:.5,S:.25})[h.rank],level:1})):id==='grand-archive'?archive:id==='alchemical-laboratory'?lab:[]).filter(o=>o.level<=level&&(id==='shrine'||getResource(o.id)?.resourceKey===o.id))
}
export function normalizeSelectable(raw,now){
 return Object.fromEntries(selectableBuildings.map(id=>{
 const p=raw?.[id]??{}
 return [id,{selected:typeof p.selected==='string'?p.selected:null,lastUpdatedAt:Number.isSafeInteger(p.lastUpdatedAt)&&p.lastUpdatedAt>=0?Math.min(now,p.lastUpdatedAt):now,bank:Object.fromEntries(Object.entries(p.bank??{}).filter(([k,v])=>typeof k==='string'&&Number.isFinite(v)&&v>=0&&v<=1e9)),day:typeof p.day==='string'?p.day:null,generated:Number.isFinite(p.generated)&&p.generated>=0?Math.min(100,p.generated):0,claimed:Number.isSafeInteger(p.claimed)&&p.claimed>=0?Math.min(100,p.claimed):0}]
 }))
}
export function accrueSelectable(state,id,now){
 const p=normalizeSelectable(state.selectableProduction,now)[id], options=productionOptions(state,id), o=options.find(o=>o.id===p.selected)
 const day=new Date(now).toISOString().slice(0,10)
 const bank=Object.fromEntries(Object.entries(p.bank).filter(([k])=>options.some(o=>o.id===k)))
 if(o&&buildingAccess(state,id).unlocked){
 const rate=o.rate*workforceMultiplier(state,id,names[id]),prior=bank[o.id]??0
 let cursor=Math.max(p.lastUpdatedAt,now-43200000)
 let stored=prior
 while(cursor<now){
  const date=new Date(cursor).toISOString().slice(0,10)
  if(p.day!==date){p.day=date;p.claimed=0;p.generated=0}
  const end=Math.min(now,Date.parse(date+'T00:00:00Z')+86400000)
  const gain=Math.max(0,Math.min(Math.max(prior,12*rate+prior%1)-stored,(end-cursor)/3600000*rate,id==='shrine'?100-p.generated:Infinity))
  stored+=gain
  if(id==='shrine')p.generated+=gain
  cursor=end
 }
 bank[o.id]=stored
 }
 if(p.day!==day){p.day=day;p.claimed=0;p.generated=0}
 return {...p,selected:o?.id??null,bank,lastUpdatedAt:now}
}
export function reduceSelectable(state,id,now,selection,collect=false){
 if(!selectableBuildings.includes(id)||!buildingAccess(state,id).unlocked||!Number.isSafeInteger(now))return state
 const options=productionOptions(state,id)
 if(selection!=null&&!options.some(o=>o.id===selection))return state
 if(now<(state.selectableProduction?.[id]?.lastUpdatedAt??0))return state
 const p=accrueSelectable(state,id,now),day=new Date(now).toISOString().slice(0,10)
 if(p.day!==day){p.day=day;p.claimed=0}
 if(selection!=null)p.selected=selection
 let next=state
 if(collect&&p.selected){
 const amount=Math.min(Math.floor(p.bank[p.selected]??0),id==='shrine'?100-p.claimed:Infinity)
 const balance=id==='shrine'?(state.heroes.fragments[p.selected]??0):(state.resources[p.selected]??0)
 if(amount>0&&Number.isSafeInteger(balance+amount)){
 p.bank[p.selected]-=amount
 if(id==='shrine'){p.claimed+=amount;next={...state,heroes:{...state.heroes,fragments:{...state.heroes.fragments,[p.selected]:(state.heroes.fragments[p.selected]??0)+amount}}}}
 else next={...state,resources:{...state.resources,[p.selected]:(state.resources[p.selected]??0)+amount}}
 }
 }
 return {...next,selectableProduction:{...state.selectableProduction,[id]:p}}
}
export function settleSelectable(before,after,now){
 let next=after
 for(const id of selectableBuildings)if(workforceMultiplier(before,id,names[id])!==workforceMultiplier(after,id,names[id]))next={...next,selectableProduction:{...next.selectableProduction,[id]:accrueSelectable(before,id,now)}}
 return next
}
