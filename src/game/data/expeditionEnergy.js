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

// Settle completed units using the old rate, then carry only fractional
// recharge progress into the new interval. Never bank time at a full store.
export function settleEnergyRateChange(before,after,now){
  const oldInterval=energyInterval(before),newInterval=energyInterval(after)
  if(oldInterval===newInterval||now<(before.energyUpdatedAt??now))return after
  const settled=regenerateEnergy(before,now)
  const gained=settled.resources.expeditionEnergy-before.resources.expeditionEnergy
  const cap=after.resources.expeditionEnergyCap
  const energy=Math.min(cap,after.resources.expeditionEnergy+gained)
  const wasFull=settled.resources.expeditionEnergy>=settled.resources.expeditionEnergyCap
  const progress=wasFull?0:Math.min(1,Math.max(0,(now-(settled.energyUpdatedAt??now))/oldInterval))
  return {...after,resources:{...after.resources,expeditionEnergy:energy},energyUpdatedAt:energy>=cap?now:now-progress*newInterval}
}

export function formatEnergyDuration(ms){
  const seconds=Math.max(0,Math.ceil(ms/1000))
  const hours=Math.floor(seconds/3600),minutes=Math.floor(seconds%3600/60)
  return (hours?hours+'h ':'')+minutes+'m '+String(seconds%60).padStart(2,'0')+'s'
}

export function energySnapshot(state,now){
  const current=regenerateEnergy(state,now)
  const energy=current.resources.expeditionEnergy,cap=current.resources.expeditionEnergyCap
  const interval=energyInterval(current),full=energy>=cap
  const elapsed=full?0:Math.min(interval,Math.max(0,now-(current.energyUpdatedAt??now)))
  const next=full?0:interval-elapsed
  return {energy,cap,interval,full,elapsed,next,untilFull:full?0:next+Math.max(0,cap-energy-1)*interval,rateMultiplier:economy.energyRegenMinutes*60000/interval}
}
