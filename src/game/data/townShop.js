import { buildingAccess } from './buildingWorkspaces.js'
import { demoHeroes } from '../../playground/data/demoHeroes.js'
import { getResource, resources } from '../../data/resources.js'
const offer=(id,period,resource,quantity,currency,price,limit,minBuildingLevel=1,rank)=>Object.freeze({id,period,resource,quantity,currency,price,limit,minBuildingLevel,rank})
export const townShopOffers=Object.freeze([
 offer('wisps','daily','experienceWisp',5,'aether',500,5),
 offer('alloy','daily','equipmentAlloy',5,'aether',400,3),
 offer('fibre','daily','enchantedFibre',5,'aether',400,3),
 offer('dust','daily','temperingDust',10,'aether',600,3),
 offer('feed','daily','companionFeed',10,'aether',500,3,3),
 offer('supplies','weekly','buildingSupplies',10,'aether',2500,3),
 offer('tomes','weekly','experienceTome',2,'aether',3000,3,2),
 offer('scroll','weekly','summonToken',1,'starseal',100,5),
 Object.freeze({...offer('breakthrough','weekly',null,5,'starseal',100,3,2),selection:'aspects'}),
 Object.freeze({...offer('manuals','weekly',null,3,'starseal',75,3,3),selection:'manuals'}),
 offer('shards-c','monthly',null,10,'starseal',100,5,1,'C'),
 offer('shards-b','monthly',null,10,'starseal',150,5,2,'B'),
 offer('shards-a','monthly',null,10,'starseal',250,5,3,'A'),
 offer('shards-s','monthly',null,10,'starseal',400,5,4,'S'),
])
export function shopPeriodKey(period,now){
 if(!Number.isFinite(now))return null
 const date=new Date(now)
 if(!Number.isFinite(date.getTime()))return null
 if(period==='daily')return date.toISOString().slice(0,10)
 if(period==='monthly')return date.toISOString().slice(0,7)
 if(period==='weekly'){
  date.setUTCDate(date.getUTCDate()-((date.getUTCDay()+6)%7))
  return date.toISOString().slice(0,10)
 }
 return null
}
// Approved UTC reset periods.
export function shopOfferAvailability(offer,resources,purchases,now,buildingLevel=1){
 const period=shopPeriodKey(offer?.period,now)
 if(!period||!['aether','starseal'].includes(offer.currency)||!Number.isSafeInteger(offer.price)||offer.price<=0||!Number.isSafeInteger(offer.limit)||offer.limit<=0)return null
 const used=purchases?.[offer.id]?.period===period?purchases[offer.id].quantity:0
 if(!Number.isSafeInteger(used)||used<0)return null
 const remaining=buildingLevel>=(offer.minBuildingLevel??1)?Math.max(0,offer.limit-used):0
 return {period,remaining,affordable:remaining>0&&(resources[offer.currency]??0)>=offer.price}
}

export const tradingPostDesign=Object.freeze({buildingId:'trading-post',unlockChapter:1,unlockStage:5,catalogue:'fixed',resetTimezone:'UTC',shardTarget:'owned-hero',upgradeEffect:'unlock-offers'})
export const eligibleShardTargets=state=>[...new Set(state.heroes?.ownedHeroIds??[])]

export function normalizeShopPurchases(raw){
 return Object.fromEntries(townShopOffers.flatMap(o=>{
  const p=raw?.[o.id]
  return typeof p?.period==='string'&&/^\d{4}-\d{2}(-\d{2})?$/.test(p.period)&&Number.isSafeInteger(p.quantity)&&p.quantity>=0?[[o.id,{period:p.period,quantity:p.quantity}]]:[]
 }))
}
export const shopResourceChoices=o=>o.selection?resources.filter(r=>r.category===o.selection&&r.tier===1):[]
export function purchaseShopOffer(state,payload,now){
 if(!buildingAccess(state,'trading-post').unlocked)return state
 const o=townShopOffers.find(o=>o.id===payload?.offerId)
 if(!o)return state
 const level=state.sanctuary.buildings.find(b=>b.buildingId==='trading-post')?.level??1
 const a=shopOfferAvailability(o,state.resources,state.shopPurchases,now,level)
 if(!a?.affordable||state.shopPurchases?.[o.id]?.period>a.period)return state
 const heroId=payload.heroId
 if(o.rank&&(!eligibleShardTargets(state).includes(heroId)||demoHeroes.find(h=>h.id===heroId)?.rank!==o.rank))return state
 const resource=o.selection?shopResourceChoices(o).find(r=>r.id===payload.resourceId)?.resourceKey:o.resource
 if(!o.rank&&!getResource(resource))return state
 const held=o.rank?(state.heroes.fragments?.[heroId]??0):(state.resources[resource]??0)
 if(!Number.isSafeInteger(held+o.quantity))return state
 const resources={...state.resources,[o.currency]:state.resources[o.currency]-o.price}
 if(!o.rank)resources[resource]=held+o.quantity
 return {...state,resources,heroes:o.rank?{...state.heroes,fragments:{...state.heroes.fragments,[heroId]:held+o.quantity}}:state.heroes,shopPurchases:{...state.shopPurchases,[o.id]:{period:a.period,quantity:o.limit-a.remaining+1}}}
}

export function shopResetAt(period,now){
 if(!shopPeriodKey(period,now))return null
 const date=new Date(now)
 date.setUTCHours(0,0,0,0)
 if(period==='monthly'){date.setUTCDate(1);date.setUTCMonth(date.getUTCMonth()+1)}
 else date.setUTCDate(date.getUTCDate()+(period==='weekly'?7-((date.getUTCDay()+6)%7):1))
 return date.getTime()
}
export function shopResetCountdown(period,now){
 const reset=shopResetAt(period,now)
 if(reset===null)return ''
 const seconds=Math.max(0,Math.ceil((reset-now)/1000))
 const days=Math.floor(seconds/86400)
 const clock=[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
 return (days?days+'d ':'')+clock
}
