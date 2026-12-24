import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
const now = Date.parse('2026-12-27T23:59:59.999Z')


import {energyInterval,regenerateEnergy} from '../src/game/data/expeditionEnergy.js'
test('Lighthouse accrues energy at interval boundaries and caps offline storage',()=>{
 const s=createInitialGameState(now), interval=energyInterval(s)
 assert.equal(regenerateEnergy(s,now+interval-1),s)
 assert.equal(regenerateEnergy(s,now+interval+1).resources.expeditionEnergy,9)
 const full=regenerateEnergy(s,now+86400000)
 assert.equal(full.resources.expeditionEnergy,10)
 assert.equal(full.energyUpdatedAt,now+86400000)
 assert.equal(regenerateEnergy(full,now),full)
})
