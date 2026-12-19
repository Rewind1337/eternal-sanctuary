export const buildingWorkspaceDefinitions = [
  {
    buildingId: 'hero-hall',
    workspaceId: 'hero-hall-workspace-1',
    roleTitle: 'Training Mentor',
    description: 'Guides hero training, development and formation preparation.',
    productionLabel: 'Hero training support',
    productionDescription: 'Training insights and experience materials for the roster.',
  },
  {
    buildingId: 'summoning-hall',
    workspaceId: 'summoning-hall-workspace-1',
    roleTitle: 'Ritual Attendant',
    description: 'Maintains the summoning hall and prepares its rituals.',
    productionLabel: 'Summoning resonance',
    productionDescription: 'Ritual resonance and research for the hall’s summoning work.',
  },
  {
    buildingId: 'harbour',
    workspaceId: 'harbour-workspace-1',
    roleTitle: 'Expedition Quartermaster',
    description: 'Prepares supplies and coordinates journeys beyond the coast.',
    productionLabel: 'Expedition provisions',
    productionDescription: 'Supplies and provisions for expeditions and long journeys.',
  },
  {
    buildingId: 'lighthouse',
    workspaceId: 'lighthouse-workspace-1',
    roleTitle: 'Beacon Keeper',
    description: 'Tends the beacon and keeps its guiding light steady.',
    productionLabel: 'Beacon charge',
    productionDescription: 'Stored beacon light and Aether gathered around the lighthouse.',
  },
  {
    buildingId: 'forge',
    workspaceId: 'forge-workspace-1',
    roleTitle: 'Workshop Artisan',
    description: 'Maintains the workshop and prepares equipment components.',
    productionLabel: 'Equipment components',
    productionDescription: 'Forged components, salvage and tempering materials.',
  },
  {
    buildingId: 'grand-archive',
    workspaceId: 'grand-archive-workspace-1',
    roleTitle: 'Research Scribe',
    description: 'Catalogues discoveries and preserves the sanctuary’s knowledge.',
    productionLabel: 'Research notes',
    productionDescription: 'Research records and useful knowledge for the sanctuary.',
  },
  {
    buildingId: 'conservatory',
    workspaceId: 'conservatory-workspace-1',
    roleTitle: 'Seed Cultivator',
    description: 'Tends the garden and prepares its botanical harvests.',
    productionLabel: 'Botanical harvests',
    productionDescription: 'Seeds, herbs and other botanical materials.',
  },
  {
    buildingId: 'spirit-sanctuary',
    workspaceId: 'spirit-sanctuary-workspace-1',
    roleTitle: 'Companion Keeper',
    description: 'Cares for companions and prepares their daily supplies.',
    productionLabel: 'Companion supplies',
    productionDescription: 'Care materials and supplies for companion development.',
  },
  {
    buildingId: 'alchemical-laboratory',
    workspaceId: 'alchemical-laboratory-workspace-1',
    roleTitle: 'Reagent Finder',
    description: 'Sources and prepares materials for alchemical work.',
    productionLabel: 'Alchemy reagents',
    productionDescription: 'Refined reagents and materials for transmutation.',
  },
  {
    buildingId: 'shrine',
    workspaceId: 'shrine-workspace-1',
    roleTitle: 'Lantern Keeper',
    description: 'Maintains the shrine and prepares its remembrance rituals.',
    productionLabel: 'Remembrance offerings',
    productionDescription: 'Offerings and materials used in remembrance rituals.',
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
