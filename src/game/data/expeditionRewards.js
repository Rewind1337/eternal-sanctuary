import { demoHarbourActivities } from '../../playground/data/demoHarbourActivities.js'
import { addItem, seededRandom } from './equipment.js'
import { equipmentRoster } from './equipmentRoster.js'
import { resources } from '../../data/resources.js'
import { workforceMultiplier } from './passiveProduction.js'
export const expeditionDefinition=id=>demoHarbourActivities.expeditions.find(d=>d.id===id)
export function expeditionPackage(state,definition,count,rng=Math.random){
 const chance=Math.min(.75,.1+.1*Math.max(0,count-definition.minHeroes)+.05*workforceMultiplier(state,'harbour','Harbour'))
 return {guaranteed:definition.rewards,bonus:rng()<chance?definition.rewards.map(r=>({...r,quantity:Math.floor(r.quantity/2)})).filter(r=>r.quantity>0):[],configured:true}
}
export function normalizeExpeditionPackage(definition,saved){
 const guaranteed=definition.rewards
 const bonus=guaranteed.map(r=>({...r,quantity:Math.floor(r.quantity/2)})).filter(r=>r.quantity>0)
 return {guaranteed,bonus:Array.isArray(saved?.bonus)&&JSON.stringify(saved.bonus)===JSON.stringify(bonus)?bonus:[],configured:true}
}
export function grantExpeditionPackage(state,pkg){
 const balances={...state.resources}
 for(const reward of [...pkg.guaranteed,...pkg.bonus]){
  const key=resources.find(r=>r.id===reward.id)?.resourceKey
  if(!key||!Number.isSafeInteger(reward.quantity)||reward.quantity<0||!Number.isSafeInteger((balances[key]??0)+reward.quantity))return state
  balances[key]=(balances[key]??0)+reward.quantity
 }
 return {...state,resources:balances}
}

export function grantExpeditionGear(state,definition,id){
 const rng=seededRandom([...id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),0)),pool=equipmentRoster.filter(d=>d.family==='starter'),d=pool[Math.floor(rng()*pool.length)]
 return addItem(state,d.id,1,definition.durationSeconds>=7200?'Uncommon':'Common',rng)
}
