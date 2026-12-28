import { normalizeGarden } from '../data/conservatory.js'
import { normalizeSelectable } from '../data/selectableProduction.js'
import { normalizePassiveProduction } from '../data/passiveProduction.js'
import {emptyBossProgress} from '../data/bossChallenges.js'
import { demoEquipmentState } from '../data/equipment.js'
import { resources } from '../../data/resources.js'
import { createInitialSanctuaryState } from '../data/buildingWorkspaces.js'

export const SAVE_VERSION = 1
export const SAVE_KEY = 'eternal-sanctuary-save'

export function createInitialGameState(now = Date.now()) {
  return {
    buildingIntroductions: {conservatory:'pending','grand-archive':'pending'},
    tutorial: {version:1,weaponId:null,equipped:false,leveled:false,completed:false},
    playground: { clockOffsetMs: 0, scenario: 'demo' },
    profile: {
      displayName: 'Sanctuary Keeper',
      avatar: 'moon',
      avatarBorder: null,
      showcaseHeroId: 'solenne',
    },
    account: {
      createdAt: Math.max(0, now - 11 * 86400000),
      level: 1,
      experience: 0,
      stats: {
        totalPower: 84260,
        sanctuaryDays: 12,
      },
    },
    resources: {
      ...Object.fromEntries(resources.map(item => [item.resourceKey, 0])),
      aether: 12450,
      experienceWisp: 24,
      experienceTome: 6,
      experienceCodex: 2,
      expeditionEnergy: 8,
      expeditionEnergyCap: 10,
      temperingDust: 2400,
      temperingDust2: 300, temperingDust3: 150, temperingDust4: 50,
      equipmentAlloy: 100, enchantedFibre: 100,
      remembranceSigil: 18,
      heroShard: 48,
      companionFeed: 340,
      summonToken: 3,
      verdantEssence: 8,
      tidalEssence: 5,
    },
    acquiredResources: ["aether","experienceWisp","experienceTome","experienceCodex","expeditionEnergy","temperingDust","remembranceSigil","heroShard","companionFeed","summonToken","verdantEssence","tidalEssence"],
    equipment: demoEquipmentState(),
    energyUpdatedAt: now,
    selectableProduction: normalizeSelectable(null,now),
    shopPurchases: {},
    passiveProduction: normalizePassiveProduction(null,now),
    forgeProduction: {lastUpdatedAt:now,pending:0},
    heroes: {
      ownedHeroIds: ['tessa', 'corin', 'dorian', 'serin', 'solenne'],
      experience: {},
      upgradePreviews: {},
      fragments: {},
      ranks: {},
      levels: { tessa: 1, corin: 1, dorian: 1, serin: 1, solenne: 1 },
    },
    teams: {
      activePresetId: 'Favourites',
      presets: {
        Favourites: ['tessa', 'corin', 'dorian', 'serin', 'solenne'],
        Campaign: [null, null, null, null, null],
        Expeditions: [null, null, null, null, null],
      },
    },
    gacha: {
      totalSummons: 0,
      aPity: 0,
      permanentPity: 0,
      introAPlusObtained: false,
      introSObtained: false,
      duplicateCounts: {},
      history: [],
    },
    campaign: {
      discoveredEnemyIds: [],
      selectedChapter: 1,
      heroUsage: {},
      clearedStages: [1],
      clearedByChapter: Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i+2, []])),
      maxUnlockedStage: 2,
      idle: {
        chapter: 1,
        aetherPerMinute: 10,
        lastCollectedAt: now,
        accountXpRemainderMinutes: 0,
      },
    },
    bossChallenges: emptyBossProgress(),
    expeditions: [],
    expeditionOffers: ['15-aether', '30-equipment-alloy', '60-aether'],
    garden: normalizeGarden(null,now),
    sanctuary: { ...createInitialSanctuaryState(), unlockedBuildingIds: [] },
    mailbox: {
      readMessageIds: ['notice'],
      claimedMessageIds: [],
    },
    quests: {
      progress: {},
      claimedIds: [],
      lifetime:{summons:0,wins:1},tiers:{},daily:{},weekly:{},
    },
  }
}
