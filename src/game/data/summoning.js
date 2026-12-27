// Canonical rules shared by the generator, reducer, simulator and displayed odds.
export const summonRates = Object.freeze({ C: 45, B: 35, A: 19, S: 1 })
export const summonPity = Object.freeze({ A: 10, S: 100, introduction: 25 })
const bounded = (value, max) => Number.isSafeInteger(value) ? Math.max(0, Math.min(max, value)) : 0
// Confirmed: S counts as A-or-better. If both guarantees are due, S wins.
const isAPlus = rank => rank === 'A' || rank === 'S'

// Keep permanentPity as the stored consecutive non-S count for save compatibility.
// Both counters count all pulls and carry over at the banner transition.
export function summonProgress(gacha) {
  const totalSummons = bounded(gacha.totalSummons, Number.MAX_SAFE_INTEGER)
  const aRemaining = summonPity.A - bounded(gacha.aPity, summonPity.A - 1)
  const normalS = summonPity.S - bounded(gacha.permanentPity, summonPity.S - 1)
  const introS = totalSummons < summonPity.introduction && !gacha.introSObtained
  const sRemaining = introS ? Math.min(normalS, summonPity.introduction - totalSummons) : normalS
  const guaranteedRank = totalSummons === 0 ? 'C' : totalSummons === 1 ? 'B' : sRemaining === 1 ? 'S' : aRemaining === 1 ? 'A' : null
  return { aRemaining, sRemaining, introS, guaranteedRank }
}
// Limit each batch to its current banner. The two onboarding summons stay single.
export function summonBatchLimit(gacha) {
  const total = bounded(gacha.totalSummons, Number.MAX_SAFE_INTEGER)
  return total < 2 ? 1 : total < summonPity.introduction ? Math.min(10, summonPity.introduction - total) : 10
}

export function nextSummonRates(gacha) {
  const { guaranteedRank } = summonProgress(gacha)
  return guaranteedRank ? Object.fromEntries(Object.keys(summonRates).map(rank=>[rank,rank===guaranteedRank?100:0])) : summonRates
}
export function rollSummonRank(gacha, roll) {
  const guaranteed = summonProgress(gacha).guaranteedRank
  if (guaranteed) return guaranteed
  let threshold = 0
  for (const [rank, odds] of Object.entries(summonRates)) {
    threshold += odds
    if (roll < threshold / 100) return rank
  }
  return 'S'
}
export function advanceSummonPity(gacha, rank) {
  return {
    ...gacha,
    totalSummons: gacha.totalSummons + 1,
    aPity: isAPlus(rank) ? 0 : Math.min(summonPity.A - 1, (gacha.aPity ?? 0) + 1),
    permanentPity: rank === 'S' ? 0 : Math.min(summonPity.S - 1, (gacha.permanentPity ?? 0) + 1),
    introAPlusObtained: Boolean(gacha.introAPlusObtained || isAPlus(rank)),
    introSObtained: Boolean(gacha.introSObtained || rank === 'S'),
  }
}
// Legacy history can be truncated to 50 entries. Use observed ranks and old
// guaranteed milestones where available; clamp uncertain streaks to the cap.
export function migrateSummonPity(gacha, history, totalSummons) {
  const pulls = history.filter(pull => pull.pullNumber <= totalSummons)
  const lastA = Math.max(0, ...pulls.filter(pull => isAPlus(pull.rank)).map(pull => pull.pullNumber))
  const lastS = Math.max(0, ...pulls.filter(pull => pull.rank === 'S').map(pull => pull.pullNumber))
  const legacy = !Number.isSafeInteger(gacha.aPity)
  const legacyA = totalSummons >= 25 ? 25 : totalSummons >= 20 ? 20 : totalSummons >= 10 ? 10 : 0
  const aPity = legacy ? Math.min(summonPity.A - 1, totalSummons - Math.max(lastA, legacyA)) : bounded(gacha.aPity, summonPity.A - 1)
  const introSObtained = Boolean(gacha.introSObtained || lastS || (legacy && totalSummons >= 25))
  let permanentPity
  if (!legacy || (totalSummons >= 25 && Number.isSafeInteger(gacha.permanentPity))) {
    permanentPity = bounded(gacha.permanentPity, summonPity.S - 1)
  } else {
    const knownS = Math.max(lastS, totalSummons >= 25 ? 25 : 0)
    permanentPity = Math.min(summonPity.S - 1, totalSummons - knownS)
  }
  return { aPity, permanentPity, introSObtained, introAPlusObtained: Boolean(gacha.introAPlusObtained || lastA || (legacy && totalSummons >= 10)) }
}
