import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingResourceBalances } from '../src/playground/data/buildingResourceBalances.js'
import { createInitialGameState } from '../src/game/state/initialGameState.js'

test('building resource strip preserves Forge balances and uses canonical resource art',()=>{
 const state=createInitialGameState(0)
 const rows=buildingResourceBalances('forge',state.resources)
 assert.deepEqual(rows.map(row=>row.key),['aether','temperingDust','temperingDust2','temperingDust3','temperingDust4','equipmentAlloy','enchantedFibre'])
 for(const row of rows){
  assert.equal(row.amount,state.resources[row.key])
  assert.ok(row.sprite.startsWith('resources:'))
  assert.ok(row.name)
 }
 assert.deepEqual(buildingResourceBalances('shrine',state.resources),[{key:'remembranceSigil',name:'Remembrance Sigils',sprite:'resources:remembrance-sigil',amount:18}])
 assert.deepEqual(buildingResourceBalances('trading-post',state.resources).map(row=>row.key),['aether','starseal'])
 assert.deepEqual(buildingResourceBalances('grand-archive',state.resources),[])
})
test('companion preview feed balance can be zero without mutating inventory',()=>{
 const resources=Object.freeze({companionFeed:340})
 assert.equal(buildingResourceBalances('spirit-sanctuary',resources,{companionFeed:0})[0].amount,0)
 assert.equal(buildingResourceBalances('spirit-sanctuary',resources)[0].amount,340)
 assert.equal(buildingResourceBalances('shrine',{})[0].amount,0)
})
