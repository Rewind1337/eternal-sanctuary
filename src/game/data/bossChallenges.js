import { availableBossAspects, aspectMaterialId, grantAccountXp, accountActivityXp, rewardBonus } from './prototypeEconomy.js'
import { grantEquipmentRewards } from './equipment.js'
import { getResource } from '../../data/resources.js'
import { enemyRoster } from './enemyRoster.js'

export const bossAspects=['Verdant','Tidal','Machine','Hollow','Radiant']
export const bossDifficultyCap=10
// Working balance value; first clears are always independent of farming allowance.
export const dailyBossFarmLimit=5
const utcDay=now=>new Date(now).toISOString().slice(0,10)
export const emptyBossProgress=()=>({highestCleared:{},dailyDate:null,dailyFarms:0})
export function normalizeBossProgress(raw) {
  const highestCleared=Object.fromEntries(bossAspects.filter(a=>Number.isSafeInteger(raw?.highestCleared?.[a])&&raw.highestCleared[a]>0).map(a=>[a,Math.min(bossDifficultyCap,raw.highestCleared[a])]))
  const dailyDate=typeof raw?.dailyDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(raw.dailyDate)?raw.dailyDate:null
  return {highestCleared,dailyDate,dailyFarms:dailyDate&&Number.isSafeInteger(raw?.dailyFarms)?Math.max(0,Math.min(dailyBossFarmLimit,raw.dailyFarms)):0}
}
export const bossMaterialTier=difficulty=>Math.ceil(difficulty/2)
export function bossChallengeStatus(state,aspect,difficulty,now) {
  const progress=normalizeBossProgress(state.bossChallenges)
  const highest=progress.highestCleared[aspect]??0
  const farmed=progress.dailyDate===utcDay(now)?progress.dailyFarms:0
  const available=bossAspects.includes(aspect)&&availableBossAspects(now).includes(aspect)&&Number.isInteger(difficulty)&&difficulty>=1&&difficulty<=Math.min(bossDifficultyCap,highest+1)
  const firstClear=available&&difficulty>highest
  return {available,firstClear,remaining:dailyBossFarmLimit-farmed,canClaim:available&&(firstClear||farmed<dailyBossFarmLimit),highest}
}
export function makeBossStage(aspect,difficulty) {
  const boss=enemyRoster.find(e=>e.classification==='Boss'&&e.aspect===aspect)
  if(!boss||!Number.isInteger(difficulty)||difficulty<1||difficulty>bossDifficultyCap)throw Error('Unknown Boss challenge')
  return {bossChallenge:true,bossId:boss.id,stage:difficulty,waves:1,enemiesPerWave:1,chapter:{number:0,aspect,name:boss.name},encounterLevel:1+(difficulty-1)*10}
}
export function grantBossVictory(state,{aspect,difficulty,now,seed=1}) {
  if(!Number.isSafeInteger(now)||now<0||now>8640000000000000)return state
  const status=bossChallengeStatus(state,aspect,difficulty,now)
  if(!status.canClaim)return state
  const progress=normalizeBossProgress(state.bossChallenges),multiplier=status.firstClear?3:1,date=utcDay(now)
  const material=getResource(aspectMaterialId(aspect,bossMaterialTier(difficulty)))
  const factor=rewardBonus(state.account.level)
  let updated={...state,bossChallenges:{highestCleared:{...progress.highestCleared,[aspect]:Math.max(status.highest,difficulty)},dailyDate:date,dailyFarms:dailyBossFarmLimit-status.remaining+Number(!status.firstClear)},
    account:status.firstClear?grantAccountXp(state.account,accountActivityXp.bossFirstClear):state.account,
    resources:{...state.resources,aether:state.resources.aether+Math.round(1000*difficulty*multiplier*factor),[material.resourceKey]:(state.resources[material.resourceKey]??0)+5*multiplier}}
  // Three independent ordinary reward rolls for a first clear. No rarity skipping.
  for(let roll=0;roll<multiplier;roll++)updated=grantEquipmentRewards(updated,makeBossStage(aspect,difficulty).encounterLevel,(Number(seed)+Math.imul(roll,0x9e3779b9))>>>0,'boss',difficulty)
  return updated
}
