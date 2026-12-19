import { createInitialGameState } from './initialGameState.js'

function gameReducer(state, action) {
  switch (action.type) {
    case 'game/replace':
      return action.payload

    case 'game/reset':
      return createInitialGameState()

    case 'profile/update':
      return {
        ...state,
        profile: { ...state.profile, ...action.payload },
      }

    case 'resource/add': {
      const { resource, amount } = action.payload
      if (!(resource in state.resources) || !Number.isFinite(amount)) return state
      return {
        ...state,
        resources: { ...state.resources, [resource]: Math.max(0, state.resources[resource] + amount) },
      }
    }

    case 'resource/consume': {
      const { resource, amount } = action.payload
      if (!(resource in state.resources) || !Number.isFinite(amount) || amount <= 0) return state
      if (state.resources[resource] < amount) return state
      return {
        ...state,
        resources: { ...state.resources, [resource]: state.resources[resource] - amount },
      }
    }

    case 'hero/unlock': {
      const heroId = action.payload
      if (state.heroes.ownedHeroIds.includes(heroId)) return state
      return {
        ...state,
        heroes: { ...state.heroes, ownedHeroIds: [...state.heroes.ownedHeroIds, heroId] },
      }
    }

    case 'hero/set-level': {
      const { heroId, level } = action.payload
      if (!state.heroes.ownedHeroIds.includes(heroId)) return state
      return {
        ...state,
        heroes: { ...state.heroes, levels: { ...state.heroes.levels, [heroId]: Math.max(1, Math.min(100, level)) } },
      }
    }

    case 'quest/advance': {
      const { questId, goal, initialProgress = 0 } = action.payload
      const current = state.quests.progress[questId] ?? initialProgress
      return {
        ...state,
        quests: {
          ...state.quests,
          progress: { ...state.quests.progress, [questId]: Math.min(goal, current + 1) },
        },
      }
    }

    case 'quest/claim': {
      const questId = action.payload
      if (state.quests.claimedIds.includes(questId)) return state
      return {
        ...state,
        quests: { ...state.quests, claimedIds: [...state.quests.claimedIds, questId] },
      }
    }

    case 'mailbox/mark-all-read': {
      return {
        ...state,
        mailbox: {
          ...state.mailbox,
          readMessageIds: [...new Set([...state.mailbox.readMessageIds, ...action.payload])],
        },
      }
    }

    case 'mailbox/claim': {
      const { messageId, reward } = action.payload
      if (state.mailbox.claimedMessageIds.includes(messageId)) return state
      const resources = reward && reward.resource in state.resources && Number.isFinite(reward.amount)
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
      if (!Number.isInteger(stage) || stage < 1 || stage > 10) return state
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
