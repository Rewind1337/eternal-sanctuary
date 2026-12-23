export const buildingWorkspaceDefinitions = [
  {buildingId:'trading-post',workspaceId:'trading-post-workspace-1',roleTitle:'Merchant',description:'Manages recurring stock.',productionLabel:'Shop offers',productionDescription:'Building upgrades unlock additional offers.',outputType:'service'},
  {
    buildingId: 'hero-hall',
    workspaceId: 'hero-hall-workspace-1',
    roleTitle: 'Training Mentor',
    description: 'Guides hero training, development and formation preparation.',
    productionLabel: 'Aether',
    productionDescription: 'The Hero Hall contributes Aether, the sanctuary’s main general-purpose currency.',
    outputType: 'passive-resource',
  },
  {
    buildingId: 'summoning-hall',
    workspaceId: 'summoning-hall-workspace-1',
    roleTitle: 'Ritual Attendant',
    description: 'Maintains the summoning hall and prepares its rituals.',
    productionLabel: 'Summoning Scrolls',
    productionDescription: 'Produces one regular Summoning Scroll per 24 hours per normally staffed workspace, before productivity modifiers.',
    outputType: 'service',
  },
  {
    buildingId: 'harbour',
    workspaceId: 'harbour-workspace-1',
    roleTitle: 'Expedition Quartermaster',
    description: 'Prepares supplies and coordinates journeys beyond the coast.',
    productionLabel: 'Expedition dispatch',
    productionDescription: 'Coordinates expedition teams and improves bonus reward probability. Expedition Energy capacity and regeneration belong to the Lighthouse.',
    outputType: 'service',
  },
  {
    buildingId: 'lighthouse',
    workspaceId: 'lighthouse-workspace-1',
    roleTitle: 'Beacon Keeper',
    description: 'Tends the beacon and keeps its guiding light steady.',
    productionLabel: 'Expedition Energy management',
    productionDescription: 'Manages Expedition Energy capacity and regeneration. Workforce productivity increases energy regeneration speed.',
    outputType: 'service',
  },
  {
    buildingId: 'forge',
    workspaceId: 'forge-workspace-1',
    roleTitle: 'Workshop Artisan',
    description: 'Maintains the workshop and prepares equipment improvements.',
    productionLabel: 'Tempering Dust',
    productionDescription: 'Collect Tier 1 Tempering Dust in the Forge. Base output is 30/hour per staffed slot; vacant slots produce half and preferred workers increase output by 50%, before building and account bonuses.',
    outputType: 'passive-resource',
  },
  {
    buildingId: 'grand-archive',
    workspaceId: 'grand-archive-workspace-1',
    roleTitle: 'Research Scribe',
    description: 'Catalogues discoveries and preserves the sanctuary’s knowledge.',
    productionLabel: 'Selected skill manual',
    productionDescription: 'Produces a selected Power, Magic or Focus skill manual; higher volumes unlock with building levels.',
    outputType: 'passive-resource',
  },
  {
    buildingId: 'conservatory',
    workspaceId: 'conservatory-workspace-1',
    roleTitle: 'Seed Cultivator',
    description: 'Tends the garden plots and prepares botanical harvests.',
    productionLabel: 'Harvestable plant stock',
    productionDescription: 'Output comes from the selected crops and timed garden plots. Each effective workspace adds 20% growth speed.',
    outputType: 'harvest',
  },
  {
    buildingId: 'spirit-sanctuary',
    workspaceId: 'spirit-sanctuary-workspace-1',
    roleTitle: 'Companion Keeper',
    description: 'Cares for companions and prepares their daily supplies.',
    productionLabel: 'Companion Feed',
    productionDescription: 'The Spirit Sanctuary contributes Companion Feed for companion development. No hunger or maintenance loop is planned.',
    outputType: 'passive-resource',
  },
  {
    buildingId: 'alchemical-laboratory',
    workspaceId: 'alchemical-laboratory-workspace-1',
    roleTitle: 'Reagent Finder',
    description: 'Sources and prepares materials for alchemical work.',
    productionLabel: 'Selected resource or material',
    productionDescription: 'The Laboratory accumulates one player-selected unlocked output at a material-specific rate. Workforce, building and account productivity modify the base rate.',
    outputType: 'selected-resource',
  },
  {
    buildingId: 'shrine',
    workspaceId: 'shrine-workspace-1',
    roleTitle: 'Lantern Keeper',
    description: 'Maintains the shrine and prepares its remembrance rituals.',
    productionLabel: 'Selected hero fragments',
    productionDescription: 'Sigils come from the player’s manual Hero Shard conversion. Targeted hero fragment production has a shared daily ceiling of 100 fragments.',
    outputType: 'manual-exchange',
  },
]

export function createInitialSanctuaryState() {
  const buildingIds = [...new Set(buildingWorkspaceDefinitions.map(definition => definition.buildingId))]
  return {
    buildings: buildingIds.map(buildingId => ({
      buildingId,
      level: 1,
      workspaces: buildingWorkspaceDefinitions
        .filter(definition => definition.buildingId === buildingId)
        .map(definition => ({ id: definition.workspaceId, assignedHeroId: null })),
    })),
  }
}

// Permanent unlocks are persisted separately from temporary tutorial access.
export const buildingUnlockRules = Object.freeze({
 'hero-hall':{start:true}, 'summoning-hall':{start:true}, harbour:{summons:1},
 'trading-post':{chapter:1,stage:5}, forge:{chapter:1,stage:3}, 'grand-archive':{chapter:1,stage:5},
 conservatory:{chapter:1,stage:10}, lighthouse:{chapter:2,stage:10},
 'alchemical-laboratory':{chapter:3,stage:10}, 'quest-board':{summons:2},
 'spirit-sanctuary':{deferred:true}, shrine:{deferred:true},
})
export function buildingAccess(state,id) {
 const rule=Object.hasOwn(buildingUnlockRules,id)?buildingUnlockRules[id]:null; if(!rule)return {unlocked:false,eligible:false,reason:'Unavailable'}
 if(state.playground?.scenario==='demo')return {unlocked:true,eligible:false,reason:''}
 const summons=state.gacha.totalSummons
 const tutorial=summons<2
 const introduced=id==='summoning-hall'||(summons>=1&&['hero-hall','harbour'].includes(id))
 if(tutorial&&!introduced)return {unlocked:false,eligible:false,reason:'Complete the tutorial'}
 if(rule.start|| (rule.summons&&summons>=rule.summons)||state.sanctuary.unlockedBuildingIds?.includes(id))return {unlocked:true,eligible:false,reason:''}
 if(rule.deferred)return {unlocked:false,eligible:false,reason:'Future content'}
 const cleared=rule.chapter===1?state.campaign.clearedStages:state.campaign.clearedByChapter?.[rule.chapter]??[]
 const eligible=Boolean(rule.stage&&cleared.includes(rule.stage)&&state.account.level>=(rule.level??1))
 return {unlocked:false,eligible,reason:eligible?'Ready to unlock':rule.stage?'Clear '+rule.chapter+'-'+rule.stage+(rule.level?', account level '+rule.level:''):'Complete the tutorial'}
}

// Additional unlocked slots perform the same building-specific job.
export const workspaceDefinitionFor = buildingId => buildingWorkspaceDefinitions.find(definition => definition.buildingId === buildingId)

export function preferredWorkplaceRole(hero, buildingName) {
  return (hero?.workplace ?? '').split(';').map(entry => entry.trim().replace(/\.$/, '')).find(entry => entry.startsWith(buildingName + ' — '))?.slice(buildingName.length + 3) ?? null
}
