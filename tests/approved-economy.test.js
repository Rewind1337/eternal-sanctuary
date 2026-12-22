import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingUpgradeRequirements } from '../src/game/data/prototypeEconomy.js'
import { craftingCost, craftingLevel } from '../src/game/data/equipment.js'
test('building supplies grow linearly to a total of 450',()=>{
 assert.equal(Array.from({length:9},(_,i)=>buildingUpgradeRequirements(i+1).buildingSupplies).reduce((a,b)=>a+b,0),450)
 assert.equal(buildingUpgradeRequirements(10),null)
})
test('crafting uses highest cleared chapter, not selected chapter',()=>{
 assert.equal(craftingLevel({campaign:{selectedChapter:9,clearedByChapter:{2:[1],5:[3],9:[]}}}),5)
 assert.equal(craftingLevel({campaign:{clearedStages:[]}}),1)
})
test('rare crafting multiplies currency by ten and materials by five',()=>{
 const common=craftingCost({baseRarity:'Common',slot:'Weapon'},5)
 const rare=craftingCost({baseRarity:'Rare',slot:'Weapon'},5)
 assert.equal(rare.aether,common.aether*10)
 for(const key of Object.keys(common).filter(k=>k!=='aether'))assert.equal(rare[key],common[key]*5)
})
