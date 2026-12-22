// Approved prototype values. Unspecified quantities deliberately remain unconfigured.
export const economy = Object.freeze({
  duplicateFragments: Object.freeze({C:10,B:25,A:50,S:100}),
  shrineExchange:1, shrinePurchase:2, premiumSummonCost:100,
  repeatRewardMultiplier:0.25, idleAetherPerMinute:12, idleCapMinutes:720, idleMinimumMinutes:15,
  forgePerHour:30, companionFeedPerHour:15, buildingGrowth:0.20,
  buildingCap:10, workforceLevels:Object.freeze([1,4,7,10]), unstaffedProductivity:0.5, preferredProductivity:1.5,
  energyRegenMinutes:30, energyCap:5, expeditionBonusBase:0.1, expeditionBonusExtra:0.1,
  accountStageXp:10, accountBuildingXp:50, accountRewardGrowth:0.01,
})
export function breakthroughCost(level) {
  if (!Number.isInteger(level)||level<10||level>180||level%10) return null
  const i=level/10-1
  return {aether:Math.round(1000*2**i),tier:Math.floor(i/4)+1,quantity:5*(i%4+1)}
}
export function upgradeCost(index) {
  if (!Number.isInteger(index)||index<0||index>=8) return null
  return {level:20*(index+1),aether:5000*2**index,manualVolume:Math.floor(index/2)+1,manualQuantity:2*(1+index%2)}
}
export const promotionCosts=Object.freeze({C:{rank:'B',fragments:50,aether:10000,materials:10},B:{rank:'A',fragments:100,aether:50000,materials:20},A:{rank:'S',fragments:200,aether:100000,materials:40}})
export const accountXpRequired=level=>100+50*(level-1)
export function grantAccountXp(account,amount) {
  let {level,experience}=account
  experience+=amount
  while(experience>=accountXpRequired(level)){experience-=accountXpRequired(level);level++}
  return {...account,level,experience}
}
export function campaignBaseReward(chapter,stage) {
  const multiplier=1.25**(chapter-1)*1.1**(stage-1)
  return {aether:Math.round(500*multiplier),heroXp:Math.round(100*multiplier),aspectMaterials:1+(stage%5===0?5:0),wisps:stage%5===0?2:0,scrolls:1}
}
export const buildingUpgradeCost=level=>level>=1&&level<10&&Number.isInteger(level)?Math.round(2500*1.5**(level-1)):null
export const expeditionRankCost=Object.freeze({C:1,B:2,A:3,S:4})
export const expeditionBonusChance=extra=>Math.min(1,0.1+0.1*Math.max(0,extra))
export function availableBossAspects(now) {
  const aspects=['Verdant','Tidal','Machine','Hollow','Radiant']
  const day=new Date(now).getUTCDay()
  return day===0||day===6?aspects:[aspects[day-1]]
}

export const enhancementMaterialCost=index=>({tier:Math.floor(index/2)+1,quantity:5*(index%2+1)})
export const aspectMaterialId=(aspect,tier)=>{const a=aspect.toLowerCase();return ['faint-'+a+'-shard','greater-'+a+'-shard',a+'-orb','greater-'+a+'-orb',a+'-heart'][tier-1]}
export const rewardBonus=level=>1+0.01*Math.max(0,level-1)
export const passiveHeroXpPerMinute=chapter=>10*2**(chapter-1)
export const accountActivityXp=Object.freeze({bossFirstClear:25,dailyQuest:5,weeklyQuest:15})
export function heroUpgradeRequirements(hero,track,index) {
  const cost=upgradeCost(index)
  if(!cost)return null
  const material=enhancementMaterialCost(index)
  return [{id:'aether',amount:cost.aether},track==='enhancements'?{id:aspectMaterialId(hero.aspect,material.tier),amount:material.quantity}:{id:(track==='basicSkillUpgrades'?hero.basicSkill.scaling:hero.ultimateSkill.scaling).toLowerCase()+'-skill-manual-vol-'+cost.manualVolume,amount:cost.manualQuantity}]
}
export function heroBreakthroughRequirements(hero,level) {
  const cost=breakthroughCost(level)
  return cost?[{id:'aether',amount:cost.aether},{id:aspectMaterialId(hero.aspect,cost.tier),amount:cost.quantity}]:null
}

export const buildingUpgradeRequirements=level=>buildingUpgradeCost(level)===null?null:{aether:buildingUpgradeCost(level),buildingSupplies:10*2**(level-1),accountLevel:5*level}
