import { demoHeroes } from '../../playground/data/demoHeroes.js'

import { economy } from './prototypeEconomy.js'

export const duplicateShardAmountsByStartingRank = economy.duplicateFragments

export function duplicateShardAmount(heroId, amounts = duplicateShardAmountsByStartingRank) {
  const hero = demoHeroes.find(entry => entry.id === heroId)
  const amount = hero ? amounts[hero.rank] : null
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null
}

// One roll per expedition, awarding the entire configured bonus package on
// success. No roll occurs until a chance and bonus items have been authored.
export function resolveExpeditionRewardPreview(expedition, rng = Math.random) {
  const guaranteed = expedition.rewards ?? []
  const bonus = expedition.bonus
  if (!bonus || !Number.isFinite(bonus.chance) || bonus.chance < 0 || bonus.chance > 1 || !Array.isArray(bonus.rewards) || !bonus.rewards.length || !bonus.rewards.every(item => Number.isSafeInteger(item.amount) && item.amount > 0 && typeof item.id === 'string')) {
    return { guaranteed, bonus: [], configured: false }
  }
  return { guaranteed, bonus: rng() < bonus.chance ? bonus.rewards : [], configured: true }
}
