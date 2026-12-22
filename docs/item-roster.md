# Eternal Sanctuary — Equipment roster

Approved system decisions, 2026-12-22. All numerical values, the additional 18 names and the initial unique weapon effect values are provisional for testing, not final balance. The 2026-12-22 weapon effect decision supersedes the earlier deferral of unique equipment passives. This document supersedes the nine sample equipment concepts for future equipment implementation; existing demo UI remains until migration.

## Rules
Four slots: Weapon, Armour, Accessory, Relic. Strict match to the hero's primary attribute (not highest current stat); no Aspect, rank or hero-level restriction. Equipment does not replace a hero's authored skill kit or combat artwork; a weapon adds its own automatic passive. 36 definitions, 12 per attribute; two weapons per each of nine weapon archetypes. All definitions support Common, Uncommon, Rare, Epic, Legendary. No starting equipment; unlock early in campaign. Each weapon has one fixed unique triggered effect. Armour, Accessories and Relics remain stat-based; refinement and enhancement transfer are deferred.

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

Each definition has a fixed main stat, stable ID, required attribute, slot, type, set ID and sprite equipment:<id>; Weapon definitions additionally have a fixed data-driven effect ID (the weapon ID), name, trigger, chance, target and payload. Each owned instance has a unique ID, definition ID, rarity, item level, enhancement level, secondary rolls, enhancement investment ledger, lock flag and optional equipped hero ID. One item per slot; one owner per instance. Unlimited inventory. Equip/unequip free outside combat; moving from another hero requires confirmation. Locked or equipped items cannot be dismantled. All transactions atomic, validated against owned heroes and inventory; combat snapshots derived stats at entry.

## Unique weapon effects

All percentages and effect magnitudes in this section are initial balancing values. Each row means "on dealing damage" as defined below. The effect remains unique to this named weapon across all five rarities.

| Weapon | Attribute | Effect | Base chance | Successful proc |
|---|---|---|---:|---|
| Ironwake | Power | Rending Edge | 20% | Apply Soaked for 1 Turn to the proc target. |
| Mountaincleaver | Power | Stonebreak | 20% | Deal additional damage equal to 30% of the wearer's Power to the proc target. |
| Bastionbreaker | Power | Disrupting Blow | 20% | Apply Jammed for 1 Turn to the proc target. |
| Earthshaker | Power | Earthen Guard | 20% | Grant the wearer a shield equal to 6% of their Max Health. |
| Bloodthorn | Power | Bloodletting | 15% | Apply Bleed for 1 Turn to the proc target. |
| Ironfang | Power | Ravenous Edge | 20% | Heal the wearer for 25% of actual direct Health damage dealt by the action, capped at 5% of the wearer's Max Health. |
| Astral Conduit | Magic | Astral Mark | 20% | Apply Soulmarked for 1 Turn to the proc target. |
| Starweaver | Magic | Starlit Charge | 20% | Grant the wearer 10 Ultimate gauge. |
| Codex of Echoes | Magic | Resonant Curse | 20% | Apply Unravelled for 1 Turn to the proc target. |
| Tome of the Unseen | Magic | Unbinding | 15% | Remove one removable positive buff from the proc target. |
| Soulglass | Magic | Soul Mending | 20% | Heal the living ally with the lowest current Health (including the wearer) for 30% of the wearer's Magic. |
| Aether Prism | Magic | Prismatic Purge | 20% | Cleanse one removable negative status from the wearer. |
| Windpiercer | Focus | Pinning Shot | 20% | Apply Rooted for 1 Turn to the proc target. |
| Horizon's Reach | Focus | Interrupted Momentum | 20% | Remove 10 Ultimate gauge from the proc target (minimum 0). |
| Twin Whispers | Focus | Twin Tempo | 20% | Grant the wearer +10 percentage points Critical Rate for their next action (a removable non-primary buff). |
| Silent Fangs | Focus | Disorienting Cut | 20% | Reduce the proc target's Effect Accuracy by 10 percentage points for 1 Turn (a removable non-primary debuff). |
| Dawnneedle | Focus | Dawnward | 20% | Grant the living ally with the lowest current Health (including the wearer) a shield equal to 5% of that ally's Max Health. |
| Stormpoint | Focus | Conductive Strike | 15% | Grant 5 Ultimate gauge to each other living ally (not the wearer). |

### Shared weapon effect rules (first balance pass)

- Every named weapon has exactly one fixed passive on dealing damage. It belongs to the definition, not the owned instance's random stat rolls; it is available at Common and unchanged by rarity, item level or enhancement. Effects scaling from a stat naturally benefit from the wearer's derived stats. The other three slots and set bonuses have no unique triggered passives initially.
- **Trigger:** one proc opportunity at most per wearer per completed Basic Attack or Ultimate that dealt positive actual direct damage to an enemy's Health or shield. Resolve after ordinary hits, direct skill statuses/reactions and skill secondary effects, before the end-of-action gauge gains. The wearer must still be alive. Fully blocked/zero-damage, healing-only or shield-only actions, turn-start damage (Bleed/Hemorrhage), reaction damage, weapon-generated damage and retaliatory/other passive damage do not qualify. No additional opportunity from extra hits, bounces or AoE targets.
- **Targeting:** enemy-targeted effects use the first still-living enemy directly damaged by the action, in the engine's resolved hit order. Do not select an unhit enemy or bypass frontline restrictions with a new target. If none survives, skip that enemy-targeted proc. Self and allied benefits may trigger on a killing blow while a valid recipient exists. Lowest-Health ally means lowest current absolute Health; resolve ties with the existing deterministic targeting order.
- **Roll:** listed percentages are base chances at neutral Effect Accuracy/Resistance. For Rooted, Soaked, Jammed, Unravelled, Soulmarked and Disorienting Cut, use one roll with the standard clamp(base chance + wearer Effect Accuracy − target Effect Resistance, 0%, 100%) formula. For all other procs use the listed fixed activation chance. Bloodletting's 15% is an activation roll for the weapon passive, not a chance for Bleed itself: once activated, apply guaranteed Bleed with no further accuracy/resistance check. Skill-specified Bleed remains guaranteed. Do not roll twice.
- **Status and reaction integration:** successful primary status procs use the shared duration, status and reaction resolver, including same-status reactions and Hemorrhage. Attribution is the wearer; weapon-proc reaction effects that reference the triggering scaling stat use the weapon's required primary attribute. No weapon-origin reaction chains or additional weapon-proc opportunities from generated events. Skill-upgrade status chance/duration changes and the hero node granting +1 Turn to statuses directly applied by skills do not modify weapon statuses. All primary statuses are 1 Turn.
- **Other effects:** Stonebreak is a separate non-critical, ordinary damage event using the wearer's Aspect, the target's Defence and applicable damage modifiers/shields; no extra attack gauge gain or extra proc, and normal damage caps apply. Healing respects missing Health. Gauge gains use the normal gain modifiers and cap; gauge removal is direct and cannot be negative. Weapon shields are separate by wearer and weapon source, preserving the larger remaining amount on same-source reapplication rather than stacking indefinitely. Buff removal/cleansing affect one eligible removable buff/debuff (choose deterministically by existing resolver order); if no eligible effect exists, the proc has no effect, with no reroll.
- Twin Tempo and Disorienting Cut are ordinary removable stat modifiers, not additional primary Aspect statuses or reaction pairings. Twin Tempo is consumed/expired after the wearer's **next** completed action, not the action that granted it; repeated application refreshes rather than stacks. Disorienting Cut lasts through the target's next completed action and cannot stack with itself. No bespoke artwork required.
- Capture equipped definition/effect in the combat snapshot. Use the same injectable seeded RNG and event resolver in campaign, boss challenges and Combat Lab; report a weapon proc event with weapon ID, effect name, source, target(s), rolled outcome and actual changes. Show a short effect label and reuse existing status/reaction/impact/support art; update battle statistics and the weapon tooltip. Never let animation timing decide the result.
- Complete the one-action proc, including ally effects and reactions, before checking wave completion or victory; no additional proc rolls on a wave transition. Values and comparative power are provisional; do not silently turn these into confirmed balance.

## Provisional numerical model
Item level 1–180 independent of hero level, determined by encounter level or unlocked crafting tier. No minimum hero level. Item level factor L=1+0.02*(itemLevel-1). Rarity factors Common 1, Uncommon 1.15, Rare 1.3, Epic 1.5, Legendary 1.75. Enhancement +0–15, guaranteed, main stat factor 1+0.06*enhancement. Main stat = base * L * rarity factor * enhancement factor, except Speed and rate stats use sqrt(L) rather than L. Keep fractional precision internally. Base main stats: primary 6, health 100, defence 6, speed 2, critical chance 2 percentage points, critical damage 4 points, effect accuracy/resistance 3 points, life leech 2 points. Equipment Speed contribution capped at +20 total and rate stats retain engine limits. Apply flat equipment bonuses after hero progression, before temporary combat modifiers. No new combat stat types.

Secondary pool: power, magic, focus, health, defence, speed, critical chance, critical damage, effect accuracy, effect resistance, life leech. Exclude main stat, no duplicate secondary stat. Initial secondary counts 0/1/2/3/4 by rarity. At +3/6/9/12/15 unlock one missing stat until four, then improve one uniformly chosen existing stat. Each roll uses 40% of the corresponding main-stat base times rarity and level factor (sqrt level for rate/Speed), random uniform multiplier 0.8–1.2; upgrades add one new roll of that stat. Weapon archetype preferred pool has double selection weight: greatsword primary stats/critical damage; warhammer health/defence; battleaxe critical chance/life leech; staff magic/critical damage; grimoire accuracy/resistance; catalyst health/life leech; bow critical chance/damage; daggers speed/critical chance; spear focus/accuracy. All other eligible stats weight one. Non-weapons uniform. Same budget across archetypes.

## Sets
Six sets, two per attribute, each containing three alternative weapons and one item per other slot (six definitions per set). Only equipped distinct slots count. Two pieces: +5% required primary stat (hero-derived stat before equipment); four pieces: additional +5% Health and +5% Defence on same basis. Cumulative, no unique effects. Provisional identical budgets for all sets.

## Acquisition and economy
Campaign: every successful stage has one independent 10% equipment drop roll; first and repeat clears eligible, no drop on defeat. Rarity weights 65/23/9/2.5/0.5%. Boss reward claims: 50% drop chance, weights 25/35/25/12/3%. Uniform eligible definition selection, no Aspect restriction. Forge chooses definition and unlocked item level (not exceeding highest cleared encounter level, minimum 1); rarity weights 50/30/15/4/1%. Proposed dedicated materials: Equipment Alloy (weapons/armour), Enchanted Fibre (accessories/relics), both placeholder names. Craft cost ceil(500*L) Aether and ceil(5*L) relevant material. Material rewards provisional: 1 random material per campaign victory, 5 per eligible Boss reward claim. Forge unlock proposed after chapter 1 stage 3.

Enhance from +n-1 to +n: ceil(100*n*L*rarityFactor) Aether and ceil(n*L*rarityFactor) Dust. Dust tiers: +1–3 tier1, +4–7 tier2, +8–11 tier3, +12–15 tier4. No failure. Dismantle yields ceil(2*L*rarityFactor) tier1 Dust plus floor(50% of actual invested Dust per tier), no Aether refund. Preserve investment ledger and rolls across saves; never reroll on load. All random generation should use injectable RNG for tests.

## Artwork
36 distinct 256x256 transparent sprites, filename <id>.webp, one design shared across rarities and levels. Use existing equipment master stylesheet and global negative prompt. Two variants per archetype must have visibly distinct silhouettes/materials, no rarity frames, labels or baked effects. All 36 artworks were generated and exported on 2026-12-22: three 1024x1024 (4x4, 12 populated cells each) PNG atlases and 36 individually named 256x256 RGBA lossless WebP files, with transparent margins. The export package is eternal-sanctuary-equipment-sprites.zip, with manifest and intended src/assets/equipment/<id>.webp paths. The repository equipment directory is not yet present; import and asset-catalogue integration remain pending. See prompting.txt for the 36 completed visual prompts. No per-rarity, per-level or separate weapon-proc sprite batch is required; use shared effects.

## Balance and implementation gates
Starter full set target roughly 20–30% combat strength, fully enhanced high-rarity endgame gear comparable to hero progression. These are targets, not verified outcomes. Simulate representative heroes at levels 1, 40, 100, 180 and compare damage, survival, healing, speed and reaction rates. Verify all 36 definitions, eligibility, set counts, RNG, costs, refunds, save roundtrip and combat snapshot behavior. Include proc power in the 20–30% starter target. Test every named effect with injected RNG (success, failure and boundaries), accuracy/resistance for chance-based statuses, guaranteed Bleed once activated, reactions and scaling attribution, one roll per multi-hit/AoE/bounce, zero versus shield damage, killing blows, absent eligible targets/buffs, repeated shields and timed modifiers, gauge caps, no recursive procs, wave carryover, effect persistence across rarity/upgrade/save and deterministic event playback. Compare proc-adjusted damage, support and reaction frequency, particularly Bloodletting/Hemorrhage and gauge-generation weapons. Runtime implementation and UI migration are pending.
