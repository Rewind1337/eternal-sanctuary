import test from "node:test"
import assert from "node:assert/strict"
import {
  equipmentRoster, equipmentById, equipmentFamilies, equipmentRarities,
  equipmentSets, equipmentMainStatBase, equipmentWeaponEffects,
  getEquipmentWeaponProcChance, getNextEquipmentRarity, isEquipmentRarityAllowed,
} from "../src/game/data/equipmentRoster.js"

test("54 unique canonical definitions, split 36 named / 18 starter", () => {
  assert.equal(equipmentRoster.length, 54)
  assert.equal(Object.keys(equipmentById).length, 54)
  for (const primary of ["Power", "Magic", "Focus"]) {
    for (const [family, multiplier] of [["named", 2], ["starter", 1]]) {
      const defs = equipmentRoster.filter(item => item.primary === primary && item.family === family)
      assert.equal(defs.length, 6 * multiplier)
      for (const [slot, expected] of [["Weapon", 3], ["Armour", 1], ["Accessory", 1], ["Relic", 1]]) {
        assert.equal(defs.filter(item => item.slot === slot).length, expected * multiplier)
      }
      const weapons = defs.filter(item => item.slot === "Weapon")
      const types = new Set(weapons.map(item => item.type))
      assert.equal(types.size, 3)
      for (const type of types) assert.equal(weapons.filter(item => item.type === type).length, multiplier)
    }
  }
  for (const item of equipmentRoster) {
    assert.ok(Object.hasOwn(equipmentMainStatBase, item.mainStat))
    assert.equal(item.spriteFile, `src/assets/equipment/${item.id}.webp`)
    assert.equal(item.spriteId, `equipment:${item.id}`)
    if (item.slot === "Weapon") assert.equal(item.mainStat, item.primary.toLowerCase())
  }
})

test("families advance one rarity at a time and cannot cross their caps", () => {
  for (const item of equipmentRoster) {
    const expected = item.family === "starter" ? ["Common", "Uncommon", "Rare", "Epic"] : ["Rare", "Epic", "Legendary"]
    assert.deepEqual(equipmentFamilies[item.family].rarities, expected)
    assert.equal(item.baseRarity, expected[0])
    assert.equal(item.maxRarity, expected.at(-1))
    for (const rarity of Object.keys(equipmentRarities)) {
      const idx = expected.indexOf(rarity)
      assert.equal(isEquipmentRarityAllowed(item.id, rarity), idx >= 0)
      assert.equal(getNextEquipmentRarity(item.id, rarity), idx < 0 ? null : expected[idx + 1] ?? null)
    }
  }
  assert.equal(getNextEquipmentRarity("unknown", "Rare"), null)
})

test("named sets and 50/60/70 weapon proc data are exclusive to named items", () => {
  const effects = new Set()
  for (const item of equipmentRoster) {
    if (item.family === "starter") {
      assert.equal(item.setId, null)
      assert.equal(item.weaponEffectId, null)
      for (const rarity of Object.keys(equipmentRarities)) assert.equal(getEquipmentWeaponProcChance(item.id, rarity), null)
      continue
    }
    assert.ok(equipmentSets[item.setId])
    assert.equal(equipmentSets[item.setId].primary, item.primary)
    if (item.slot !== "Weapon") {
      assert.equal(item.weaponEffectId, null)
      assert.equal(getEquipmentWeaponProcChance(item.id, "Legendary"), null)
      continue
    }
    const effect = equipmentWeaponEffects[item.weaponEffectId]
    assert.ok(effect?.payload)
    assert.equal(effect.trigger, "direct-skill-damage")
    effects.add(item.weaponEffectId)
    assert.equal(getEquipmentWeaponProcChance(item.id, "Common"), null)
    assert.equal(getEquipmentWeaponProcChance(item.id, "Uncommon"), null)
    assert.equal(getEquipmentWeaponProcChance(item.id, "Rare"), 50)
    assert.equal(getEquipmentWeaponProcChance(item.id, "Epic"), 60)
    assert.equal(getEquipmentWeaponProcChance(item.id, "Legendary"), 70)
  }
  assert.equal(effects.size, 18)
  assert.equal(Object.keys(equipmentWeaponEffects).length, 18)
  assert.equal(Object.keys(equipmentSets).length, 6)
  for (const setId of Object.keys(equipmentSets)) {
    const pieces = equipmentRoster.filter(item => item.setId === setId)
    assert.equal(pieces.length, 6)
    assert.equal(pieces.filter(item => item.slot === "Weapon").length, 3)
    assert.equal(new Set(pieces.map(item => item.slot)).size, 4)
  }
})

test("one shared rarity/stat budget for both families", () => {
  assert.deepEqual(Object.values(equipmentRarities).map(tier => tier.factor), [1, 1.15, 1.3, 1.5, 1.75])
  assert.deepEqual(Object.values(equipmentRarities).map(tier => tier.initialSecondaryCount), [0, 1, 2, 3, 4])
  assert.equal(equipmentWeaponEffects.bloodthorn.chanceMode, "fixed")
  assert.equal(equipmentWeaponEffects.bloodthorn.payload.statusId, "Bleed")
  assert.equal(equipmentWeaponEffects.ironwake.chanceMode, "status-adjusted")
})
