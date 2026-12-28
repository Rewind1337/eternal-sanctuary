import { getResource } from '../../data/resources.js'

// Balance displays are inventory amounts, not rates, storage banks or upgrade costs.
const keysByBuilding = {
  forge: ['aether','temperingDust','temperingDust2','temperingDust3','temperingDust4','equipmentAlloy','enchantedFibre'],
  shrine: ['remembranceSigil'],
  'spirit-sanctuary': ['companionFeed'],
  'trading-post': ['aether','starseal'],
}

export function buildingResourceBalances(buildingId, resources, overrides = {}) {
  return (keysByBuilding[buildingId] ?? []).map(key => {
    const item = getResource(key)
    return {key, name:item.name, sprite:item.sprite, amount:overrides[key] ?? resources[key] ?? 0}
  })
}
