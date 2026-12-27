import { normalizeExpeditionOffers } from '../data/expeditionOffers.js'
import { normalizeIntroductions } from '../data/buildingIntroductions.js'
import { normalizeTutorial, tutorialStep, ensureTutorialExperience } from '../data/tutorial.js'
import { normalizeShopPurchases } from '../data/townShop.js'
import { restrictFormation } from '../data/formationUnlocks.js'
import { normalizeGarden } from '../data/conservatory.js'
import { normalizeSelectable } from '../data/selectableProduction.js'
import { expeditionDefinition, normalizeExpeditionPackage } from '../data/expeditionRewards.js'
import { normalizePassiveProduction } from '../data/passiveProduction.js'
import {normalizeQuests} from '../data/quests.js'
import {normalizeBossProgress} from '../data/bossChallenges.js'
import { createPlaygroundScenario } from './playgroundTools.js'
import { equipmentRoster } from '../data/equipmentRoster.js'
import { normalizeEquipment, craftingCost, craftingLevel, weaponCraftCompatible } from '../data/equipment.js'
import { demoHeroes } from '../../playground/data/demoHeroes.js'
import { enemyRoster } from '../data/enemyRoster.js'
import { progression, upgradeLevels } from '../data/progression.js'
import { resources as resourceCatalogue } from '../../data/resources.js'
import { MAX_CLOCK_OFFSET_MS } from '../../utility/time.js'
import { createInitialGameState, SAVE_KEY, SAVE_VERSION } from './initialGameState.js'
import { buildingWorkspaceDefinitions, buildingUnlockRules } from '../data/buildingWorkspaces.js'

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function cleanStringIds(value, fallback) {
  if (!Array.isArray(value)) return [...fallback]
  return [...new Set(value.filter(item => typeof item === 'string' && item.trim().length > 0))]
}

export function normalizeGameState(savedState) {
  const initial = createInitialGameState()
  if (!isRecord(savedState)) return initial

  const playground = isRecord(savedState.playground) ? savedState.playground : {}
  const profile = isRecord(savedState.profile) ? savedState.profile : {}
  const account = isRecord(savedState.account) ? savedState.account : {}
  const accountStats = isRecord(account.stats) ? account.stats : {}
  const resources = isRecord(savedState.resources) ? savedState.resources : {}
  const heroes = isRecord(savedState.heroes) ? savedState.heroes : {}
  const teams = isRecord(savedState.teams) ? savedState.teams : {}
  const gacha = isRecord(savedState.gacha) ? savedState.gacha : {}
  const campaign = isRecord(savedState.campaign) ? savedState.campaign : {}
  const idleCampaign = isRecord(campaign.idle) ? campaign.idle : {}
  const mailbox = isRecord(savedState.mailbox) ? savedState.mailbox : {}
  const quests = isRecord(savedState.quests) ? savedState.quests : {}
  const sanctuary = isRecord(savedState.sanctuary) ? savedState.sanctuary : {}

  const ownedHeroIds = cleanStringIds(heroes.ownedHeroIds, initial.heroes.ownedHeroIds)
  const showcaseHeroId = profile.showcaseHeroId === null ? null : typeof profile.showcaseHeroId === 'string' && ownedHeroIds.includes(profile.showcaseHeroId)
    ? profile.showcaseHeroId
    : ownedHeroIds[0] ?? null
  const savedLevels = isRecord(heroes.levels) ? heroes.levels : {}
  const levels = Object.fromEntries(ownedHeroIds.map(heroId => {
    const candidate = savedLevels[heroId] ?? initial.heroes.levels[heroId] ?? 1
    const level = Number.isInteger(candidate) ? Math.max(1, Math.min(progression.levelCap, candidate)) : 1
    return [heroId, level]
  }))

  const upgradePreviews = {}
  for (const id of ownedHeroIds) {
    const source = heroes.upgradePreviews?.[id]
    if (!isRecord(source)) continue
    const entry = {}
    if (Number.isInteger(source.breakthroughs) && source.breakthroughs > 0) entry.breakthroughs = Math.min(progression.levelCap / 10, Math.floor(levels[id] / 10), source.breakthroughs)
    for (const track of ['enhancements','basicSkillUpgrades','ultimateSkillUpgrades']) {
      if (!Array.isArray(source[track])) continue
      const nodes=[]
      for(let index=0;index<8;index++) {
        if (!source[track].includes(index) || levels[id] < upgradeLevels[index]) break
        nodes.push(index)
      }
      if(nodes.length) entry[track]=nodes
    }
    if(Object.keys(entry).length) upgradePreviews[id]=entry
  }

  const storedSanctuaryBuildings = Array.isArray(sanctuary.buildings) ? sanctuary.buildings : []
  const assignedWorkplaceHeroIds = new Set()
  const sanctuaryBuildingIds = [...new Set(buildingWorkspaceDefinitions.map(definition => definition.buildingId))]
  const normalizedSanctuaryBuildings = sanctuaryBuildingIds.map(buildingId => {
    const storedBuilding = storedSanctuaryBuildings.find(entry => isRecord(entry) && entry.buildingId === buildingId)
    const level = Number.isInteger(storedBuilding?.level) && storedBuilding.level >= 1
      ? Math.min(100, storedBuilding.level)
      : 1
    const storedWorkspaces = Array.isArray(storedBuilding?.workspaces) ? storedBuilding.workspaces : []
    const definitions = buildingWorkspaceDefinitions.filter(definition => definition.buildingId === buildingId)
    const definedWorkspaceIds = new Set(definitions.map(definition => definition.workspaceId))
    const extraWorkspaceIds = [...new Set(storedWorkspaces
      .filter(entry => isRecord(entry) && typeof entry.id === 'string')
      .map(entry => entry.id)
      .filter(workspaceId => {
        const prefix = buildingId + '-workspace-'
        if (!workspaceId.startsWith(prefix) || definedWorkspaceIds.has(workspaceId)) return false
        const suffix = workspaceId.slice(prefix.length)
        return /^\d+$/.test(suffix) && Number.isSafeInteger(Number(suffix)) && Number(suffix) >= 2 && String(Number(suffix)) === suffix
      }))]
      .sort((left, right) => Number(left.slice((buildingId + '-workspace-').length)) - Number(right.slice((buildingId + '-workspace-').length)))
    const workspaceIds = [...definitions.map(definition => definition.workspaceId), ...extraWorkspaceIds]
    const workspaces = workspaceIds.map(workspaceId => {
      const storedWorkspace = storedWorkspaces.find(entry => isRecord(entry) && entry.id === workspaceId)
      const candidateHeroId = storedWorkspace?.assignedHeroId
      const assignedHeroId = typeof candidateHeroId === 'string'
        && ownedHeroIds.includes(candidateHeroId)
        && !assignedWorkplaceHeroIds.has(candidateHeroId)
        ? candidateHeroId
        : null
      if (assignedHeroId) assignedWorkplaceHeroIds.add(assignedHeroId)
      return { id: workspaceId, assignedHeroId }
    })
    return { buildingId, level, workspaces }
  })

  const storedTeamPresets = isRecord(teams.presets) ? teams.presets : {}
  const normalizedTeamPresets = Object.fromEntries(Object.entries(initial.teams.presets).map(([presetId, fallback]) => {
    const source = Array.isArray(storedTeamPresets[presetId]) ? storedTeamPresets[presetId] : fallback
    const usedHeroIds = new Set()
    const slots = Array.from({ length: 5 }, (_, index) => {
      const heroId = source[index]
      if (typeof heroId !== 'string' || !ownedHeroIds.includes(heroId) || usedHeroIds.has(heroId)) return null
      usedHeroIds.add(heroId)
      return heroId
    })
    return [presetId, restrictFormation({ playground: { scenario: playground.scenario === 'fresh' ? 'fresh' : 'demo' }, campaign }, slots)]
  }))
  const activePresetId = Object.hasOwn(normalizedTeamPresets, teams.activePresetId)
    ? teams.activePresetId
    : initial.teams.activePresetId
  const duplicateCounts = isRecord(gacha.duplicateCounts)
    ? Object.fromEntries(Object.entries(gacha.duplicateCounts)
      .filter(([heroId, count]) => heroId.trim().length > 0 && Number.isInteger(count) && count > 0))
    : {}
  const validBanners = ['Introduction Banner', 'Permanent Banner']
  const validRanks = ['C', 'B', 'A', 'S']
  const validAspects = ['Verdant', 'Tidal', 'Machine', 'Hollow', 'Radiant']
  const history = Array.isArray(gacha.history)
    ? gacha.history.filter(entry => isRecord(entry)
      && typeof entry.id === 'string' && entry.id.trim().length > 0
      && Number.isInteger(entry.pullNumber) && entry.pullNumber >= 1
      && validBanners.includes(entry.banner)
      && typeof entry.heroId === 'string' && entry.heroId.trim().length > 0
      && typeof entry.name === 'string'
      && typeof entry.title === 'string'
      && validAspects.includes(entry.aspect)
      && validRanks.includes(entry.rank)
      && typeof entry.isNew === 'boolean')
      .sort((left, right) => left.pullNumber - right.pullNumber)
      .slice(-50)
      .map(entry => ({
        id: entry.id,
        pullNumber: entry.pullNumber,
        banner: entry.banner,
        heroId: entry.heroId,
        name: entry.name,
        title: entry.title,
        aspect: entry.aspect,
        rank: entry.rank,
        isNew: entry.isNew,
      }))
    : []
  const normalizedGacha = {
    permanentPity: Number.isInteger(gacha.permanentPity) ? Math.max(0, Math.min(99, gacha.permanentPity)) : 0,
    totalSummons: Number.isInteger(gacha.totalSummons) && gacha.totalSummons >= 0
      ? gacha.totalSummons
      : initial.gacha.totalSummons,
    introAPlusObtained: typeof gacha.introAPlusObtained === 'boolean'
      ? gacha.introAPlusObtained
      : initial.gacha.introAPlusObtained,
    introSObtained: typeof gacha.introSObtained === 'boolean'
      ? gacha.introSObtained
      : initial.gacha.introSObtained,
    duplicateCounts,
    history,
  }

  const clearedStagesSource = Array.isArray(campaign.clearedStages)
    ? campaign.clearedStages
    : initial.campaign.clearedStages
  const clearedStages = [...new Set(clearedStagesSource.filter(stage => Number.isInteger(stage) && stage >= 1 && stage <= 10))]
  const storedMaxUnlocked = Number.isInteger(campaign.maxUnlockedStage)
    ? Math.max(1, Math.min(10, campaign.maxUnlockedStage))
    : initial.campaign.maxUnlockedStage
  const nextAfterCleared = clearedStages.length ? Math.min(10, Math.max(...clearedStages) + 1) : 1

  const resourceState = Object.fromEntries(Object.keys(initial.resources).map(resource => {
    const value = resources[resource]
    return [resource, Number.isFinite(value) ? Math.max(0, value) : ["equipmentAlloy","enchantedFibre","temperingDust2","temperingDust3","temperingDust4"].includes(resource) ? 0 : initial.resources[resource]]
  }))

  const expeditions = []
  const busyExpeditionHeroes = new Set()
  for (const entry of Array.isArray(savedState.expeditions) ? savedState.expeditions : []) {
    if (!isRecord(entry) || typeof entry.id !== 'string' || expeditions.some(item=>item.id===entry.id) || !expeditionDefinition(entry.expeditionId) || !Number.isSafeInteger(entry.readyAt) || entry.readyAt < 0) continue
    const heroIds = cleanStringIds(entry.heroIds, []).filter(id=>ownedHeroIds.includes(id))
    if (heroIds.length < 1 || heroIds.length > 5 || heroIds.some(id=>busyExpeditionHeroes.has(id))) continue
    heroIds.forEach(id=>busyExpeditionHeroes.add(id))
    expeditions.push({id:entry.id,expeditionId:entry.expeditionId,heroIds,readyAt:entry.readyAt,rewardPackage:normalizeExpeditionPackage(expeditionDefinition(entry.expeditionId),entry.rewardPackage)})
  }


  const normalized = {
    playground: {
      clockOffsetMs: Number.isSafeInteger(playground.clockOffsetMs) && playground.clockOffsetMs >= 0 ? Math.min(MAX_CLOCK_OFFSET_MS, playground.clockOffsetMs) : 0,
      scenario: playground.scenario === 'fresh' ? 'fresh' : 'demo',
    },
    profile: {
      displayName: typeof profile.displayName === 'string' && profile.displayName.trim()
        ? profile.displayName.trim()
        : initial.profile.displayName,
      avatar: typeof profile.avatar === 'string' && profile.avatar.trim()
        ? profile.avatar
        : initial.profile.avatar,
      avatarBorder: ['verdant','tidal','machine','hollow','radiant'].includes(profile.avatarBorder) ? profile.avatarBorder : null,
      showcaseHeroId,
    },
    account: {
      createdAt: Number.isSafeInteger(account.createdAt) && account.createdAt >= 0 ? Math.min(Date.now(), account.createdAt) : Math.max(0, Date.now() - (Math.max(1, Number.isInteger(accountStats.sanctuaryDays) ? accountStats.sanctuaryDays : 1)-1)*86400000),
      level: Number.isInteger(account.level) && account.level >= 1 ? account.level : initial.account.level,
      experience: Number.isFinite(account.experience) && account.experience >= 0
        ? account.experience
        : initial.account.experience,
      stats: {
        totalPower: Number.isFinite(accountStats.totalPower) && accountStats.totalPower >= 0
          ? Math.floor(accountStats.totalPower)
          : initial.account.stats.totalPower,
        sanctuaryDays: Number.isInteger(accountStats.sanctuaryDays) && accountStats.sanctuaryDays >= 1
          ? accountStats.sanctuaryDays
          : initial.account.stats.sanctuaryDays,
      },
    },
    resources: resourceState,
    tutorial: normalizeTutorial(savedState),
    buildingIntroductions: normalizeIntroductions(savedState.buildingIntroductions),
    equipment: normalizeEquipment(savedState.equipment,ownedHeroIds),
    bossChallenges: normalizeBossProgress(savedState.bossChallenges),
    energyUpdatedAt: Number.isFinite(savedState.energyUpdatedAt)&&savedState.energyUpdatedAt>=0?savedState.energyUpdatedAt:Date.now()+(Number.isSafeInteger(playground.clockOffsetMs)?Math.max(0,Math.min(MAX_CLOCK_OFFSET_MS,playground.clockOffsetMs)):0),
    selectableProduction: normalizeSelectable(savedState.selectableProduction,Date.now()+(Number.isSafeInteger(playground.clockOffsetMs)?Math.max(0,Math.min(MAX_CLOCK_OFFSET_MS,playground.clockOffsetMs)):0)),
    shopPurchases: normalizeShopPurchases(savedState.shopPurchases),
    passiveProduction: normalizePassiveProduction(savedState.passiveProduction,Date.now()+(Number.isSafeInteger(playground.clockOffsetMs)?Math.max(0,Math.min(MAX_CLOCK_OFFSET_MS,playground.clockOffsetMs)):0)),
    forgeProduction: {
      lastUpdatedAt:Number.isSafeInteger(savedState.forgeProduction?.lastUpdatedAt)&&savedState.forgeProduction.lastUpdatedAt>=0?savedState.forgeProduction.lastUpdatedAt:Date.now()+(Number.isSafeInteger(playground.clockOffsetMs)?Math.max(0,Math.min(MAX_CLOCK_OFFSET_MS,playground.clockOffsetMs)):0),
      pending:Number.isFinite(savedState.forgeProduction?.pending)&&savedState.forgeProduction.pending>=0?Math.min(savedState.forgeProduction.pending,1e9):0,
    },
    acquiredResources: [...new Set([...(Array.isArray(savedState.acquiredResources)?savedState.acquiredResources.filter(key=>resourceCatalogue.some(item=>item.resourceKey===key)):[]),...resourceCatalogue.map(item=>item.resourceKey).filter(key=>resourceState[key]>0)])],
    heroes: { ownedHeroIds, levels, upgradePreviews, ranks:Object.fromEntries(ownedHeroIds.flatMap(id=>{const hero=demoHeroes.find(h=>h.id===id);const rank=heroes.ranks?.[id];return hero&&['C','B','A','S'].indexOf(rank)>=['C','B','A','S'].indexOf(hero.rank)?[[id,rank]]:[]})), fragments:Object.fromEntries(Object.entries(heroes.fragments??{}).filter(([id,n])=>demoHeroes.some(h=>h.id===id)&&Number.isSafeInteger(n)&&n>=0)), experience: Object.fromEntries(ownedHeroIds.filter(id=>Number.isSafeInteger(heroes.experience?.[id]) && heroes.experience[id]>=0).map(id=>[id,heroes.experience[id]])) },
    teams: { activePresetId, presets: normalizedTeamPresets },
    gacha: normalizedGacha,
    campaign: {
      discoveredEnemyIds: cleanStringIds(campaign.discoveredEnemyIds, []).filter(id => enemyRoster.some(enemy => enemy.id === id)),
      selectedChapter: Number.isInteger(campaign.selectedChapter) && campaign.selectedChapter >= 1
        ? campaign.selectedChapter
        : initial.campaign.selectedChapter,
      clearedStages,
      clearedByChapter:Object.fromEntries(Array.from({length:9},(_,i)=>i+2).map(n=>[n,[...new Set((Array.isArray(campaign.clearedByChapter?.[n])?campaign.clearedByChapter[n]:[]).filter(x=>Number.isInteger(x)&&x>=1&&x<=(n<=5?10:15)))]])),
      heroUsage: Object.fromEntries(ownedHeroIds.filter(id=>Number.isSafeInteger(campaign.heroUsage?.[id]) && campaign.heroUsage[id]>0).map(id=>[id,campaign.heroUsage[id]])),
      maxUnlockedStage: Math.max(storedMaxUnlocked, nextAfterCleared),
      idle: {
        chapter: Number.isInteger(idleCampaign.chapter) && idleCampaign.chapter >= 1 && idleCampaign.chapter <= 10
          ? idleCampaign.chapter
          : initial.campaign.idle.chapter,
        aetherPerMinute: Number.isInteger(idleCampaign.aetherPerMinute) && idleCampaign.aetherPerMinute > 0
          ? Math.min(1000000, idleCampaign.aetherPerMinute)
          : initial.campaign.idle.aetherPerMinute,
        accountXpRemainderMinutes: Number.isInteger(idleCampaign.accountXpRemainderMinutes) ? Math.max(0,Math.min(11,idleCampaign.accountXpRemainderMinutes)) : 0,
        lastCollectedAt: Number.isFinite(idleCampaign.lastCollectedAt) && idleCampaign.lastCollectedAt >= 0
          ? idleCampaign.lastCollectedAt
          : initial.campaign.idle.lastCollectedAt,
      },
    },
    expeditions,
    garden: normalizeGarden(savedState.garden,Date.now()+(Number.isSafeInteger(playground.clockOffsetMs)?Math.max(0,Math.min(MAX_CLOCK_OFFSET_MS,playground.clockOffsetMs)):0)),
    sanctuary: { unlockedBuildingIds: cleanStringIds(sanctuary.unlockedBuildingIds, []).filter(id=>Object.hasOwn(buildingUnlockRules,id)), buildings: normalizedSanctuaryBuildings },
    mailbox: {
      readMessageIds: cleanStringIds(mailbox.readMessageIds, initial.mailbox.readMessageIds),
      claimedMessageIds: cleanStringIds(mailbox.claimedMessageIds, initial.mailbox.claimedMessageIds),
    },
    quests: normalizeQuests(quests,{...savedState,campaign:{...campaign,clearedStages}}),
  }
  if(tutorialStep(normalized)==='craft'&&!normalized.tutorial.craftingRecovery){
    const recipes=equipmentRoster.filter(d=>d.family==='starter'&&d.slot==='Weapon'&&weaponCraftCompatible(normalized,d))
    if(recipes.length){
      for(const recipe of recipes)for(const [key,amount] of Object.entries(craftingCost(recipe,craftingLevel(normalized),'exact')))normalized.resources[key]=Math.max(normalized.resources[key]??0,amount)
      normalized.tutorial.craftingRecovery=true
    }
  }
  return ensureTutorialExperience({...normalized, ...(normalized.playground.scenario==='fresh'&&!normalized.sanctuary.unlockedBuildingIds.includes('harbour')&&!Array.isArray(savedState.expeditionOffers)?{}:{expeditionOffers:normalizeExpeditionOffers({...normalized,expeditionOffers:savedState.expeditionOffers})})})
}

export function loadGame() {
  const initial = createPlaygroundScenario("fresh")
  try {
    const raw = window.localStorage.getItem(SAVE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed.version === SAVE_VERSION && isRecord(parsed.state)) {
        return normalizeGameState(parsed.state)
      }
    }
  } catch {
    // A missing, malformed or inaccessible save falls back to a clean local game.
  }

  return normalizeGameState(initial)
}

export function serializeGameSave(state) {
  return JSON.stringify({
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    state: normalizeGameState(state),
  }, null, 2)
}

export function parseGameSave(serialized) {
  let payload
  try {
    payload = JSON.parse(serialized)
  } catch {
    throw new Error('The selected file is not valid JSON.')
  }

  if (!isRecord(payload)) throw new Error('The selected file does not contain a save object.')
  if (payload.version !== SAVE_VERSION) {
    throw new Error('This save file version is not supported by this game version.')
  }
  if (!isRecord(payload.state)) throw new Error('The selected file does not contain valid game data.')

  return normalizeGameState(payload.state)
}

export function saveGame(state) {
  window.localStorage.setItem(SAVE_KEY, serializeGameSave(state))
}

export function downloadGameSave(state) {
  const blob = new Blob([serializeGameSave(state)], { type: 'application/json' })
  const downloadUrl = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = downloadUrl
  link.download = 'eternal-sanctuary-save-' + new Date().toISOString().slice(0, 10) + '.json'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000)
}

