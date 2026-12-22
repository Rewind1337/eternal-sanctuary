# Eternal Sanctuary — Equipment roster

Approved system decisions, 2026-12-22. The 2026-12-22 two-family decision supersedes the earlier unrestricted rarity range and provisional 15–20% weapon proc rates. Family rarity ranges and the 50/60/70% base rates are approved; other numerical values, new item names and rarity-upgrade economy proposals are provisional for testing. This document supersedes the nine sample equipment concepts for future equipment implementation; The canonical roster now drives the shared persistent equipment system.

## Rules
Four slots: Weapon, Armour, Accessory, Relic. Strict match to the hero's primary attribute (not highest current stat); no Aspect, rank or hero-level restriction. Equipment does not replace a hero's authored skill kit or combat artwork; only a named (set-family) weapon adds its unique automatic passive. 54 definitions total, 18 per attribute, three versions of each of nine weapon archetypes. No starting equipment; unlock early in campaign. Armour, Accessories and Relics have no unique weapon effects. Refinement and enhancement transfer remain deferred.

## Equipment families and rarity progression

| Family | Definitions | Per attribute | Acquisition rarity | Rarity upgrade path | Sets | Weapon effects |
|---|---:|---:|---|---|---|---|
| Starter (stat-only filler) | 18 | 6 | Common | Common → Uncommon → Rare → Epic | None | None |
| Named (set equipment) | 36 | 12 | Rare | Rare → Epic → Legendary | Six existing sets | 18 unique weapon effects |

Starter equipment is deliberately visually modest, useful early and a common dismantling source later. Named equipment is the long-term build/synergy family. At the same rarity, item level and enhancement level, both families use exactly the same main/secondary stat budgets, roll rules and archetype weightings. A promoted starter item never becomes a named item, gains a set, acquires a passive or reaches Legendary. A named item cannot be generated at Common or Uncommon. Both families share the same four slots and attribute restriction. Rarity and enhancement are independent; do not treat +15 enhancement or item level as a rarity increase.

## Named equipment definitions (36)

All rows start at Rare and cap at Legendary; weapon effects are defined below. The six existing sets and names are unchanged.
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
| vanguards-crest | Vanguard's Crest | Accessory | Signet | criticalRate | Wildbreaker |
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
| silverthread | Silverthread | Accessory | Bracelet | criticalRate | Windrunner |
| swiftbind | Swiftbind | Accessory | Bracelet | speed | Silent Trail |
| pathfinders-eye | Pathfinder's Eye | Relic | Talisman | effectAccuracy | Windrunner |
| wanderers-compass | Wanderer's Compass | Relic | Talisman | effectResistance | Silent Trail |

## Starter equipment definitions (18)

All rows start at Common, cap at Epic, and explicitly have no set ID or unique effect. One weapon per archetype and one Armour, Accessory and Relic per attribute. Visual identity and asset prompts appear in [prompting.txt](prompting.txt).

### Power — starter

| ID | Name | Slot | Type | Main stat |
|---|---|---|---|---|
| militia-greatsword | Militia Greatsword | Weapon | Greatsword | power |
| smiths-maul | Smith's Maul | Weapon | Warhammer | power |
| woodcutters-axe | Woodcutter's Axe | Weapon | Battleaxe | power |
| recruits-cuirass | Recruit's Cuirass | Armour | Plate Armour | defence |
| iron-band | Iron Band | Accessory | Signet | criticalRate |
| roughstone-totem | Roughstone Totem | Relic | Totem | health |

### Magic — starter

| ID | Name | Slot | Type | Main stat |
|---|---|---|---|---|
| apprentice-staff | Apprentice Staff | Weapon | Staff | magic |
| field-grimoire | Field Grimoire | Weapon | Grimoire | magic |
| quartz-focus | Quartz Focus | Weapon | Catalyst | magic |
| apprentice-robe | Apprentice Robe | Armour | Enchanted Robes | health |
| copper-amulet | Copper Amulet | Accessory | Amulet | effectAccuracy |
| etched-seal | Etched Seal | Relic | Arcane Seal | effectResistance |

### Focus — starter

| ID | Name | Slot | Type | Main stat |
|---|---|---|---|---|
| hunters-bow | Hunter's Bow | Weapon | Bow | focus |
| scouting-daggers | Scouting Daggers | Weapon | Daggers | focus |
| watchmans-spear | Watchman's Spear | Weapon | Spear | focus |
| scouts-jerkin | Scout's Jerkin | Armour | Light Armour | health |
| braided-wristband | Braided Wristband | Accessory | Bracelet | speed |
| trail-talisman | Trail Talisman | Relic | Talisman | effectAccuracy |

Each definition has a family ID (`starter` or `named`), base and maximum rarity, a fixed main stat, stable ID, required attribute, slot, type, nullable set ID and sprite equipment:<id>; named Weapon definitions additionally have a fixed data-driven effect ID (the weapon ID), name, trigger, rarity-based chance, target and payload. Starter items have null set/effect IDs. See `src/game/data/equipmentRoster.js` for the machine-readable catalogue, rarity factors and effect descriptors. Each owned instance has a unique ID, definition ID, rarity, item level, enhancement level, secondary rolls, enhancement investment ledger, lock flag and optional equipped hero ID. One item per slot; one owner per instance. Unlimited inventory. Equip/unequip free outside combat; moving from another hero requires confirmation. Locked or equipped items cannot be dismantled. All transactions atomic, validated against owned heroes and inventory; combat snapshots derived stats at entry.

## Unique weapon effects

Every named weapon effect uses the approved base chance **Rare 50%, Epic 60%, Legendary 70%**. Each row means "on dealing damage" as defined below. Payload magnitudes remain provisional. Starter weapons have no proc and make no proc roll even at Epic.

| Weapon | Attribute | Effect | Rare / Epic / Legendary | Successful proc |
|---|---|---|---:|---|
| Ironwake | Power | Rending Edge | 50% / 60% / 70% | Apply Soaked for 1 Turn to the proc target. |
| Mountaincleaver | Power | Stonebreak | 50% / 60% / 70% | Deal additional damage equal to 30% of the wearer's Power to the proc target. |
| Bastionbreaker | Power | Disrupting Blow | 50% / 60% / 70% | Apply Jammed for 1 Turn to the proc target. |
| Earthshaker | Power | Earthen Guard | 50% / 60% / 70% | Grant the wearer a shield equal to 6% of their Max Health. |
| Bloodthorn | Power | Bloodletting | 50% / 60% / 70% | Apply Bleed for 1 Turn to the proc target. |
| Ironfang | Power | Ravenous Edge | 50% / 60% / 70% | Heal the wearer for 25% of actual direct Health damage dealt by the action, capped at 5% of the wearer's Max Health. |
| Astral Conduit | Magic | Astral Mark | 50% / 60% / 70% | Apply Soulmarked for 1 Turn to the proc target. |
| Starweaver | Magic | Starlit Charge | 50% / 60% / 70% | Grant the wearer 10 Ultimate gauge. |
| Codex of Echoes | Magic | Resonant Curse | 50% / 60% / 70% | Apply Unravelled for 1 Turn to the proc target. |
| Tome of the Unseen | Magic | Unbinding | 50% / 60% / 70% | Remove one removable positive buff from the proc target. |
| Soulglass | Magic | Soul Mending | 50% / 60% / 70% | Heal the living ally with the lowest current Health (including the wearer) for 30% of the wearer's Magic. |
| Aether Prism | Magic | Prismatic Purge | 50% / 60% / 70% | Cleanse one removable negative status from the wearer. |
| Windpiercer | Focus | Pinning Shot | 50% / 60% / 70% | Apply Rooted for 1 Turn to the proc target. |
| Horizon's Reach | Focus | Interrupted Momentum | 50% / 60% / 70% | Remove 10 Ultimate gauge from the proc target (minimum 0). |
| Twin Whispers | Focus | Twin Tempo | 50% / 60% / 70% | Grant the wearer +10 percentage points Critical Rate for their next action (a removable non-primary buff). |
| Silent Fangs | Focus | Disorienting Cut | 50% / 60% / 70% | Reduce the proc target's Effect Accuracy by 10 percentage points for 1 Turn (a removable non-primary debuff). |
| Dawnneedle | Focus | Dawnward | 50% / 60% / 70% | Grant the living ally with the lowest current Health (including the wearer) a shield equal to 5% of that ally's Max Health. |
| Stormpoint | Focus | Conductive Strike | 50% / 60% / 70% | Grant 5 Ultimate gauge to each other living ally (not the wearer). |

### Shared weapon effect rules (first balance pass)

- Every named weapon has exactly one fixed passive on dealing damage. It belongs to the definition, not the owned instance's random stat rolls; it starts at Rare. Its base activation chance is determined solely by current rarity (50/60/70%), not item level or enhancement. Its identity and payload do not change on rarity upgrade. Starter weapons make no weapon-proc roll. Effects scaling from a stat naturally benefit from the wearer's derived stats. The other three slots and set bonuses have no unique triggered passives initially.
- **Trigger:** one proc opportunity at most per wearer per completed Basic Attack or Ultimate that dealt positive actual direct damage to an enemy's Health or shield. Resolve after ordinary hits, direct skill statuses/reactions and skill secondary effects, before the end-of-action gauge gains. The wearer must still be alive. Fully blocked/zero-damage, healing-only or shield-only actions, turn-start damage (Bleed/Hemorrhage), reaction damage, weapon-generated damage and retaliatory/other passive damage do not qualify. No additional opportunity from extra hits, bounces or AoE targets.
- **Targeting:** enemy-targeted effects use the first still-living enemy directly damaged by the action, in the engine's resolved hit order. Do not select an unhit enemy or bypass frontline restrictions with a new target. If none survives, skip that enemy-targeted proc. Self and allied benefits may trigger on a killing blow while a valid recipient exists. Lowest-Health ally means lowest current absolute Health; resolve ties with the existing deterministic targeting order.
- **Roll:** listed percentages are base chances at neutral Effect Accuracy/Resistance. For Rooted, Soaked, Jammed, Unravelled, Soulmarked and Disorienting Cut, use one roll with the standard clamp(base chance + wearer Effect Accuracy − target Effect Resistance, 0%, 100%) formula. For all other procs use the listed fixed activation chance. Bloodletting's rarity-dependent 50/60/70% is an activation roll for the weapon passive, not a chance for Bleed itself: once activated, apply guaranteed Bleed with no further accuracy/resistance check. Skill-specified Bleed remains guaranteed. Do not roll twice.
- **Status and reaction integration:** successful primary status procs use the shared duration, status and reaction resolver, including same-status reactions and Hemorrhage. Attribution is the wearer; weapon-proc reaction effects that reference the triggering scaling stat use the weapon's required primary attribute. No weapon-origin reaction chains or additional weapon-proc opportunities from generated events. Skill-upgrade status chance/duration changes and the hero node granting +1 Turn to statuses directly applied by skills do not modify weapon statuses. All primary statuses are 1 Turn.
- **Other effects:** Stonebreak is a separate non-critical, ordinary damage event using the wearer's Aspect, the target's Defence and applicable damage modifiers/shields; no extra attack gauge gain or extra proc, and normal damage caps apply. Healing respects missing Health. Gauge gains use the normal gain modifiers and cap; gauge removal is direct and cannot be negative. Weapon shields are separate by wearer and weapon source, preserving the larger remaining amount on same-source reapplication rather than stacking indefinitely. Buff removal/cleansing affect one eligible removable buff/debuff (choose deterministically by existing resolver order); if no eligible effect exists, the proc has no effect, with no reroll.
- Twin Tempo and Disorienting Cut are ordinary removable stat modifiers, not additional primary Aspect statuses or reaction pairings. Twin Tempo is consumed/expired after the wearer's **next** completed action, not the action that granted it; repeated application refreshes rather than stacks. Disorienting Cut lasts through the target's next completed action and cannot stack with itself. No bespoke artwork required.
- Capture equipped definition, current rarity, and effect in the combat snapshot. Use the same injectable seeded RNG and event resolver in campaign, boss challenges and Combat Lab; report a weapon proc event with weapon ID, effect name, source, target(s), rolled outcome and actual changes. Show a short effect label and reuse existing status/reaction/impact/support art; update battle statistics and the weapon tooltip. Never let animation timing decide the result.
- Complete the one-action proc, including ally effects and reactions, before checking wave completion or victory; no additional proc rolls on a wave transition. Proc rates are approved. Payload magnitudes and comparative power remain provisional; do not silently turn these into confirmed balance.

## Provisional numerical model
Item level 1–100 independent of hero level; campaign gear starts at its chapter number, crafted or leveled gear is capped at Forge level × 10 (maximum 100). Other acquisition sources retain their working encounter-level values pending balancing. Existing saved gear above 100 is preserved without allowing further leveling. No minimum hero level. Item level factor L=1+0.02*(itemLevel-1). Rarity factors Common 1, Uncommon 1.15, Rare 1.3, Epic 1.5, Legendary 1.75. Enhancement +0–15, guaranteed, main stat factor 1+0.06*enhancement. Main stat = base * L * rarity factor * enhancement factor, except Speed and rate stats use sqrt(L) rather than L. Keep fractional precision internally. Base main stats: primary 6, health 100, defence 6, speed 2, critical chance 2 percentage points, critical damage 4 points, effect accuracy/resistance 3 points, life leech 2 points. Equipment Speed contribution capped at +20 total and rate stats retain engine limits. Apply flat equipment bonuses after hero progression, before temporary combat modifiers. Ten additional Aspect damage and reduction rate stats now join the shared combat model (see below). The earlier label criticalChance denotes the existing engine stat key criticalRate (including in historical asset manifests); it is not a separate stat.

Secondary pool: power, magic, focus, health, defence, speed, critical chance, critical damage, effect accuracy, effect resistance, life leech, and the ten Aspect damage/reduction stats. Exclude main stat, no duplicate secondary stat. Initial secondary counts 0/1/2/3/4 by rarity. At +3/6/9/12/15 unlock one missing stat until four, then improve one uniformly chosen existing stat. Each roll uses 40% of the corresponding main-stat base times rarity and level factor (sqrt level for rate/Speed), random uniform multiplier 0.8–1.2; upgrades add one new roll of that stat. Weapon archetype preferred pool has double selection weight: greatsword primary stats/critical damage; warhammer health/defence; battleaxe critical chance/life leech; staff magic/critical damage; grimoire accuracy/resistance; catalyst health/life leech; bow critical chance/damage; daggers speed/critical chance; spear focus/accuracy. All other eligible stats weight one. Non-weapons uniform. Same budget across archetypes.

## Sets
Named items only. Starter items contribute zero set pieces even at Epic. Six sets, two per attribute, each containing three alternative weapons and one item per other slot (six definitions per set). Only equipped distinct slots count. Two pieces: +5% required primary stat (hero-derived stat before equipment); four pieces: additional +5% Health and +5% Defence on same basis. Cumulative, no unique effects. Provisional identical budgets for all sets.

## Acquisition and economy
Campaign: every successful stage has one independent 20% equipment drop roll; first and repeat clears eligible, no drop on defeat. On a drop choose starter (90%) or named (10%). Boss reward claims: 50% drop chance; on a drop choose starter (60%) or named (40%). Campaign rates are approved; Boss rates remain provisional. These are family weights, not independent rarity rolls. Uniform eligible definition selection within the chosen family, no Aspect restriction. Forge chooses definition and unlocked item level (maximum Forge level × 10, minimum 1), independent of campaign progress. Every campaign drop is item level equal to its chapter, regardless of stage or Forge level. Drop and craft outcomes start at their family's acquisition rarity (Common or Rare); higher rarities are reached by rarity upgrades. The old independent rarity weights are superseded. Proposed dedicated materials: Equipment Alloy (weapons/armour), Enchanted Fibre (accessories/relics), both placeholder names. Craft cost ceil(500*L) Aether and ceil(5*L) relevant material. Material rewards provisional: 1 random material per campaign victory, 5 per eligible Boss reward claim. Forge unlock proposed after chapter 1 stage 3.

Enhance from +n-1 to +n: ceil(100*n*L*rarityFactor) Aether and ceil(n*L*rarityFactor) Dust. Dust tiers: +1–3 tier1, +4–7 tier2, +8–11 tier3, +12–15 tier4. No failure. Dismantle yields ceil(2*L*rarityFactor) tier1 Dust plus floor(50% of actual invested Dust per tier) from both enhancement and rarity upgrades, and a provisional max(1,floor(L*rarityFactor)) of the matching crafting material (Equipment Alloy or Enchanted Fibre). No Aether refund. Same dismantle rules for both families. Preserve investment ledger and rolls across saves; never reroll on load. All random generation should use injectable RNG for tests.

### Rarity upgrades — provisional economy and roll preservation

- Upgrade one rarity step at a time within the item's family range. Same guaranteed-success action for either family; no random rarity jump, no duplicate requirement, no new material currency. Available outside active combat. Keep the instance ID, definition, item level, enhancement level, lock/equipped state, set/effect eligibility and all rolled stats. No advancement beyond the cap.
- Recalculate main stat and every existing secondary roll using the new rarity factor from the stored underlying roll multipliers; do not reroll, discard or double-multiply existing roll values. Each rarity step adds exactly one secondary roll using the existing milestone rule: unlock a missing stat until four, then improve one existing stat. Thus an item has total secondary roll contributions equal to its current global rarity index (Common=0 through Legendary=4) plus floor(enhancement/3), regardless of whether it was enhanced or rarity-upgraded first. The exact random distribution of rolls may vary with upgrade order.
- Proposed rarity-upgrade costs: ceil(1000*L*targetRarityFactor) Aether, ceil(10*L*targetRarityFactor) Tempering Dust of the target tier (Uncommon=1, Rare=2, Epic=3, Legendary=4), ceil(5*L*targetRarityFactor) matching crafting material. Record actual Dust spent in the same tier-specific investment ledger as enhancement. The current +1 through +15 enhancement costs and milestone rules remain unchanged, evaluated using current rarity at purchase time.
- The item UI previews the resulting new rarity, stats, added roll and named weapon proc chance, then confirms costs. Revalidate affordability and rarity cap atomically; failure leaves the item and balances unchanged. These costs, crafting-material salvage, family drop weights and base-only acquisition interpretation are working proposals to verify in balancing.

## Artwork
54 distinct 256x256 transparent sprites, filename <id>.webp, one design shared across the allowed rarities and levels of its family. Starter art uses the same style, but simpler materials and silhouettes, modest wear and restrained ornament. Use existing equipment master stylesheet and global negative prompt. Two variants per archetype must have visibly distinct silhouettes/materials, no rarity frames, labels or baked effects. The original 36 named artworks were generated and exported on 2026-12-22: three 1024x1024 (4x4, 12 populated cells each) PNG atlases and 36 individually named 256x256 RGBA lossless WebP files, with transparent margins. The export package is eternal-sanctuary-equipment-sprites.zip, with manifest and intended src/assets/equipment/<id>.webp paths. The 36 sprites are imported into the repository and resolved through the asset catalogue. See prompting.txt for all 54 visual prompts. The 18 starter images use two 3x3 atlases (nine weapons, nine other-slot items), 768x768 final sheet exports and individual 256x256 WebP sprites. All 18 starter artworks were generated and exported on 2026-12-22 in eternal-sanctuary-starter-equipment-sprites.zip; imported into the repository. No per-rarity, per-level or separate weapon-proc sprite batch is required; use shared effects.

## Balance and implementation gates
Starter full set target roughly 20–30% combat strength, fully enhanced high-rarity endgame gear comparable to hero progression. These are targets, not verified outcomes. Simulate representative heroes at levels 1, 40, 100, 180 and compare damage, survival, healing, speed and reaction rates. Verify all 54 definitions, attribute/family eligibility, caps and initial rarity, set counts, RNG, costs, refunds, save roundtrip and combat snapshot behavior. Verify both rarity paths, no skipped steps, no cap bypass, unchanged instance/level/enhancement/roll identity, total roll count invariants, both families' equal stat budgets at the same rarity and no filler set or passive at any rarity. Test 50/60/70% named weapon base proc chance (before Effect Accuracy/Resistance when applicable), and no proc rolls from starter weapons. Assess a Common starter set against the 20–30% starter combat-strength target; also quantify the added named set/proc power at Rare, Epic and Legendary. Test every named effect with injected RNG (success, failure and boundaries), accuracy/resistance for chance-based statuses, guaranteed Bleed once activated, reactions and scaling attribution, one roll per multi-hit/AoE/bounce, zero versus shield damage, killing blows, absent eligible targets/buffs, repeated shields and timed modifiers, gauge caps, no recursive procs, wave carryover, effect persistence across rarity/upgrade/save and deterministic event playback. Compare proc-adjusted damage, support and reaction frequency, particularly Bloodletting/Hemorrhage and gauge-generation weapons. Runtime and UI migration are implemented; browser verification and numerical balance remain open.


## Aspect stat expansion and runtime (2026-12-22)

Each Aspect has two percentage-based attributes: Verdant, Tidal, Machine, Hollow and Radiant Damage; and their corresponding Damage Reduction. All heroes and enemies default to zero, with authored values and equipment rolls supported. All ten stats can roll as secondaries on both families, with base 3 percentage points and the normal 40% secondary budget, rarity factor and square-root level factor. Approved: all Aspects are eligible, regardless of the wearer’s Aspect; damage follows the acting unit’s Aspect rather than the target or skill scaling attribute. Direct ordinary damage, including Stonebreak, multiplies the existing result by (1 + source matching Damage / 100) × (1 − target matching Damage Reduction / 100). Reduction is capped at 75% (approved). Reaction damage and Bleed/Hemorrhage retain their existing separate rules; true damage ignores these modifiers. Equipment life leech heals from actual direct Health damage; existing Soulmarked behavior is retained.

Persistent inventory instances share one source of truth in src/game/data/equipment.js. Forge crafting, +15 enhancement, rarity upgrades, locks, salvage/refunds, strict equipment moves and live hero/battle stats are connected. Campaign victories award materials and make seeded equipment drops; result preview and claim share the same seed. The rotating Boss mode now awards its equipment rewards through the same inventory model. Combat Lab can include saved equipment snapshots; developer tools can grant specific definition/rarity/level. New accounts start without equipment, demo accounts seed a small unequipped stock. 54 item sprites plus ten stat icons, five rarity icons and a rarity-upgrade icon are registered via the existing asset catalogue. Two material sprites and a Life Leech icon still need generation. Costs, stat balance and unlock timing are provisional; see equipment-questionnaire.md.

Provisional Dust source: Forge produces Tier 1 at 1/min staffed or 0.5/min unstaffed per workspace, multiplied by account reward bonus, with a 12-hour cap. Accrual at previous rates is retained on workforce/account changes. Each campaign victory also drops one Dust: stages 1–3 Tier 1, 4–6 Tier 2, 7–8 Tier 3, 9–10 Tier 4. These working sources enable all enhancement tiers and need economy review.


## Approved equipment clarification — 2026-12-22
Campaign equipment: 20% per victory, conditional 90% starter / 10% named (18% and 2% unconditional). Always acquire at family base rarity. All ten Aspect stats roll freely; use attacker Aspect, multiplicative damage/reduction, 75% max reduction, no DoT/reaction change. Keep existing set bonuses and dust sources. Forge levels 1–10 cap crafted and upgraded item levels at 10, 20, 30, 40, 50, 60, 70, 80, 90, 100; campaign stages do not cap crafting. Campaign drops have item level equal to chapter number. Other source item levels remain provisional. Forge upgrades use existing building-price formula and grant account XP; owned item stats/levels do not change if caps change. Bulk dismantling is one atomic transaction with explicit confirmation, rarity/slot/attribute/family filtering, exact summed rewards, and protected equipped/locked items. First Boss clear per Aspect/difficulty grants three times ordinary material/Aether rewards and three standard equipment rolls; repeat claims limited to three across all Aspects per UTC day (provisional quota). First clears are independent of repeat allowance. The Boss equipment drop chance remains 50%, conditional 60% starter/40% named until further tuning. Playable Boss stages use ten victory-unlocked tiers, rotating Aspects, Aspect progression material tier ceil(difficulty/2), one encounter-level-scaled standalone Boss; numerical scaling and daily quota need review.

## Forge progression correction — 2026-12-22

- Item leveling is a separate, guaranteed action from enhancement (+0–15) and rarity upgrades; choose a higher target level within the Forge cap. Retain the same instance, rarity, secondary rolls, enhancement, Dust ledger, equipped hero and locked state. Current approved upgrade price: 100 Aether × each target level and matching crafting materials equal to that level; multi-level upgrades sum every intermediate target level. Track material investment for the 50% dismantling refund.
- Life Leech is explicitly accepted: the existing percentage-based combat stat may roll on gear (and is the Everlight Sigil main stat). Direct Health damage heals the attacker by its Life Leech percentage; existing Soulmarked and other reaction logic remains separate. Artwork for Life Leech and both crafting materials is now imported.
- Chapter item levels are independent of stage number, first/repeat clear and the Forge. Current playable campaign contains Chapter 1; future chapters use the same chapter-level loot helper. Existing Boss source levels remain unchanged.
