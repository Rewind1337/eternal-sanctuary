import assert from 'node:assert/strict'
import { test } from 'node:test'
import gameReducer from '../src/game/state/gameReducer.js'
import { createInitialGameState, SAVE_KEY, SAVE_VERSION } from '../src/game/state/initialGameState.js'
import { buildingWorkspaceDefinitions } from '../src/game/data/buildingWorkspaces.js'
import { loadGame, normalizeGameState, parseGameSave, saveGame, serializeGameSave } from '../src/game/state/saveService.js'

function createStorage(initialEntries = {}) {
  const values = new Map(Object.entries(initialEntries))
  return {
    values,
    getItem(key) {
      return values.has(key) ? values.get(key) : null
    },
    setItem(key, value) {
      values.set(key, String(value))
    },
  }
}

function withLocalStorage(storage, callback) {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage: storage },
  })
  try {
    callback()
  } finally {
    if (previousWindow) {
      Object.defineProperty(globalThis, 'window', previousWindow)
    } else {
      delete globalThis.window
    }
  }
}

test('normalizes partial saves while preserving supported values', () => {
  const state = normalizeGameState({
    resources: { aether: 875 },
    heroes: { ownedHeroIds: ['garrick'], levels: { garrick: 12 } },
    campaign: { clearedStages: [1, 2], maxUnlockedStage: 3 },
  })

  assert.equal(state.resources.aether, 875)
  assert.equal(state.resources.experienceWisp, 24)
  assert.deepEqual(state.heroes.ownedHeroIds, ['garrick'])
  assert.deepEqual(state.heroes.levels, { garrick: 12 })
  assert.deepEqual(state.campaign.clearedStages, [1, 2])
  assert.equal(state.campaign.maxUnlockedStage, 3)
})

test('normalizes malformed fields and removes invalid or unsupported data', () => {
  const state = normalizeGameState({
    profile: { displayName: 42, avatar: '', showcaseHeroId: null },
    account: { level: -4, experience: 'not-a-number' },
    resources: { aether: -100, experienceWisp: Number.NaN, unknownResource: 900 },
    heroes: {
      ownedHeroIds: ['tessa', 'tessa', null, ''],
      levels: { tessa: 120, garrick: 20 },
    },
    campaign: { clearedStages: [1, 1, 99, 2.5], maxUnlockedStage: -1 },
    mailbox: { readMessageIds: 'broken', claimedMessageIds: ['message-a', null, 'message-a'] },
    quests: { progress: { daily: 3.5, invalid: 'three', negative: -1 }, claimedIds: ['quest-a', 'quest-a'] },
    unexpected: { nested: true },
  })

  assert.equal(state.profile.displayName, 'Sanctuary Keeper')
  assert.equal(state.account.level, 1)
  assert.equal(state.account.experience, 0)
  assert.deepEqual(state.account.stats, { totalPower: 84260, sanctuaryDays: 12 })
  assert.equal(state.resources.aether, 0)
  assert.equal(state.resources.experienceWisp, 24)
  assert.equal(Object.hasOwn(state.resources, 'unknownResource'), false)
  assert.deepEqual(state.heroes.ownedHeroIds, ['tessa'])
  assert.deepEqual(state.heroes.levels, { tessa: 100 })
  assert.deepEqual(state.campaign.clearedStages, [1])
  assert.equal(state.campaign.maxUnlockedStage, 2)
  assert.deepEqual(state.mailbox.readMessageIds, ['notice'])
  assert.deepEqual(state.mailbox.claimedMessageIds, ['message-a'])
  assert.deepEqual(state.quests.progress, { daily: 3.5 })
  assert.deepEqual(state.quests.claimedIds, ['quest-a'])
  assert.equal(Object.hasOwn(state, 'unexpected'), false)
})

test('normalizes and persists profile account statistics', () => {
  const state = normalizeGameState({
    profile: { displayName: 'Harbour Keeper', avatar: 'machine' },
    account: { level: 8, experience: 450, stats: { totalPower: 125400, sanctuaryDays: 37 } },
  })
  const restored = parseGameSave(serializeGameSave(state))

  assert.equal(restored.profile.displayName, 'Harbour Keeper')
  assert.equal(restored.profile.avatar, 'machine')
  assert.equal(restored.account.level, 8)
  assert.equal(restored.account.experience, 450)
  assert.deepEqual(restored.account.stats, { totalPower: 125400, sanctuaryDays: 37 })

  const normalizedInvalid = normalizeGameState({ account: { stats: { totalPower: -2, sanctuaryDays: 0 } } })
  assert.deepEqual(normalizedInvalid.account.stats, { totalPower: 84260, sanctuaryDays: 12 })
})

test('loads versioned saves through the normalizer', () => {
  const stored = JSON.stringify({
    version: SAVE_VERSION,
    state: { resources: { aether: 321 }, heroes: { ownedHeroIds: ['corin'] } },
  })
  const storage = createStorage({ [SAVE_KEY]: stored })

  withLocalStorage(storage, () => {
    const state = loadGame()
    assert.equal(state.resources.aether, 321)
    assert.deepEqual(state.heroes.ownedHeroIds, ['corin'])
    assert.equal(state.heroes.levels.corin, 1)
  })
})

test('migrates the legacy profile when no current save exists', () => {
  const storage = createStorage({
    'eternal-sanctuary-profile': JSON.stringify({ displayName: 'Keeper', avatar: 'sun' }),
  })

  withLocalStorage(storage, () => {
    const state = loadGame()
    assert.equal(state.profile.displayName, 'Keeper')
    assert.equal(state.profile.avatar, 'sun')
    assert.equal(state.resources.aether, 12450)
  })
})

test('writes a normalized versioned save', () => {
  const storage = createStorage()
  withLocalStorage(storage, () => {
    saveGame({ resources: { aether: 99 }, heroes: { ownedHeroIds: ['tessa'] } })
    const payload = JSON.parse(storage.getItem(SAVE_KEY))
    assert.equal(payload.version, SAVE_VERSION)
    assert.equal(payload.state.resources.aether, 99)
    assert.equal(payload.state.resources.experienceWisp, 24)
    assert.deepEqual(payload.state.heroes.ownedHeroIds, ['tessa'])
    assert.equal(typeof payload.savedAt, 'string')
  })
})

test('exports and imports a normalized versioned game save', () => {
  const original = normalizeGameState({
    profile: { displayName: 'Keeper of the Vale' },
    resources: { aether: 9876 },
    heroes: { ownedHeroIds: ['tessa', 'garrick'], levels: { tessa: 14, garrick: 27 } },
    gacha: { totalSummons: 22, introAPlusObtained: true, introSObtained: true },
  })
  const exported = serializeGameSave(original)
  const imported = parseGameSave(exported)

  assert.equal(typeof exported, 'string')
  assert.equal(imported.profile.displayName, 'Keeper of the Vale')
  assert.equal(imported.resources.aether, 9876)
  assert.deepEqual(imported.heroes.ownedHeroIds, ['tessa', 'garrick'])
  assert.deepEqual(imported.heroes.levels, { tessa: 14, garrick: 27 })
  assert.equal(imported.gacha.totalSummons, 22)
})

test('rejects malformed or unsupported save imports', () => {
  assert.throws(() => parseGameSave('not json'), /valid JSON/)
  assert.throws(() => parseGameSave(JSON.stringify({ version: SAVE_VERSION + 1, state: {} })), /version is not supported/)
  assert.throws(() => parseGameSave(JSON.stringify({ version: SAVE_VERSION, state: [] })), /valid game data/)
})

test('rejects invalid resource changes and prevents overspending', () => {
  const initial = createInitialGameState()
  const afterNegativeAdd = gameReducer(initial, {
    type: 'resource/add',
    payload: { resource: 'aether', amount: -50 },
  })
  const afterInvalidAdd = gameReducer(initial, {
    type: 'resource/add',
    payload: { resource: 'aether', amount: Number.NaN },
  })
  const afterOverspend = gameReducer(initial, {
    type: 'resource/consume',
    payload: { resource: 'aether', amount: initial.resources.aether + 1 },
  })

  assert.equal(afterNegativeAdd, initial)
  assert.equal(afterInvalidAdd, initial)
  assert.equal(afterOverspend, initial)
  assert.equal(gameReducer(initial, {
    type: 'resource/add',
    payload: { resource: 'aether', amount: 25 },
  }).resources.aether, initial.resources.aether + 25)
})

test('unlocks heroes once and initializes their level', () => {
  const initial = createInitialGameState()
  const unlocked = gameReducer(initial, { type: 'hero/unlock', payload: 'garrick' })
  const duplicate = gameReducer(unlocked, { type: 'hero/unlock', payload: 'garrick' })

  assert.equal(unlocked.heroes.ownedHeroIds.filter(id => id === 'garrick').length, 1)
  assert.equal(unlocked.heroes.levels.garrick, 1)
  assert.equal(duplicate, unlocked)
})

test('accepts only whole-number levels for owned heroes', () => {
  const initial = createInitialGameState()
  const fractional = gameReducer(initial, {
    type: 'hero/set-level',
    payload: { heroId: 'tessa', level: 2.5 },
  })
  const valid = gameReducer(initial, {
    type: 'hero/set-level',
    payload: { heroId: 'tessa', level: 8 },
  })

  assert.equal(fractional, initial)
  assert.equal(valid.heroes.levels.tessa, 8)
})

test('normalizes team presets to five unique slots filled only by owned heroes', () => {
  const state = normalizeGameState({
    heroes: { ownedHeroIds: ['tessa', 'corin'] },
    teams: {
      activePresetId: 'Campaign',
      presets: {
        Favourites: ['tessa', 'tessa', 'garrick', 'corin'],
        Campaign: ['corin'],
      },
    },
  })

  assert.equal(state.teams.activePresetId, 'Campaign')
  assert.deepEqual(state.teams.presets.Favourites, ['tessa', null, null, 'corin', null])
  assert.deepEqual(state.teams.presets.Campaign, ['corin', null, null, null, null])
  assert.deepEqual(state.teams.presets.Expeditions, [null, null, null, null, null])
})

test('team formations swap duplicate selections and reject unowned heroes', () => {
  const initial = createInitialGameState()
  const swapped = gameReducer(initial, {
    type: 'team/set-slot',
    payload: { presetId: 'Favourites', slotIndex: 0, heroId: 'corin' },
  })
  assert.deepEqual(swapped.teams.presets.Favourites, ['corin', 'tessa', 'dorian', 'serin', 'solenne'])

  const invalid = gameReducer(swapped, {
    type: 'team/set-slot',
    payload: { presetId: 'Favourites', slotIndex: 1, heroId: 'garrick' },
  })
  assert.equal(invalid, swapped)

  const cleared = gameReducer(swapped, {
    type: 'team/set-slot',
    payload: { presetId: 'Favourites', slotIndex: 4, heroId: null },
  })
  assert.deepEqual(cleared.teams.presets.Favourites, ['corin', 'tessa', 'dorian', 'serin', null])

  const selectedPreset = gameReducer(cleared, { type: 'team/set-active-preset', payload: 'Campaign' })
  assert.equal(selectedPreset.teams.activePresetId, 'Campaign')
  assert.equal(gameReducer(selectedPreset, { type: 'team/set-active-preset', payload: 'Missing' }), selectedPreset)
})

test('initializes one Level 1 workspace for every sanctuary building', () => {
  const state = createInitialGameState()

  assert.equal(state.sanctuary.buildings.length, 10)
  assert.equal(buildingWorkspaceDefinitions.length, 10)

  for (const building of state.sanctuary.buildings) {
    assert.equal(building.level, 1)
    assert.equal(building.workspaces.length, 1)
    assert.equal(building.workspaces[0].assignedHeroId, null)
  }
})

test('sanctuary workplace assignments are exclusive and persist in saves', () => {
  const initial = createInitialGameState()
  const assign = (state, buildingId, heroId) => gameReducer(state, {
    type: 'sanctuary/assign-hero',
    payload: {
      buildingId,
      workspaceId: buildingId + '-workspace-1',
      heroId,
    },
  })

  const firstAssignment = assign(initial, 'conservatory', 'tessa')
  assert.equal(firstAssignment.sanctuary.buildings.find(building => building.buildingId === 'conservatory').workspaces[0].assignedHeroId, 'tessa')

  const movedAssignment = assign(firstAssignment, 'harbour', 'tessa')
  assert.equal(movedAssignment.sanctuary.buildings.find(building => building.buildingId === 'conservatory').workspaces[0].assignedHeroId, null)
  assert.equal(movedAssignment.sanctuary.buildings.find(building => building.buildingId === 'harbour').workspaces[0].assignedHeroId, 'tessa')

  const invalidHero = assign(movedAssignment, 'forge', 'garrick')
  assert.equal(invalidHero, movedAssignment)

  const restored = parseGameSave(serializeGameSave(movedAssignment))
  assert.equal(restored.sanctuary.buildings.find(building => building.buildingId === 'harbour').workspaces[0].assignedHeroId, 'tessa')
  assert.equal(restored.sanctuary.buildings.find(building => building.buildingId === 'conservatory').workspaces[0].assignedHeroId, null)

  const cleared = assign(restored, 'harbour', null)
  assert.equal(cleared.sanctuary.buildings.find(building => building.buildingId === 'harbour').workspaces[0].assignedHeroId, null)
})

test('preserves additional unlocked workspace slots in saves', () => {
  const state = normalizeGameState({
    heroes: { ownedHeroIds: ['tessa', 'corin'] },
    sanctuary: {
      buildings: [{
        buildingId: 'conservatory',
        level: 2,
        workspaces: [
          { id: 'conservatory-workspace-1', assignedHeroId: 'tessa' },
          { id: 'conservatory-workspace-2', assignedHeroId: 'corin' },
          { id: 'conservatory-workspace-3', assignedHeroId: 'tessa' },
          { id: 'invalid-workspace', assignedHeroId: 'tessa' },
        ],
      }],
    },
  })

  const conservatory = state.sanctuary.buildings.find(building => building.buildingId === 'conservatory')
  assert.equal(conservatory.level, 2)
  assert.deepEqual(conservatory.workspaces, [
    { id: 'conservatory-workspace-1', assignedHeroId: 'tessa' },
    { id: 'conservatory-workspace-2', assignedHeroId: 'corin' },
    { id: 'conservatory-workspace-3', assignedHeroId: null },
  ])

  const restored = parseGameSave(serializeGameSave(state))
  const restoredConservatory = restored.sanctuary.buildings.find(building => building.buildingId === 'conservatory')
  assert.deepEqual(restoredConservatory.workspaces, conservatory.workspaces)
})

test('normalizes and persists introductory summon progress', () => {
  const historyEntry = {
    id: '17-tessa',
    pullNumber: 17,
    banner: 'Introduction Banner',
    heroId: 'tessa',
    name: 'Tessa',
    title: 'Sprout',
    aspect: 'Verdant',
    rank: 'C',
    isNew: false,
  }
  const saved = normalizeGameState({
    gacha: {
      totalSummons: 17,
      introAPlusObtained: true,
      introSObtained: false,
      duplicateCounts: { tessa: 3, invalid: -1, broken: 'two' },
      history: [historyEntry, { id: 'invalid' }],
      unknownField: 99,
    },
  })
  assert.deepEqual(saved.gacha, {
    totalSummons: 17,
    introAPlusObtained: true,
    introSObtained: false,
    duplicateCounts: { tessa: 3 },
    history: [historyEntry],
  })

  const olderSave = normalizeGameState({ resources: { aether: 10 } })
  assert.deepEqual(olderSave.gacha, {
    totalSummons: 0,
    introAPlusObtained: false,
    introSObtained: false,
    duplicateCounts: {},
    history: [],
  })
})

test('records complete summon batches and enforces introductory guarantees', () => {
  const initial = createInitialGameState()
  const createPulls = (start, count) => Array.from({ length: count }, (_, index) => {
    const pullNumber = start + index
    const rank = pullNumber === 10 || pullNumber === 20 ? 'A' : pullNumber === 25 ? 'S' : 'C'
    return {
      id: pullNumber + '-tessa',
      pullNumber,
      banner: pullNumber <= 25 ? 'Introduction Banner' : 'Permanent Banner',
      heroId: 'tessa',
      name: 'Tessa',
      title: 'Sprout',
      aspect: 'Verdant',
      rank,
      isNew: false,
    }
  })
  const recordBatch = (state, pulls) => gameReducer(state, {
    type: 'gacha/record-pulls',
    payload: {
      count: pulls.length,
      introAPlusObtained: state.gacha.introAPlusObtained || pulls.some(pull => ['A', 'S'].includes(pull.rank)),
      introSObtained: state.gacha.introSObtained || pulls.some(pull => pull.rank === 'S'),
      pulls,
    },
  })

  const firstBatch = recordBatch(initial, createPulls(1, 10))
  assert.equal(firstBatch.gacha.totalSummons, 10)
  assert.equal(firstBatch.gacha.introAPlusObtained, true)
  assert.equal(firstBatch.gacha.introSObtained, false)

  const secondBatch = recordBatch(firstBatch, createPulls(11, 10))
  assert.equal(secondBatch.gacha.totalSummons, 20)
  assert.equal(secondBatch.gacha.introAPlusObtained, true)
  assert.equal(secondBatch.gacha.introSObtained, false)

  const finalIntroBatch = recordBatch(secondBatch, createPulls(21, 5))
  assert.equal(finalIntroBatch.gacha.totalSummons, 25)
  assert.equal(finalIntroBatch.gacha.introSObtained, true)
  assert.equal(finalIntroBatch.gacha.history.find(pull => pull.pullNumber === 25).rank, 'S')

  const permanentPull = recordBatch(finalIntroBatch, createPulls(26, 1))
  assert.equal(permanentPull.gacha.totalSummons, 26)
  assert.equal(permanentPull.gacha.history.at(-1).banner, 'Permanent Banner')

  const invalidBatch = gameReducer(initial, {
    type: 'gacha/record-pulls',
    payload: {
      count: 11,
      introAPlusObtained: true,
      introSObtained: false,
      pulls: createPulls(1, 11),
    },
  })
  const missingResults = gameReducer(initial, {
    type: 'gacha/record-pulls',
    payload: { count: 1, introAPlusObtained: false, introSObtained: false },
  })
  assert.equal(invalidBatch, initial)
  assert.equal(missingResults, initial)
})

test('gacha result batches persist duplicate totals and summon history', () => {
  const initial = createInitialGameState()
  const tessaCopy = {
    id: '1-tessa',
    pullNumber: 1,
    banner: 'Introduction Banner',
    heroId: 'tessa',
    name: 'Tessa',
    title: 'Sprout',
    aspect: 'Verdant',
    rank: 'C',
    isNew: false,
  }
  const firstGarrick = {
    id: '2-garrick',
    pullNumber: 2,
    banner: 'Introduction Banner',
    heroId: 'garrick',
    name: 'Garrick',
    title: 'Warden',
    aspect: 'Verdant',
    rank: 'A',
    isNew: true,
  }
  const garrickCopy = { ...firstGarrick, id: '3-garrick', pullNumber: 3, isNew: false }
  const recorded = gameReducer(initial, {
    type: 'gacha/record-pulls',
    payload: {
      count: 3,
      introAPlusObtained: true,
      introSObtained: false,
      pulls: [tessaCopy, firstGarrick, garrickCopy],
    },
  })
  const invalid = gameReducer(initial, {
    type: 'gacha/record-pulls',
    payload: {
      count: 1,
      introAPlusObtained: false,
      introSObtained: false,
      pulls: [{ ...tessaCopy, pullNumber: 2 }],
    },
  })
  const inconsistentOwnership = gameReducer(initial, {
    type: 'gacha/record-pulls',
    payload: {
      count: 1,
      introAPlusObtained: true,
      introSObtained: false,
      pulls: [{ ...firstGarrick, isNew: false }],
    },
  })

  assert.equal(recorded.gacha.totalSummons, 3)
  assert.equal(recorded.gacha.duplicateCounts.tessa, 1)
  assert.equal(recorded.gacha.duplicateCounts.garrick, 1)
  assert.deepEqual(recorded.gacha.history, [tessaCopy, firstGarrick, garrickCopy])
  assert.equal(recorded.heroes.ownedHeroIds.includes('garrick'), true)
  assert.equal(recorded.heroes.levels.garrick, 1)
  assert.equal(invalid, initial)
  assert.equal(inconsistentOwnership, initial)
})

test('gacha history retains only the latest 50 pulls', () => {
  let state = createInitialGameState()

  for (let start = 1; start <= 55; start += 10) {
    const count = Math.min(10, 56 - start)
    const pulls = Array.from({ length: count }, (_, index) => {
      const pullNumber = start + index
      const rank = pullNumber === 10 || pullNumber === 20 ? 'A' : pullNumber === 25 ? 'S' : 'C'
      return {
        id: pullNumber + '-tessa',
        pullNumber,
        banner: pullNumber <= 25 ? 'Introduction Banner' : 'Permanent Banner',
        heroId: 'tessa',
        name: 'Tessa',
        title: 'Sprout',
        aspect: 'Verdant',
        rank,
        isNew: false,
      }
    })
    state = gameReducer(state, {
      type: 'gacha/record-pulls',
      payload: {
        count,
        introAPlusObtained: state.gacha.introAPlusObtained || pulls.some(pull => ['A', 'S'].includes(pull.rank)),
        introSObtained: state.gacha.introSObtained || pulls.some(pull => pull.rank === 'S'),
        pulls,
      },
    })
  }

  assert.equal(state.gacha.totalSummons, 55)
  assert.equal(state.gacha.history.length, 50)
  assert.equal(Math.min(...state.gacha.history.map(pull => pull.pullNumber)), 6)
  assert.equal(Math.max(...state.gacha.history.map(pull => pull.pullNumber)), 55)
  assert.equal(state.gacha.duplicateCounts.tessa, 55)
})

test('campaign idle rewards require 15 minutes and persist the collection clock', () => {
  const initial = createInitialGameState()
  const startedAt = 1000000
  const state = {
    ...initial,
    campaign: {
      ...initial.campaign,
      idle: { ...initial.campaign.idle, lastCollectedAt: startedAt, aetherPerMinute: 12 },
    },
  }

  const tooEarly = gameReducer(state, {
    type: 'campaign/collect-idle',
    payload: { now: startedAt + 14 * 60 * 1000 },
  })
  assert.equal(tooEarly, state)

  const collected = gameReducer(state, {
    type: 'campaign/collect-idle',
    payload: { now: startedAt + 15 * 60 * 1000 },
  })
  assert.equal(collected.resources.aether, initial.resources.aether + 180)
  assert.equal(collected.campaign.idle.lastCollectedAt, startedAt + 15 * 60 * 1000)

  const duplicate = gameReducer(collected, {
    type: 'campaign/collect-idle',
    payload: { now: startedAt + 15 * 60 * 1000 },
  })
  assert.equal(duplicate, collected)
})

test('campaign clears cannot skip locked stages', () => {
  const initial = createInitialGameState()
  const skipped = gameReducer(initial, { type: 'campaign/clear-stage', payload: 4 })
  const next = gameReducer(initial, { type: 'campaign/clear-stage', payload: 2 })

  assert.equal(skipped, initial)
  assert.deepEqual(next.campaign.clearedStages, [1, 2])
  assert.equal(next.campaign.maxUnlockedStage, 3)
})

test('mailbox claims are idempotent and cannot grant negative resources', () => {
  const initial = createInitialGameState()
  const claimed = gameReducer(initial, {
    type: 'mailbox/claim',
    payload: { messageId: 'reward-a', reward: { resource: 'aether', amount: 50 } },
  })
  const duplicate = gameReducer(claimed, {
    type: 'mailbox/claim',
    payload: { messageId: 'reward-a', reward: { resource: 'aether', amount: 50 } },
  })
  const invalid = gameReducer(initial, {
    type: 'mailbox/claim',
    payload: { messageId: 'bad-reward', reward: { resource: 'aether', amount: -50 } },
  })

  assert.equal(claimed.resources.aether, initial.resources.aether + 50)
  assert.equal(duplicate.resources.aether, claimed.resources.aether)
  assert.equal(invalid, initial)
})

test('quest progress is bounded by its configured goal', () => {
  const initial = createInitialGameState()
  const progressed = gameReducer(initial, {
    type: 'quest/advance',
    payload: { questId: 'daily-gather', goal: 2, initialProgress: 1 },
  })
  const completed = gameReducer(progressed, {
    type: 'quest/advance',
    payload: { questId: 'daily-gather', goal: 2, initialProgress: 1 },
  })

  assert.equal(progressed.quests.progress['daily-gather'], 2)
  assert.equal(completed, progressed)
})

test('workspace normalization retains canonical numeric IDs and rejects malformed or unsafe suffixes', () => {
  const state = normalizeGameState({
    heroes:{ownedHeroIds:['tessa','corin']},
    sanctuary:{buildings:[{buildingId:'conservatory',level:3,workspaces:[
      {id:'conservatory-workspace-10',assignedHeroId:'corin'},
      {id:'conservatory-workspace-2',assignedHeroId:'tessa'},
      {id:'conservatory-workspace-02',assignedHeroId:'corin'},
      {id:'conservatory-workspace-0',assignedHeroId:'corin'},
      {id:'conservatory-workspace-9007199254740992',assignedHeroId:'corin'},
      {id:'conservatory-workspace-2',assignedHeroId:'corin'},
      {id:'conservatory-workspace-2x',assignedHeroId:'corin'},
      {id:'harbour-workspace-2',assignedHeroId:'corin'},
    ]}]},
  })
  const building = state.sanctuary.buildings.find(row=>row.buildingId==='conservatory')
  assert.deepEqual(building.workspaces,[
    {id:'conservatory-workspace-1',assignedHeroId:null},
    {id:'conservatory-workspace-2',assignedHeroId:'tessa'},
    {id:'conservatory-workspace-10',assignedHeroId:'corin'},
  ])
  assert.deepEqual(parseGameSave(serializeGameSave(state)),state)
})

test('imported history retains newest 50 pulls in chronological order even when input is reversed', () => {
  const history=Array.from({length:60},(_,index)=>{
    const pullNumber=index+1
    return {id:pullNumber+'-tessa',pullNumber,banner:pullNumber<=25?'Introduction Banner':'Permanent Banner',heroId:'tessa',name:'Tessa',title:'Seedkeeper',aspect:'Verdant',rank:'C',isNew:false}
  }).reverse()
  const state=normalizeGameState({gacha:{totalSummons:60,history}})
  assert.equal(state.gacha.history.length,50)
  assert.deepEqual(state.gacha.history.map(item=>item.pullNumber),Array.from({length:50},(_,index)=>index+11))
  assert.equal(state.gacha.history.at(-1).banner,'Permanent Banner')
  assert.deepEqual(parseGameSave(serializeGameSave(state)).gacha.history,state.gacha.history)
  assert.equal(history[0].pullNumber,60)
})

test('summoning guarantees reject an invalid fixed-rank pull and incorrect banner atomically', () => {
  const state=createInitialGameState()
  const atNine={...state,gacha:{...state.gacha,totalSummons:9}}
  const pull={id:'10-tessa',pullNumber:10,banner:'Introduction Banner',heroId:'tessa',name:'Tessa',title:'Seedkeeper',aspect:'Verdant',rank:'C',isNew:false}
  const record=(current,item)=>gameReducer(current,{type:'gacha/record-pulls',payload:{count:1,introAPlusObtained:item.rank==='A',introSObtained:false,pulls:[item]}})
  assert.equal(record(atNine,pull),atNine)
  assert.equal(record(atNine,{...pull,rank:'A',banner:'Permanent Banner'}),atNine)
  const valid=record(atNine,{...pull,rank:'A'})
  assert.equal(valid.gacha.totalSummons,10)
  assert.equal(valid.gacha.history.at(-1).rank,'A')
})

test('all five avatar borders can be preview-equipped, saved and removed; invalid IDs are rejected', () => {
  const initial=createInitialGameState()
  assert.equal(initial.profile.avatarBorder,null)
  for(const border of ['verdant','tidal','machine','hollow','radiant']) {
    const next=gameReducer(initial,{type:'profile/set-avatar-border',payload:border})
    assert.equal(next.profile.avatarBorder,border)
    assert.equal(parseGameSave(serializeGameSave(next)).profile.avatarBorder,border)
    assert.equal(gameReducer(next,{type:'profile/set-avatar-border',payload:null}).profile.avatarBorder,null)
  }
  assert.equal(gameReducer(initial,{type:'profile/set-avatar-border',payload:'other'}),initial)
  assert.equal(normalizeGameState({profile:{avatarBorder:'other'}}).profile.avatarBorder,null)
  assert.equal(normalizeGameState({profile:{avatar:'moon'}}).profile.avatarBorder,null)
})
