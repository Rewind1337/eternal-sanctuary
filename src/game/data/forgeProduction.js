import { buildingAccess, preferredWorkplaceRole } from './buildingWorkspaces.js'
import { demoHeroes } from '../../playground/data/demoHeroes.js'
import { economy, rewardBonus } from './prototypeEconomy.js'
export function forgeDustRate(state) {
  if (!buildingAccess(state,'forge').unlocked) return 0
  const forge=state.sanctuary?.buildings?.find(b=>b.buildingId==='forge')
  const workspaces=forge?.workspaces??[]
  return workspaces.reduce((sum,w)=>sum+(w.assignedHeroId?(preferredWorkplaceRole(demoHeroes.find(h=>h.id===w.assignedHeroId),'Forge / Armory')?economy.preferredProductivity:1):economy.unstaffedProductivity),0)*economy.forgePerHour/60*(1+economy.buildingGrowth*((forge?.level??1)-1))*rewardBonus(state.account.level)
}
export function accruedForgeDust(state,now) {
  const prior=state.forgeProduction??{lastUpdatedAt:now,pending:0}
  const elapsed=Math.max(0,Math.min(720,(now-prior.lastUpdatedAt)/60000)),rate=forgeDustRate(state)
  return {lastUpdatedAt:Math.max(now,prior.lastUpdatedAt),pending:Math.min(Math.max(prior.pending,720*rate),prior.pending+elapsed*rate)}
}
export function collectForgeDust(state,now) {
  if(!buildingAccess(state,'forge').unlocked||!Number.isFinite(now)||now<0)return state
  const next=accruedForgeDust(state,now),amount=Math.floor(next.pending)
  if(amount<=0)return state
  return {...state,forgeProduction:{...next,pending:next.pending-amount},resources:{...state.resources,temperingDust:(state.resources.temperingDust??0)+amount}}
}
