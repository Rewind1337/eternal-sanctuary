// Canonical static equipment catalogue — keep in sync with docs/item-roster.md.
// This module is data and eligibility helpers only. Combat effects, inventory
// transactions, rarity purchases and UI integration live in equipment.js and shared components.

export const equipmentRarityOrder = Object.freeze(["Common", "Uncommon", "Rare", "Epic", "Legendary"])

export const equipmentRarities = Object.freeze({
  Common: Object.freeze({ factor: 1, initialSecondaryCount: 0 }),
  Uncommon: Object.freeze({ factor: 1.15, initialSecondaryCount: 1 }),
  Rare: Object.freeze({ factor: 1.3, initialSecondaryCount: 2 }),
  Epic: Object.freeze({ factor: 1.5, initialSecondaryCount: 3 }),
  Legendary: Object.freeze({ factor: 1.75, initialSecondaryCount: 4 }),
})

export const equipmentFamilies = Object.freeze({
  starter: Object.freeze({ baseRarity: "Common", maxRarity: "Epic", rarities: Object.freeze(["Common", "Uncommon", "Rare", "Epic"]) }),
  named: Object.freeze({ baseRarity: "Rare", maxRarity: "Legendary", rarities: Object.freeze(["Rare", "Epic", "Legendary"]) }),
})

// Percentages, before Effect Accuracy/Resistance when applicable.
export const namedWeaponProcChanceByRarity = Object.freeze({ Rare: 50, Epic: 60, Legendary: 70 })

// Shared stat budgets: identical for starter and named equipment.
export const equipmentMainStatBase = Object.freeze({
  power: 6, magic: 6, focus: 6, health: 100, defence: 6, speed: 2,
  criticalRate: 2, criticalDamage: 4, effectAccuracy: 3, effectResistance: 3, lifeLeech: 2,
})

export const equipmentSets = Object.freeze({
  "iron-vanguard": Object.freeze({ name: "Iron Vanguard", primary: "Power", twoPiecePrimaryPercent: 5, fourPieceHealthPercent: 5, fourPieceDefencePercent: 5 }),
  "wildbreaker": Object.freeze({ name: "Wildbreaker", primary: "Power", twoPiecePrimaryPercent: 5, fourPieceHealthPercent: 5, fourPieceDefencePercent: 5 }),
  "astral-covenant": Object.freeze({ name: "Astral Covenant", primary: "Magic", twoPiecePrimaryPercent: 5, fourPieceHealthPercent: 5, fourPieceDefencePercent: 5 }),
  "echo-circle": Object.freeze({ name: "Echo Circle", primary: "Magic", twoPiecePrimaryPercent: 5, fourPieceHealthPercent: 5, fourPieceDefencePercent: 5 }),
  "windrunner": Object.freeze({ name: "Windrunner", primary: "Focus", twoPiecePrimaryPercent: 5, fourPieceHealthPercent: 5, fourPieceDefencePercent: 5 }),
  "silent-trail": Object.freeze({ name: "Silent Trail", primary: "Focus", twoPiecePrimaryPercent: 5, fourPieceHealthPercent: 5, fourPieceDefencePercent: 5 }),
})

// Effect descriptors for the shared engine resolver.
// No proc handlers or additional RNG are executed by this data module.
export const equipmentWeaponEffects = Object.freeze({
  "ironwake": Object.freeze({ name: "Rending Edge", trigger: "direct-skill-damage", target: "damaged-enemy", chanceMode: "status-adjusted", payload: Object.freeze({"type":"apply-status","statusId":"Soaked","turns":1}) }),
  "mountaincleaver": Object.freeze({ name: "Stonebreak", trigger: "direct-skill-damage", target: "damaged-enemy", chanceMode: "fixed", payload: Object.freeze({"type":"bonus-damage","scaling":"Power","coefficient":30,"canCrit":false}) }),
  "bastionbreaker": Object.freeze({ name: "Disrupting Blow", trigger: "direct-skill-damage", target: "damaged-enemy", chanceMode: "status-adjusted", payload: Object.freeze({"type":"apply-status","statusId":"Jammed","turns":1}) }),
  "earthshaker": Object.freeze({ name: "Earthen Guard", trigger: "direct-skill-damage", target: "self", chanceMode: "fixed", payload: Object.freeze({"type":"shield","maxHealthPercent":6}) }),
  "bloodthorn": Object.freeze({ name: "Bloodletting", trigger: "direct-skill-damage", target: "damaged-enemy", chanceMode: "fixed", payload: Object.freeze({"type":"apply-status","statusId":"Bleed","turns":1}) }),
  "ironfang": Object.freeze({ name: "Ravenous Edge", trigger: "direct-skill-damage", target: "self", chanceMode: "fixed", payload: Object.freeze({"type":"heal","directHealthDamagePercent":25,"capMaxHealthPercent":5}) }),
  "astral-conduit": Object.freeze({ name: "Astral Mark", trigger: "direct-skill-damage", target: "damaged-enemy", chanceMode: "status-adjusted", payload: Object.freeze({"type":"apply-status","statusId":"Soulmarked","turns":1}) }),
  "starweaver": Object.freeze({ name: "Starlit Charge", trigger: "direct-skill-damage", target: "self", chanceMode: "fixed", payload: Object.freeze({"type":"gauge-gain","amount":10}) }),
  "codex-of-echoes": Object.freeze({ name: "Resonant Curse", trigger: "direct-skill-damage", target: "damaged-enemy", chanceMode: "status-adjusted", payload: Object.freeze({"type":"apply-status","statusId":"Unravelled","turns":1}) }),
  "tome-of-the-unseen": Object.freeze({ name: "Unbinding", trigger: "direct-skill-damage", target: "damaged-enemy", chanceMode: "fixed", payload: Object.freeze({"type":"remove-buff","count":1}) }),
  "soulglass": Object.freeze({ name: "Soul Mending", trigger: "direct-skill-damage", target: "lowest-health-ally", chanceMode: "fixed", payload: Object.freeze({"type":"heal","scaling":"Magic","coefficient":30}) }),
  "aether-prism": Object.freeze({ name: "Prismatic Purge", trigger: "direct-skill-damage", target: "self", chanceMode: "fixed", payload: Object.freeze({"type":"cleanse","count":1}) }),
  "windpiercer": Object.freeze({ name: "Pinning Shot", trigger: "direct-skill-damage", target: "damaged-enemy", chanceMode: "status-adjusted", payload: Object.freeze({"type":"apply-status","statusId":"Rooted","turns":1}) }),
  "horizons-reach": Object.freeze({ name: "Interrupted Momentum", trigger: "direct-skill-damage", target: "damaged-enemy", chanceMode: "fixed", payload: Object.freeze({"type":"gauge-remove","amount":10}) }),
  "twin-whispers": Object.freeze({ name: "Twin Tempo", trigger: "direct-skill-damage", target: "self", chanceMode: "fixed", payload: Object.freeze({"type":"stat-modifier","stat":"criticalRate","percentagePoints":10,"turns":1,"duration":"next-action"}) }),
  "silent-fangs": Object.freeze({ name: "Disorienting Cut", trigger: "direct-skill-damage", target: "damaged-enemy", chanceMode: "status-adjusted", payload: Object.freeze({"type":"stat-modifier","stat":"effectAccuracy","percentagePoints":-10,"turns":1}) }),
  "dawnneedle": Object.freeze({ name: "Dawnward", trigger: "direct-skill-damage", target: "lowest-health-ally", chanceMode: "fixed", payload: Object.freeze({"type":"shield","maxHealthPercent":5}) }),
  "stormpoint": Object.freeze({ name: "Conductive Strike", trigger: "direct-skill-damage", target: "other-living-allies", chanceMode: "fixed", payload: Object.freeze({"type":"gauge-gain","amount":5}) }),
})

function makeDefinition(id, name, primary, slot, type, mainStat, family, setId, weaponEffectId) {
  const { baseRarity, maxRarity } = equipmentFamilies[family]
  return Object.freeze({ id, name, primary, slot, type, mainStat, family, baseRarity, maxRarity, setId, weaponEffectId, spriteId: `equipment:${id}`, spriteFile: `src/assets/equipment/${id}.webp` })
}

export const equipmentRoster = Object.freeze([
  // Named: 36 items, Rare -> Epic -> Legendary.
  makeDefinition("ironwake", "Ironwake", "Power", "Weapon", "Greatsword", "power", "named", "iron-vanguard", "ironwake"),
  makeDefinition("mountaincleaver", "Mountaincleaver", "Power", "Weapon", "Greatsword", "power", "named", "wildbreaker", "mountaincleaver"),
  makeDefinition("bastionbreaker", "Bastionbreaker", "Power", "Weapon", "Warhammer", "power", "named", "iron-vanguard", "bastionbreaker"),
  makeDefinition("earthshaker", "Earthshaker", "Power", "Weapon", "Warhammer", "power", "named", "wildbreaker", "earthshaker"),
  makeDefinition("bloodthorn", "Bloodthorn", "Power", "Weapon", "Battleaxe", "power", "named", "iron-vanguard", "bloodthorn"),
  makeDefinition("ironfang", "Ironfang", "Power", "Weapon", "Battleaxe", "power", "named", "wildbreaker", "ironfang"),
  makeDefinition("wardens-carapace", "Warden's Carapace", "Power", "Armour", "Plate Armour", "defence", "named", "iron-vanguard", null),
  makeDefinition("ironroot-bulwark", "Ironroot Bulwark", "Power", "Armour", "Plate Armour", "health", "named", "wildbreaker", null),
  makeDefinition("titans-signet", "Titan's Signet", "Power", "Accessory", "Signet", "criticalDamage", "named", "iron-vanguard", null),
  makeDefinition("vanguards-crest", "Vanguard's Crest", "Power", "Accessory", "Signet", "criticalRate", "named", "wildbreaker", null),
  makeDefinition("oathstone", "Oathstone", "Power", "Relic", "Totem", "effectResistance", "named", "iron-vanguard", null),
  makeDefinition("heart-of-the-colossus", "Heart of the Colossus", "Power", "Relic", "Totem", "health", "named", "wildbreaker", null),
  makeDefinition("astral-conduit", "Astral Conduit", "Magic", "Weapon", "Staff", "magic", "named", "astral-covenant", "astral-conduit"),
  makeDefinition("starweaver", "Starweaver", "Magic", "Weapon", "Staff", "magic", "named", "echo-circle", "starweaver"),
  makeDefinition("codex-of-echoes", "Codex of Echoes", "Magic", "Weapon", "Grimoire", "magic", "named", "astral-covenant", "codex-of-echoes"),
  makeDefinition("tome-of-the-unseen", "Tome of the Unseen", "Magic", "Weapon", "Grimoire", "magic", "named", "echo-circle", "tome-of-the-unseen"),
  makeDefinition("soulglass", "Soulglass", "Magic", "Weapon", "Catalyst", "magic", "named", "astral-covenant", "soulglass"),
  makeDefinition("aether-prism", "Aether Prism", "Magic", "Weapon", "Catalyst", "magic", "named", "echo-circle", "aether-prism"),
  makeDefinition("veilwoven-mantle", "Veilwoven Mantle", "Magic", "Armour", "Enchanted Robes", "defence", "named", "astral-covenant", null),
  makeDefinition("moonthread-vestment", "Moonthread Vestment", "Magic", "Armour", "Enchanted Robes", "health", "named", "echo-circle", null),
  makeDefinition("aetherheart", "Aetherheart", "Magic", "Accessory", "Amulet", "effectAccuracy", "named", "astral-covenant", null),
  makeDefinition("astral-pendant", "Astral Pendant", "Magic", "Accessory", "Amulet", "criticalDamage", "named", "echo-circle", null),
  makeDefinition("seal-of-resonance", "Seal of Resonance", "Magic", "Relic", "Arcane Seal", "effectResistance", "named", "astral-covenant", null),
  makeDefinition("everlight-sigil", "Everlight Sigil", "Magic", "Relic", "Arcane Seal", "lifeLeech", "named", "echo-circle", null),
  makeDefinition("windpiercer", "Windpiercer", "Focus", "Weapon", "Bow", "focus", "named", "windrunner", "windpiercer"),
  makeDefinition("horizons-reach", "Horizon's Reach", "Focus", "Weapon", "Bow", "focus", "named", "silent-trail", "horizons-reach"),
  makeDefinition("twin-whispers", "Twin Whispers", "Focus", "Weapon", "Daggers", "focus", "named", "windrunner", "twin-whispers"),
  makeDefinition("silent-fangs", "Silent Fangs", "Focus", "Weapon", "Daggers", "focus", "named", "silent-trail", "silent-fangs"),
  makeDefinition("dawnneedle", "Dawnneedle", "Focus", "Weapon", "Spear", "focus", "named", "windrunner", "dawnneedle"),
  makeDefinition("stormpoint", "Stormpoint", "Focus", "Weapon", "Spear", "focus", "named", "silent-trail", "stormpoint"),
  makeDefinition("wayfarers-vest", "Wayfarer's Vest", "Focus", "Armour", "Light Armour", "health", "named", "windrunner", null),
  makeDefinition("windwoven-guard", "Windwoven Guard", "Focus", "Armour", "Light Armour", "defence", "named", "silent-trail", null),
  makeDefinition("silverthread", "Silverthread", "Focus", "Accessory", "Bracelet", "criticalRate", "named", "windrunner", null),
  makeDefinition("swiftbind", "Swiftbind", "Focus", "Accessory", "Bracelet", "speed", "named", "silent-trail", null),
  makeDefinition("pathfinders-eye", "Pathfinder's Eye", "Focus", "Relic", "Talisman", "effectAccuracy", "named", "windrunner", null),
  makeDefinition("wanderers-compass", "Wanderer's Compass", "Focus", "Relic", "Talisman", "effectResistance", "named", "silent-trail", null),
  // Starter: 18 items, Common -> Uncommon -> Rare -> Epic.
  makeDefinition("militia-greatsword", "Militia Greatsword", "Power", "Weapon", "Greatsword", "power", "starter", null, null),
  makeDefinition("smiths-maul", "Smith's Maul", "Power", "Weapon", "Warhammer", "power", "starter", null, null),
  makeDefinition("woodcutters-axe", "Woodcutter's Axe", "Power", "Weapon", "Battleaxe", "power", "starter", null, null),
  makeDefinition("recruits-cuirass", "Recruit's Cuirass", "Power", "Armour", "Plate Armour", "defence", "starter", null, null),
  makeDefinition("iron-band", "Iron Band", "Power", "Accessory", "Signet", "criticalRate", "starter", null, null),
  makeDefinition("roughstone-totem", "Roughstone Totem", "Power", "Relic", "Totem", "health", "starter", null, null),
  makeDefinition("apprentice-staff", "Apprentice Staff", "Magic", "Weapon", "Staff", "magic", "starter", null, null),
  makeDefinition("field-grimoire", "Field Grimoire", "Magic", "Weapon", "Grimoire", "magic", "starter", null, null),
  makeDefinition("quartz-focus", "Quartz Focus", "Magic", "Weapon", "Catalyst", "magic", "starter", null, null),
  makeDefinition("apprentice-robe", "Apprentice Robe", "Magic", "Armour", "Enchanted Robes", "health", "starter", null, null),
  makeDefinition("copper-amulet", "Copper Amulet", "Magic", "Accessory", "Amulet", "effectAccuracy", "starter", null, null),
  makeDefinition("etched-seal", "Etched Seal", "Magic", "Relic", "Arcane Seal", "effectResistance", "starter", null, null),
  makeDefinition("hunters-bow", "Hunter's Bow", "Focus", "Weapon", "Bow", "focus", "starter", null, null),
  makeDefinition("scouting-daggers", "Scouting Daggers", "Focus", "Weapon", "Daggers", "focus", "starter", null, null),
  makeDefinition("watchmans-spear", "Watchman's Spear", "Focus", "Weapon", "Spear", "focus", "starter", null, null),
  makeDefinition("scouts-jerkin", "Scout's Jerkin", "Focus", "Armour", "Light Armour", "health", "starter", null, null),
  makeDefinition("braided-wristband", "Braided Wristband", "Focus", "Accessory", "Bracelet", "speed", "starter", null, null),
  makeDefinition("trail-talisman", "Trail Talisman", "Focus", "Relic", "Talisman", "effectAccuracy", "starter", null, null),
])

export const equipmentById = Object.freeze(Object.fromEntries(equipmentRoster.map(definition => [definition.id, definition])))

export function isEquipmentRarityAllowed(id, rarity) {
  const definition = equipmentById[id]
  return Boolean(definition && equipmentFamilies[definition.family]?.rarities.includes(rarity))
}

export function getNextEquipmentRarity(id, rarity) {
  if (!isEquipmentRarityAllowed(id, rarity)) return null
  const allowed = equipmentFamilies[equipmentById[id].family].rarities
  return allowed[allowed.indexOf(rarity) + 1] ?? null
}

export function getEquipmentWeaponProcChance(id, rarity) {
  const definition = equipmentById[id]
  if (!definition?.weaponEffectId || !isEquipmentRarityAllowed(id, rarity)) return null
  return namedWeaponProcChanceByRarity[rarity] ?? null
}
