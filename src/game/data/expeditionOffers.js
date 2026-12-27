import { demoHarbourActivities } from '../../playground/data/demoHarbourActivities.js'
export const expeditionRerollCost=50
export const expeditionOfferCount=state=>2+(state.sanctuary.buildings.find(b=>b.buildingId==='harbour')?.level??1)
export function rollExpeditionOffer(rng=Math.random){
 const n=rng(),rank=n<.60?'C':n<.90?'B':n<.99?'A':'S'
 const pool=demoHarbourActivities.expeditions.filter(d=>d.rank===rank)
 return pool[Math.floor(rng()*pool.length)].id
}
export function normalizeExpeditionOffers(state,rng=Math.random){
 const count=Math.max(0,expeditionOfferCount(state)-(state.expeditions?.length??0))
 const valid=(Array.isArray(state.expeditionOffers)?state.expeditionOffers:[]).filter(id=>demoHarbourActivities.expeditions.some(d=>d.id===id)).slice(0,count)
 while(valid.length<count)valid.push(rollExpeditionOffer(rng))
 return valid
}
export function rerollExpeditionOffers(state,rng=Math.random){
 if(state.resources.starseal<expeditionRerollCost || expeditionOfferCount(state)<=(state.expeditions?.length??0))return state
 return {...state,resources:{...state.resources,starseal:state.resources.starseal-expeditionRerollCost},expeditionOffers:normalizeExpeditionOffers({...state,expeditionOffers:[]},rng)}
}
