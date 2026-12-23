export const formationUnlockMilestones = [null, [1, 5], [1, 10], [4, 10], [7, 15]]

export function unlockedFormationSlots(state) {
  if (state.playground?.scenario === 'demo') return 5
  const campaign = state.campaign ?? {}
  let count = 1
  for (const [chapter, stage] of formationUnlockMilestones.slice(1)) {
    const clears = chapter === 1 ? campaign.clearedStages : campaign.clearedByChapter?.[chapter]
    if (!clears?.includes(stage)) break
    count++
  }
  return count
}

export function restrictFormation(state, slots) {
  const count = unlockedFormationSlots(state)
  return Array.from({ length: 5 }, (_, index) => index < count ? slots?.[index] ?? null : null)
}
