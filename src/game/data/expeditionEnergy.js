import { economy } from './prototypeEconomy.js'
import { workforceMultiplier } from './passiveProduction.js'
export function energyInterval(state){
  return economy.energyRegenMinutes*60000/(1+0.2*workforceMultiplier(state,'lighthouse','Lighthouse'))
}
export function regenerateEnergy(state,now){
  if(!Number.isFinite(now))return state
  const cap=state.resources.expeditionEnergyCap, energy=state.resources.expeditionEnergy
  const last=state.energyUpdatedAt??now
  if(now<last)return state
  if(energy>=cap)return now===last?state:{...state,energyUpdatedAt:now}
  const interval=energyInterval(state), gained=Math.floor((now-last)/interval)
  if(!gained)return state.energyUpdatedAt==null?{...state,energyUpdatedAt:now}:state
  const next=Math.min(cap,energy+gained)
  return {...state,energyUpdatedAt:next===cap?now:last+gained*interval,resources:{...state.resources,expeditionEnergy:next}}
}
