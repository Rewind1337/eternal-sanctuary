import { demoHarbourActivities } from '../../playground/data/demoHarbourActivities.js'
import { addItem, seededRandom } from './equipment.js'
import { equipmentRoster } from './equipmentRoster.js'
import { resources } from '../../data/resources.js'
import { workforceMultiplier } from './passiveProduction.js'
export const expeditionDefinition=id=>demoHarbourActivities.expeditions.find(d=>d.id===id)
export const expeditionBonusChance=(state,definition,count)=>Math.min(.75,.1+.1*Math.max(0,count-definition.minHeroes)+.05*workforceMultiplier(state,'harbour','Harbour'))
export function expeditionPackage(state,definition,count,rng=Math.random){
 const guaranteed=definition.rewards.filter((r,i)=>i===0||rng()<.35)
 const chance=expeditionBonusChance(state,definition,count)
 return {guaranteed,bonus:rng()<chance?guaranteed.map(r=>({...r,quantity:Math.floor(r.quantity/2)})).filter(r=>r.quantity>0):[],configured:true}
}
export function normalizeExpeditionPackage(definition,saved){
 const pool=definition.rewards
 const valid=Array.isArray(saved?.guaranteed)&&saved.guaranteed.length>0&&new Set(saved.guaranteed.map(r=>r.id)).size===saved.guaranteed.length&&saved.guaranteed.every(r=>pool.some(p=>p.id===r.id&&p.quantity===r.quantity))&&saved.guaranteed.some(r=>r.id===pool[0].id)
 const guaranteed=valid?saved.guaranteed:pool.slice(0,1)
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

export function expeditionGearPreview(definition,id){
 const rng=seededRandom([...id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),0)),pool=equipmentRoster.filter(d=>d.family==='starter'),d=pool[Math.floor(rng()*pool.length)]
 return {definitionId:d.id,name:d.name,spriteId:d.spriteId,rarity:['A','S'].includes(definition.rank)?'Uncommon':'Common'}
}
export function grantExpeditionGear(state,definition,id){
 const gear=expeditionGearPreview(definition,id)
 const rng=seededRandom([...id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),0));rng()
 return addItem(state,gear.definitionId,1,gear.rarity,rng)
}
