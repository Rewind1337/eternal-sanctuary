// No live offers until prices and stock limits are approved.
export const townShopOffers=Object.freeze([])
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
