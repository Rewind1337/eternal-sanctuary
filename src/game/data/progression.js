import { applyEquipment, getLoadout } from './equipment.js'
export const progression = Object.freeze({ initialXp:100, xpGrowth:1.05, attributeGrowth:0.02, healthGrowth:0.03, defenceGrowth:0.02, speedGrowth:0, repeatRewardMultiplier:0.25, unstaffedProductivity:0.5, levelCap:180 })
export const xpRequired = level => Math.round(progression.initialXp * progression.xpGrowth ** (level-1))
export function applyExperience(level, experience, amount, breakthroughs=0) {
  const cap = Math.min(progression.levelCap, (breakthroughs+1)*10)
  let xp = experience + amount
  while (level < cap && xp >= xpRequired(level)) { xp -= xpRequired(level); level++ }
  return { level, experience: level >= cap ? 0 : xp }
}
export const rankBudgets=Object.freeze({C:90,B:105,A:120,S:140})
export function deriveHeroStats(hero, level=1, preview={}, rank=hero.rank) {
  const ratio=(rankBudgets[rank]??rankBudgets[hero.rank])/rankBudgets[hero.rank]
  const nodes=preview.enhancements ?? []
  const count=Math.min(Math.floor(level/10),preview.breakthroughs ?? 0)
  const primary=hero.primary.toLowerCase()
  const result={...hero,level,rank,originalRank:hero.rank,skillUpgradeNodes:{basic:preview.basicSkillUpgrades??[],ultimate:preview.ultimateSkillUpgrades??[]}}
  for(const [key,rate] of Object.entries({power:0.02,magic:0.02,focus:0.02,health:0.03,defence:0.02})) {
    let value=hero[key]*ratio, gain=value*rate
    for(let l=1;l<=level;l++) {
      if(l>1)value+=gain
      if(l%10===0 && l/10<=count){value*=1.1;gain*=1.1}
    }
    result[key]=value
  }
  result[primary]*=1.1**(Number(nodes.includes(0))+Number(nodes.includes(4)))
  result.health*=nodes.includes(2)?1.1:1
  result.defence*=nodes.includes(6)?1.1:1
  return {...result,effectAccuracy:(hero.effectAccuracy??0)+(nodes.includes(1)?10:0),effectResistance:(hero.effectResistance??0)+(nodes.includes(5)?10:0),statusDurationBonus:nodes.includes(3)?1:0,gaugeMultiplier:nodes.includes(7)?1.2:1}
}

export const upgradeLevels = Object.freeze(Array.from({length:8},(_,index)=>(index+1)*20))

export function deriveOwnedHeroStats(hero,state) {
  return applyEquipment(deriveHeroStats(hero,state.heroes.levels[hero.id]??1,state.heroes.upgradePreviews?.[hero.id],state.heroes.ranks?.[hero.id]),getLoadout(state,hero.id))
}
