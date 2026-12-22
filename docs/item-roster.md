# Eternal Sanctuary — Equipment roster

Approved system decisions, 2026-12-22. All numerical values and the additional 18 names are provisional for testing, not final balance. This document supersedes the nine sample equipment concepts for future equipment implementation; existing demo UI remains until migration.

## Rules
Four slots: Weapon, Armour, Accessory, Relic. Strict match to the hero's primary attribute (not highest current stat); no Aspect, rank or hero-level restriction. Equipment never changes skill kits or combat artwork. 36 definitions, 12 per attribute; two weapons per each of nine weapon archetypes. All definitions support Common, Uncommon, Rare, Epic, Legendary. No starting equipment; unlock early in campaign. No unique passives, refinement or enhancement transfer initially.

## Definitions
### Power

| ID | Name | Slot | Type | Main stat | Set |
|---|---|---|---|---|---|
| ironwake | Ironwake | Weapon | Greatsword | power |Iron Vanguard |
| mountaincleaver | Mountaincleaver | Weapon | Greatsword | power |Wildbreaker |
| bastionbreaker | Bastionbreaker | Weapon | Warhammer | power |Iron Vanguard |
| earthshaker | Earthshaker | Weapon | Warhammer | power |Wildbreaker |
| bloodthorn | Bloodthorn | Weapon | Battleaxe | power |Iron Vanguard |
| ironfang | Ironfang | Weapon | Battleaxe | power |Wildbreaker |
| wardens-carapace | Warden's Carapace | Armour | Plate Armour | defence | Iron Vanguard |
| ironroot-bulwark | Ironroot Bulwark | Armour | Plate Armour | health | Wildbreaker |
| titans-signet | Titan's Signet | Accessory | Signet | criticalDamage | Iron Vanguard |
| vanguards-crest | Vanguard's Crest | Accessory | Signet | criticalChance | Wildbreaker |
| oathstone | Oathstone | Relic | Totem | effectResistance | Iron Vanguard |
| heart-of-the-colossus | Heart of the Colossus | Relic | Totem | health | Wildbreaker |

### Magic

| ID | Name | Slot | Type | Main stat | Set |
|---|---|---|---|---|---|
| astral-conduit | Astral Conduit | Weapon | Staff | magic |Astral Covenant |
| starweaver | Starweaver | Weapon | Staff | magic |Echo Circle |
| codex-of-echoes | Codex of Echoes | Weapon | Grimoire | magic |Astral Covenant |
| tome-of-the-unseen | Tome of the Unseen | Weapon | Grimoire | magic |Echo Circle |
| soulglass | Soulglass | Weapon | Catalyst | magic |Astral Covenant |
| aether-prism | Aether Prism | Weapon | Catalyst | magic |Echo Circle |
| veilwoven-mantle | Veilwoven Mantle | Armour | Enchanted Robes | defence | Astral Covenant |
| moonthread-vestment | Moonthread Vestment | Armour | Enchanted Robes | health | Echo Circle |
| aetherheart | Aetherheart | Accessory | Amulet | effectAccuracy | Astral Covenant |
| astral-pendant | Astral Pendant | Accessory | Amulet | criticalDamage | Echo Circle |
| seal-of-resonance | Seal of Resonance | Relic | Arcane Seal | effectResistance | Astral Covenant |
| everlight-sigil | Everlight Sigil | Relic | Arcane Seal | lifeLeech | Echo Circle |

### Focus

| ID | Name | Slot | Type | Main stat | Set |
|---|---|---|---|---|---|
| windpiercer | Windpiercer | Weapon | Bow | focus |Windrunner |
| horizons-reach | Horizon's Reach | Weapon | Bow | focus |Silent Trail |
| twin-whispers | Twin Whispers | Weapon | Daggers | focus |Windrunner |
| silent-fangs | Silent Fangs | Weapon | Daggers | focus |Silent Trail |
| dawnneedle | Dawnneedle | Weapon | Spear | focus |Windrunner |
| stormpoint | Stormpoint | Weapon | Spear | focus |Silent Trail |
| wayfarers-vest | Wayfarer's Vest | Armour | Light Armour | health | Windrunner |
| windwoven-guard | Windwoven Guard | Armour | Light Armour | defence | Silent Trail |
| silverthread | Silverthread | Accessory | Bracelet | criticalChance | Windrunner |
| swiftbind | Swiftbind | Accessory | Bracelet | speed | Silent Trail |
| pathfinders-eye | Pathfinder's Eye | Relic | Talisman | effectAccuracy | Windrunner |
| wanderers-compass | Wanderer's Compass | Relic | Talisman | effectResistance | Silent Trail |

Each definition has a fixed main stat, stable ID, required attribute, slot, type, set ID and sprite equipment:<id>. Each owned instance has a unique ID, definition ID, rarity, item level, enhancement level, secondary rolls, enhancement investment ledger, lock flag and optional equipped hero ID. One item per slot; one owner per instance. Unlimited inventory. Equip/unequip free outside combat; moving from another hero requires confirmation. Locked or equipped items cannot be dismantled. All transactions atomic, validated against owned heroes and inventory; combat snapshots derived stats at entry.

## Provisional numerical model
Item level 1–180 independent of hero level, determined by encounter level or unlocked crafting tier. No minimum hero level. Item level factor L=1+0.02*(itemLevel-1). Rarity factors Common 1, Uncommon 1.15, Rare 1.3, Epic 1.5, Legendary 1.75. Enhancement +0–15, guaranteed, main stat factor 1+0.06*enhancement. Main stat = base * L * rarity factor * enhancement factor, except Speed and rate stats use sqrt(L) rather than L. Keep fractional precision internally. Base main stats: primary 6, health 100, defence 6, speed 2, critical chance 2 percentage points, critical damage 4 points, effect accuracy/resistance 3 points, life leech 2 points. Equipment Speed contribution capped at +20 total and rate stats retain engine limits. Apply flat equipment bonuses after hero progression, before temporary combat modifiers. No new combat stat types.

Secondary pool: power, magic, focus, health, defence, speed, critical chance, critical damage, effect accuracy, effect resistance, life leech. Exclude main stat, no duplicate secondary stat. Initial secondary counts 0/1/2/3/4 by rarity. At +3/6/9/12/15 unlock one missing stat until four, then improve one uniformly chosen existing stat. Each roll uses 40% of the corresponding main-stat base times rarity and level factor (sqrt level for rate/Speed), random uniform multiplier 0.8–1.2; upgrades add one new roll of that stat. Weapon archetype preferred pool has double selection weight: greatsword primary stats/critical damage; warhammer health/defence; battleaxe critical chance/life leech; staff magic/critical damage; grimoire accuracy/resistance; catalyst health/life leech; bow critical chance/damage; daggers speed/critical chance; spear focus/accuracy. All other eligible stats weight one. Non-weapons uniform. Same budget across archetypes.

## Sets
Six sets, two per attribute, each containing three alternative weapons and one item per other slot (six definitions per set). Only equipped distinct slots count. Two pieces: +5% required primary stat (hero-derived stat before equipment); four pieces: additional +5% Health and +5% Defence on same basis. Cumulative, no unique effects. Provisional identical budgets for all sets.

## Acquisition and economy
Campaign: every successful stage has one independent 10% equipment drop roll; first and repeat clears eligible, no drop on defeat. Rarity weights 65/23/9/2.5/0.5%. Boss reward claims: 50% drop chance, weights 25/35/25/12/3%. Uniform eligible definition selection, no Aspect restriction. Forge chooses definition and unlocked item level (not exceeding highest cleared encounter level, minimum 1); rarity weights 50/30/15/4/1%. Proposed dedicated materials: Equipment Alloy (weapons/armour), Enchanted Fibre (accessories/relics), both placeholder names. Craft cost ceil(500*L) Aether and ceil(5*L) relevant material. Material rewards provisional: 1 random material per campaign victory, 5 per eligible Boss reward claim. Forge unlock proposed after chapter 1 stage 3.

Enhance from +n-1 to +n: ceil(100*n*L*rarityFactor) Aether and ceil(n*L*rarityFactor) Dust. Dust tiers: +1–3 tier1, +4–7 tier2, +8–11 tier3, +12–15 tier4. No failure. Dismantle yields ceil(2*L*rarityFactor) tier1 Dust plus floor(50% of actual invested Dust per tier), no Aether refund. Preserve investment ledger and rolls across saves; never reroll on load. All random generation should use injectable RNG for tests.

## Artwork
36 distinct 256x256 transparent sprites, filename <id>.webp, one design shared across rarities and levels. Use existing equipment master stylesheet and global negative prompt. Two variants per archetype must have visibly distinct silhouettes/materials, no rarity frames, labels or baked effects. No artwork generated yet. Individual detailed art prompts remain to be authored before generation.

## Balance and implementation gates
Starter full set target roughly 20–30% combat strength, fully enhanced high-rarity endgame gear comparable to hero progression. These are targets, not verified outcomes. Simulate representative heroes at levels 1, 40, 100, 180 and compare damage, survival, healing, speed and reaction rates. Verify all 36 definitions, eligibility, set counts, RNG, costs, refunds, save roundtrip and combat snapshot behavior. Runtime implementation and UI migration are pending.
