import test from 'node:test'
import assert from 'node:assert/strict'
import {createInitialGameState} from '../src/game/state/initialGameState.js'
import {parseGameSave,serializeGameSave} from '../src/game/state/saveService.js'
import reduce from '../src/game/state/gameReducer.js'
import {expeditionDefinition,expeditionPackage,normalizeExpeditionPackage,expeditionGearPreview,grantExpeditionGear} from '../src/game/data/expeditionRewards.js'
import {demoHarbourActivities} from '../src/playground/data/demoHarbourActivities.js'
test('nine rank-duration combinations have twelve unique packages each',()=>{
 const rows=demoHarbourActivities.expeditions
 assert.equal(rows.length,108)
 assert.equal(new Set(rows.map(d=>d.id)).size,108)
 for(const [rank,minutes] of [['C',15],['C',30],['C',60],['B',60],['B',90],['B',120],['A',120],['A',240],['S',480]])assert.equal(rows.filter(d=>d.rank===rank&&d.durationSeconds===minutes*60).length,12)
 assert.equal(expeditionDefinition('B-120-aether').rewards[0].quantity,2*expeditionDefinition('60-aether').rewards[0].quantity)
})
test('bonus packages are fixed and malformed bonuses are rejected',()=>{
 const s=createInitialGameState(),d=expeditionDefinition('480-aether')
 const pkg=expeditionPackage(s,d,5,()=>0)
 assert.equal(pkg.bonus[0].quantity,9000)
 assert.deepEqual(normalizeExpeditionPackage(d,pkg),pkg)
 assert.deepEqual(normalizeExpeditionPackage(d,{bonus:[{id:'aether',quantity:999999}]}).bonus,[])
})
test('dispatch spends one energy, survives reload and pays only once',()=>{
 const now=Date.now(),s=createInitialGameState(now)
 const hero=s.heroes.ownedHeroIds.find(id=>!s.sanctuary.buildings.some(b=>b.workspaces.some(w=>w.assignedHeroId===id)))
 assert.ok(hero)
 const dispatched=reduce(s,{type:'expedition/dispatch',payload:{expeditionId:'15-aether',heroIds:[hero],now}})
 assert.equal(dispatched.resources.expeditionEnergy,s.resources.expeditionEnergy-1)
 const restored=parseGameSave(serializeGameSave(dispatched)),entry=restored.expeditions[0]
 assert.deepEqual(entry.rewardPackage,dispatched.expeditions[0].rewardPackage)
 const claim={type:'expedition/claim-preview',payload:{id:entry.id,now:entry.readyAt}}
 const paid=reduce(restored,claim)
 assert.equal(paid.resources.aether-restored.resources.aether,300+(entry.rewardPackage.bonus[0]?.quantity??0))
 assert.equal(paid.equipment.instances.length,restored.equipment.instances.length+1)
 assert.equal(paid.equipment.instances.at(-1).rarity,'Common')
 assert.equal(paid.expeditions.length,0)
 assert.equal(reduce(paid,claim).resources.aether,paid.resources.aether)
})

test('all expedition ranks grant deterministic equipment matching the reveal',()=>{
 const s=createInitialGameState()
 for(const [minutes,rank,rarity] of [[15,'C','Common'],[60,'B','Common'],[120,'A','Uncommon'],[480,'S','Uncommon']]){
  const d=expeditionDefinition(minutes+'-aether'),id=d.id+':123:hero'
  assert.equal(d.rank,rank)
  const preview=expeditionGearPreview(d,id),paid=grantExpeditionGear(s,d,id)
  assert.equal(preview.rarity,rarity)
  assert.equal(paid.equipment.instances.at(-1).definitionId,preview.definitionId)
  assert.equal(paid.equipment.instances.at(-1).rarity,rarity)
  assert.deepEqual(grantExpeditionGear(s,d,id),paid)
 }
})
