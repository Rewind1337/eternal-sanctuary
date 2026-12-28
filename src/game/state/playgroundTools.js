import { emptyEquipment } from '../data/equipment.js'
import { createInitialGameState } from './initialGameState.js'
import { resources } from '../../data/resources.js'
import { demoHeroes } from '../../playground/data/demoHeroes.js'
import { getTimestamp, MAX_CLOCK_OFFSET_MS } from '../../utility/time.js'

const resourceKeys = new Set(resources.map(item => item.resourceKey))
const rosterIds = demoHeroes.map(hero => hero.id)
const MAX_BALANCE = Number.MAX_SAFE_INTEGER

export function createPlaygroundScenario(scenario, now = Date.now()) {
  if (!Number.isSafeInteger(now) || now < 0) return null
  const state = createInitialGameState(now)
  if (scenario === 'demo') return state
  if (scenario !== 'fresh') return null

  return {
    ...state,
    playground: { clockOffsetMs: 0, scenario: 'fresh' },
    expeditionOffers: [],
    profile: { ...state.profile, showcaseHeroId: null },
    account: { ...state.account, createdAt: now, stats: { totalPower: 0, sanctuaryDays: 1 } },
    resources: Object.fromEntries(Object.keys(state.resources).map(key => [
      key, key === 'expeditionEnergyCap' ? 5 : key === 'summonToken' ? 1 : 0,
    ])),
    acquiredResources: ['summonToken'],
    equipment: emptyEquipment(),
    heroes: { ownedHeroIds: [], levels: {}, experience: {}, upgradePreviews: {}, ranks: {}, fragments: {} },
    teams: { ...state.teams, presets: Object.fromEntries(Object.keys(state.teams.presets).map(id => [id, Array(5).fill(null)])) },
    campaign: { ...state.campaign, clearedStages: [], maxUnlockedStage: 1, idle: { ...state.campaign.idle, aetherPerMinute: 12 } },
    mailbox: { readMessageIds: [], claimedMessageIds: [] },
    quests:{...state.quests,lifetime:{summons:0,wins:0}},
  }
}

export function playgroundReducer(state, action) {
  const payload = action.payload ?? {}
  switch (action.type) {
    case 'playground/resource': {
      const { resource, amount, operation } = payload
      if (!resourceKeys.has(resource) || !Number.isSafeInteger(amount) || amount < 0 || !['add', 'set', 'remove'].includes(operation)) return state
      const current = state.resources[resource] ?? 0
      const value = operation === 'set' ? amount : operation === 'add' ? current + amount : Math.max(0, current - amount)
      if (!Number.isSafeInteger(value) || value > MAX_BALANCE) return state
      const next = resource === 'expeditionEnergy' ? Math.min(value, state.resources.expeditionEnergyCap) : value
      return { ...state, resources: { ...state.resources, [resource]: next } }
    }
    case 'playground/unlock-heroes': {
      if (!Array.isArray(payload.heroIds) || payload.heroIds.some(id => !rosterIds.includes(id))) return state
      const ownedHeroIds = [...new Set([...state.heroes.ownedHeroIds, ...payload.heroIds])]
      const levels = { ...state.heroes.levels }
      for (const id of ownedHeroIds) levels[id] ??= 1
      return { ...state, heroes: { ...state.heroes, ownedHeroIds, levels } }
    }
    case 'playground/building-level': {
      const { buildingId, level } = payload
      if (!Number.isInteger(level) || level < 1 || level > 100 || !state.sanctuary.buildings.some(b => b.buildingId === buildingId)) return state
      return { ...state, sanctuary: { ...state.sanctuary, buildings: state.sanctuary.buildings.map(b => b.buildingId === buildingId ? { ...b, level } : b) } }
    }
    case 'playground/account-level':
      if (!Number.isInteger(payload.level) || payload.level < 1 || payload.level > 1000) return state
      return { ...state, account: { ...state.account, level: payload.level } }
    case 'playground/campaign-progress': {
      const { stage } = payload
      if (!Number.isInteger(stage) || stage < 0 || stage > 10) return state
      return { ...state, campaign: { ...state.campaign, clearedStages: Array.from({ length: stage }, (_, i) => i + 1), maxUnlockedStage: Math.min(10, stage + 1) } }
    }
    case 'playground/advance-time': {
      const offset = state.playground.clockOffsetMs + payload.milliseconds
      if (!Number.isSafeInteger(payload.milliseconds) || payload.milliseconds <= 0 || !Number.isSafeInteger(offset) || offset > MAX_CLOCK_OFFSET_MS) return state
      return { ...state, playground: { ...state.playground, clockOffsetMs: offset } }
    }
    case 'playground/reset-idle': {
      if (payload.now !== undefined && (!Number.isSafeInteger(payload.now) || payload.now < 0)) return state
      const now = getTimestamp(state.playground.clockOffsetMs, payload.now)
      return { ...state, campaign: { ...state.campaign, idle: { ...state.campaign.idle, lastCollectedAt: now } } }
    }
    case 'playground/load-scenario':
      return createPlaygroundScenario(payload.scenario, payload.now) ?? state
    default:
      return state
  }
}
