import { createInitialGameState, SAVE_KEY, SAVE_VERSION } from './initialGameState.js'

function mergeSave(savedState) {
  const initial = createInitialGameState()
  return {
    ...initial,
    ...savedState,
    profile: { ...initial.profile, ...savedState.profile },
    account: { ...initial.account, ...savedState.account },
    resources: { ...initial.resources, ...savedState.resources },
    heroes: { ...initial.heroes, ...savedState.heroes },
    campaign: { ...initial.campaign, ...savedState.campaign },
    mailbox: { ...initial.mailbox, ...savedState.mailbox },
    quests: { ...initial.quests, ...savedState.quests, progress: { ...initial.quests.progress, ...savedState.quests?.progress } },
  }
}

export function loadGame() {
  const initial = createInitialGameState()
  try {
    const raw = window.localStorage.getItem(SAVE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed.version === SAVE_VERSION && parsed.state && typeof parsed.state === 'object') {
        return mergeSave(parsed.state)
      }
    }
  } catch {
    // A missing, malformed or inaccessible save falls back to a clean local game.
  }

  // Migrate the earlier profile-only local setting into the first versioned save.
  try {
    const legacyProfile = window.localStorage.getItem('eternal-sanctuary-profile')
    if (legacyProfile) {
      const profile = JSON.parse(legacyProfile)
      if (profile && typeof profile === 'object') {
        initial.profile = { ...initial.profile, ...profile }
      }
    }
  } catch {
    // Ignore legacy profile data if it cannot be read.
  }
  return initial
}

export function saveGame(state) {
  const payload = {
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    state,
  }
  window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload))
}
