import { createInitialGameState } from './initialGameState.js'

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function gameReducer(state, action) {
  switch (action.type) {
    case 'game/replace':
      return action.payload

    case 'game/reset':
      return createInitialGameState()

    case 'profile/update': {
      if (!action.payload || typeof action.payload !== 'object' || Array.isArray(action.payload)) return state
      return {
        ...state,
        profile: { ...state.profile, ...action.payload },
      }
    }

    case 'resource/add': {
      const { resource, amount } = action.payload ?? {}
      if (!Object.hasOwn(state.resources, resource) || !Number.isFinite(amount) || amount <= 0) return state
      return {
        ...state,
        resources: { ...state.resources, [resource]: state.resources[resource] + amount },
      }
    }

    case 'resource/consume': {
      const { resource, amount } = action.payload ?? {}
      if (!Object.hasOwn(state.resources, resource) || !Number.isFinite(amount) || amount <= 0) return state
      if (state.resources[resource] < amount) return state
      return {
        ...state,
        resources: { ...state.resources, [resource]: state.resources[resource] - amount },
      }
    }

    case 'hero/unlock': {
      const heroId = action.payload
      if (!isNonEmptyString(heroId) || state.heroes.ownedHeroIds.includes(heroId)) return state
      return {
        ...state,
        heroes: {
          ...state.heroes,
          ownedHeroIds: [...state.heroes.ownedHeroIds, heroId],
          levels: { ...state.heroes.levels, [heroId]: state.heroes.levels[heroId] ?? 1 },
        },
      }
    }

    case 'hero/set-level': {
      const { heroId, level } = action.payload ?? {}
      if (!state.heroes.ownedHeroIds.includes(heroId) || !Number.isInteger(level)) return state
      return {
        ...state,
        heroes: { ...state.heroes, levels: { ...state.heroes.levels, [heroId]: Math.max(1, Math.min(100, level)) } },
      }
    }

    case 'team/set-active-preset': {
      const presetId = action.payload
      if (!Object.hasOwn(state.teams.presets, presetId) || state.teams.activePresetId === presetId) return state
      return { ...state, teams: { ...state.teams, activePresetId: presetId } }
    }

    case 'team/set-slot': {
      const { presetId, slotIndex, heroId } = action.payload ?? {}
      const current = state.teams.presets[presetId]
      if (!Array.isArray(current) || !Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= 5) return state
      if (heroId !== null && (!isNonEmptyString(heroId) || !state.heroes.ownedHeroIds.includes(heroId))) return state

      const next = [...current]
      const existingIndex = heroId === null ? -1 : next.indexOf(heroId)
      if (existingIndex >= 0 && existingIndex !== slotIndex) next[existingIndex] = next[slotIndex] ?? null
      next[slotIndex] = heroId
      return {
        ...state,
        teams: {
          ...state.teams,
          presets: { ...state.teams.presets, [presetId]: next },
        },
      }
    }

    case 'gacha/record-pulls': {
      const { count, introAPlusObtained, introSObtained, pulls } = action.payload ?? {}
      if (!Number.isInteger(count) || count < 1 || count > 10) return state
      if (typeof introAPlusObtained !== 'boolean' || typeof introSObtained !== 'boolean') return state

      let duplicateCounts = state.gacha.duplicateCounts
      let history = state.gacha.history
      let ownedHeroIds = state.heroes.ownedHeroIds
      let levels = state.heroes.levels
      let nextAPlus = state.gacha.introAPlusObtained
      let nextS = state.gacha.introSObtained

      if (pulls !== undefined) {
        if (!Array.isArray(pulls) || pulls.length !== count) return state
        const validBanners = ['Introduction Banner', 'Permanent Banner']
        const validRanks = ['C', 'B', 'A', 'S']
        const validAspects = ['Verdant', 'Tidal', 'Machine', 'Hollow', 'Radiant']
        const nextOwned = new Set(ownedHeroIds)
        const nextDuplicates = { ...duplicateCounts }

        for (let index = 0; index < pulls.length; index += 1) {
          const pull = pulls[index]
          const pullNumber = state.gacha.totalSummons + index + 1
          const isValid = pull
            && typeof pull === 'object'
            && !Array.isArray(pull)
            && typeof pull.id === 'string'
            && pull.id.length > 0
            && pull.pullNumber === pullNumber
            && validBanners.includes(pull.banner)
            && pull.banner === (pullNumber <= 20 ? 'Introduction Banner' : 'Permanent Banner')
            && typeof pull.heroId === 'string'
            && pull.heroId.length > 0
            && typeof pull.name === 'string'
            && typeof pull.title === 'string'
            && validRanks.includes(pull.rank)
            && validAspects.includes(pull.aspect)
            && typeof pull.isNew === 'boolean'
          if (!isValid || pull.isNew !== !nextOwned.has(pull.heroId)) return state
          if (pullNumber === 10 && !nextAPlus && !['A', 'S'].includes(pull.rank)) return state
          if (pullNumber === 20 && !nextS && pull.rank !== 'S') return state

          if (pull.isNew) {
            nextOwned.add(pull.heroId)
          } else {
            nextDuplicates[pull.heroId] = (nextDuplicates[pull.heroId] ?? 0) + 1
          }
          nextAPlus ||= ['A', 'S'].includes(pull.rank)
          nextS ||= pull.rank === 'S'
        }

        if (introAPlusObtained !== nextAPlus || introSObtained !== nextS) return state
        ownedHeroIds = [...nextOwned]
        levels = {
          ...levels,
          ...Object.fromEntries(ownedHeroIds.map(heroId => [heroId, levels[heroId] ?? 1])),
        }
        duplicateCounts = nextDuplicates
        history = [...pulls, ...history].slice(0, 50)
      }

      return {
        ...state,
        heroes: pulls === undefined ? state.heroes : { ...state.heroes, ownedHeroIds, levels },
        gacha: {
          ...state.gacha,
          totalSummons: state.gacha.totalSummons + count,
          introAPlusObtained: nextAPlus || introAPlusObtained,
          introSObtained: nextS || introSObtained,
          duplicateCounts,
          history,
        },
      }
    }

    case 'quest/advance': {
      const { questId, goal, initialProgress = 0 } = action.payload ?? {}
      if (!isNonEmptyString(questId) || !Number.isFinite(goal) || goal <= 0) return state
      const current = state.quests.progress[questId] ?? initialProgress
      if (!Number.isFinite(current) || current >= goal) return state
      return {
        ...state,
        quests: {
          ...state.quests,
          progress: { ...state.quests.progress, [questId]: Math.min(goal, Math.max(0, current) + 1) },
        },
      }
    }

    case 'quest/claim': {
      const questId = action.payload
      if (!isNonEmptyString(questId) || state.quests.claimedIds.includes(questId)) return state
      return {
        ...state,
        quests: { ...state.quests, claimedIds: [...state.quests.claimedIds, questId] },
      }
    }

    case 'mailbox/mark-all-read': {
      const messageIds = Array.isArray(action.payload) ? action.payload.filter(isNonEmptyString) : []
      if (!messageIds.length) return state
      return {
        ...state,
        mailbox: {
          ...state.mailbox,
          readMessageIds: [...new Set([...state.mailbox.readMessageIds, ...messageIds])],
        },
      }
    }

    case 'mailbox/claim': {
      const { messageId, reward } = action.payload ?? {}
      if (!isNonEmptyString(messageId) || state.mailbox.claimedMessageIds.includes(messageId)) return state
      const hasValidReward = reward
        && isNonEmptyString(reward.resource)
        && Object.hasOwn(state.resources, reward.resource)
        && Number.isFinite(reward.amount)
        && reward.amount > 0
      if (reward !== undefined && reward !== null && !hasValidReward) return state
      const resources = hasValidReward
        ? { ...state.resources, [reward.resource]: state.resources[reward.resource] + reward.amount }
        : state.resources
      return {
        ...state,
        resources,
        mailbox: {
          ...state.mailbox,
          claimedMessageIds: [...state.mailbox.claimedMessageIds, messageId],
          readMessageIds: [...new Set([...state.mailbox.readMessageIds, messageId])],
        },
      }
    }

    case 'campaign/clear-stage': {
      const stage = action.payload
      if (!Number.isInteger(stage) || stage < 1 || stage > 10 || stage > state.campaign.maxUnlockedStage) return state
      const clearedStages = state.campaign.clearedStages.includes(stage)
        ? state.campaign.clearedStages
        : [...state.campaign.clearedStages, stage]
      return {
        ...state,
        campaign: {
          ...state.campaign,
          clearedStages,
          maxUnlockedStage: Math.max(state.campaign.maxUnlockedStage, Math.min(10, stage + 1)),
        },
      }
    }

    default:
      return state
  }
}

export default gameReducer
