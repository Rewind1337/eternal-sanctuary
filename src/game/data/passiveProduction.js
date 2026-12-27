import { buildingAccess, preferredWorkplaceRole } from './buildingWorkspaces.js'
import { demoHeroes } from '../../playground/data/demoHeroes.js'
import { economy, rewardBonus } from './prototypeEconomy.js'

export const passiveOutputs = Object.freeze({
  'forge-fibre': {resource:'enchantedFibre', perHour:6, name:'Forge / Armory'},
  'forge': {resource:'equipmentAlloy', perHour:6, name:'Forge / Armory'},
  'summoning-hall': {resource:'summonToken', perHour:1/24, name:'Summoning Hall'},
  'hero-hall': {resource:'aether', perHour:120, name:'Hero Hall'},
  'spirit-sanctuary': {resource:'companionFeed', perHour:economy.companionFeedPerHour, name:'Spirit Sanctuary'},
})
export function workforceMultiplier(state,id,name) {
  if(!buildingAccess(state,id).unlocked)return 0
  const building=state.sanctuary.buildings.find(b=>b.buildingId===id)
  return (building?.workspaces??[]).reduce((sum,w)=>sum+(!w.assignedHeroId?economy.unstaffedProductivity:preferredWorkplaceRole(demoHeroes.find(h=>h.id===w.assignedHeroId),name)?economy.preferredProductivity:1),0)*(1+economy.buildingGrowth*((building?.level??1)-1))*rewardBonus(state.account.level)
}
export function passiveRate(state,id) {
  const output=passiveOutputs[id]
  return output?output.perHour*workforceMultiplier(state,id==='forge-fibre'?'forge':id,output.name):0
}
export function normalizePassiveProduction(raw,now) {
  return Object.fromEntries(Object.keys(passiveOutputs).map(id=>{
    const p=raw?.[id]
    return [id,{lastUpdatedAt:Number.isSafeInteger(p?.lastUpdatedAt)&&p.lastUpdatedAt>=0?p.lastUpdatedAt:now,remainder:Number.isFinite(p?.remainder)&&p.remainder>=0&&p.remainder<1?p.remainder:0,pending:Number.isFinite(p?.pending)&&p.pending>=0?Math.min(p.pending,1e9):0}]
  }))
}
export function accruedPassive(state,id,now,multiplier=1) {
  const prior=state.passiveProduction?.[id]??{lastUpdatedAt:now,pending:0}
  const rate=passiveRate(state,id)*multiplier, elapsed=Math.max(0,Math.min(12,(now-prior.lastUpdatedAt)/3600000))
  return {remainder:prior.remainder??0,lastUpdatedAt:Math.max(now,prior.lastUpdatedAt),pending:Math.min(Math.max(prior.pending,12*rate+(prior.remainder??0)),prior.pending+elapsed*rate)}
}
export function collectPassive(state,id,now,multiplier=1) {
  if(!Object.hasOwn(passiveOutputs,id)||!buildingAccess(state,id==='forge-fibre'?'forge':id).unlocked||!Number.isFinite(now))return state
  const next=accruedPassive(state,id,now,multiplier),amount=Math.floor(next.pending),key=passiveOutputs[id].resource
  if(amount<=0&&next.pending===(state.passiveProduction?.[id]?.remainder??0))return state
  if(amount<=0)return {...state,passiveProduction:{...state.passiveProduction,[id]:{...next,remainder:next.pending}}}
  if(!Number.isSafeInteger((state.resources[key]??0)+amount))return state
  return {...state,passiveProduction:{...state.passiveProduction,[id]:{...next,pending:next.pending-amount,remainder:next.pending-amount}},resources:{...state.resources,[key]:(state.resources[key]??0)+amount}}
}
export function settlePassiveChanges(before,after,now) {
  let production=after.passiveProduction
  for(const id of Object.keys(passiveOutputs)){
    if(passiveRate(before,id)!==passiveRate(after,id))production={...production,[id]:accruedPassive(before,id,now)}
  }
  return production===after.passiveProduction?after:{...after,passiveProduction:production}
}
