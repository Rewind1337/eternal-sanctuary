# Eternal Sanctuary — Game Design Document

> Working design document. Confirmed decisions and current proposals are labelled separately so that ideas are not mistaken for locked mechanics.
> The companion [First Hero Roster](hero-roster.md) contains the first 25 character concepts and their initial level-1 stats and skills.

## Status labels

- **Decided** — explicitly selected or approved.
- **Working proposal** — a direction discussed so far, but still open to revision.
- **Open** — not yet designed or agreed.

---

# 1. Game Logic

## 1.1 Core concept

- **Working project name:** Eternal Sanctuary (repository name; final public title is not formally locked).
- **Genre:** Gacha RPG with fully automated, turn-based combat and an idle / management layer.
- **Main progression hub:** One central sanctuary town that can be expanded over time.
- **Two main gameplay pillars:**
  - Build and manage the sanctuary, assigning heroes to jobs that generate resources and progression.
  - Collect and develop heroes, then use them in team-based combat and adventuring.
- **Combat direction:** Fully idle-able. Heroes act automatically; Basic Attacks and Ultimates require no manual input.
- **Open:** Exact game loop, activity cadence, and relationship between idle activities, exploration, and combat.

## 1.2 Heroes and attributes

### Primary attributes

**Decided attribute names:**

- **Power** — intended to represent physical strength and offensive capability.
- **Magic** — intended to represent magical, elemental, and supernatural capability.
- **Focus** — intended to represent precision, control, concentration, and technical execution.

The exact mechanical effects of these attributes and how skills scale from them are **open**. These descriptions are starting directions, not final formulas.

### Secondary combat stats

The following secondary stats have been discussed:

- Health
- Attack
- Defence
- Speed
- Critical Rate
- Critical Damage
- Accuracy
- Effect Accuracy
- Effect Resistance (available for a future pass, but not required for the first implementation).

**Shared starting baselines:** All heroes begin with **10% Critical Rate** and **150% Critical Damage**. Other secondary stats beyond Health, Attack, Defence and Speed can wait until the combat model needs them.

**Working proposal:** Keep stats such as Health, Defence, and Speed separate from the three primary attributes rather than making them direct consequences of those attributes. Their exact formulas are open.

### Hero identity

- A hero has an **Aspect affinity**; an Aspect does not determine the hero's culture or faction.
- A hero's Aspect, personal specialisation, and job proficiency can influence how effective they are at town assignments.
- A hero who is not particularly strong in combat can still be valuable as a specialist in the sanctuary.

## 1.3 Hero ranks and progression

### Starting ranks

**Decided rank tiers, from lowest to highest:**

- **C** — lowest starting rank; intended for only a small selection of units.
- **B** — regular heroes and the main baseline tier.
- **A** — stronger heroes, often with more meaningful or situational abilities.
- **S** — highest rank and highest overall power, with the strongest overall kits.

- S is intended to be the top power tier.
- Lower-rank heroes may still have useful niches, especially through town specialisation.
- Heroes are intended to be promotable from lower ranks toward S. Promotion rules are not designed yet.
- A hero's title is hidden at C/B and becomes visible once the hero reaches A/S.
- **Open:** Summoning rates, pity, duplicate handling, and other gacha-economy rules.

### Level progression

**Working proposal:**

- Heroes begin at level 1.
- A hero can initially level up to level 10.
- Reaching the cap allows the player to spend resources earned through adventuring or exploration to upgrade / ascend the hero and raise the level cap.
- This level-and-ascension cycle repeats as the hero progresses.
- **Normal level growth:** Power, Magic, Focus and relevant secondary stats are intended to increase by fixed, linear amounts with each hero level. Exact per-level gains are open.
- **10-level milestone upgrade:** Every 10 levels, heroes receive a separate upgrade that multiplicatively improves stats. This is distinct from normal linear level growth and from Rank Promotion; its name, exact multiplier and effects are open.
- Promotion is intended to raise a hero's Rank; its process and effects are not designed yet.
- **Open:** Later level caps, exact milestone-upgrade effects, promotion stages, required materials, and costs.

## 1.4 Skills and combat kits

### Hero skill slots

**Revised direction:** Every hero has two required skills:

1. **Basic Attack** — used automatically whenever the hero takes a turn and their Ultimate is not ready.
2. **Ultimate** — used automatically instead of the Basic Attack when the hero's Ultimate gauge is full.

- No additional active skills.
- Passive skills are optional for a later design pass; the first 25-hero batch has no passives.
- There are **no additional active skills**. The player does not choose, trigger or time skills; combat should be fully idle-able from start to finish.

### Skill properties

Each skill can define its own:

- Damage classification: Physical, Elemental, or no damage.
- Scaling attribute: Power, Magic, Focus, or a later-defined combination.
- Targeting rules and target count.
- Damage, healing, shielding, or another simple effect.
- Status-effect application chance and effect.

Damage classification and scaling attribute are separate concepts. For example, a Physical skill does not have to scale from Power, and an Elemental skill does not automatically have to scale from Magic. The exact contribution of Power, Magic and Focus to skill output remains open.

### Ultimate gauge

**Working starting proposal:**

- Each hero has an individual Ultimate gauge with a maximum of **100 points**.
- A Basic Attack grants **25 gauge**.
- Taking an enemy hit grants **10 gauge**.
- When the gauge reaches 100, the Ultimate automatically replaces that hero's next Basic Attack.
- After the Ultimate is used, the gauge resets to 0.
- No separate Ultimate cooldown is needed.

These values are initial test values and should be tuned through simulations. Gauge rules should remain shared and predictable unless a future hero design has a strong reason to modify them.

### Turn order and automation

**Decided direction:**

- Turn order is determined by Speed.
- Higher-Speed heroes act before lower-Speed heroes.
- On each hero's turn, the game automatically chooses between Basic Attack and Ultimate based only on whether the Ultimate gauge is full.
- Target selection is also automatic and should use simple, shared rules.

**Open:** Exact round structure, enemy turns, tie-breaking for equal Speed, target-selection rules, and status-duration timing.

## 1.5 Damage types and Aspects

These concepts must remain distinct:

- **Aspect:** A hero's affinity (Verdant, Tidal, Machine, Hollow, or Radiant).
- **Damage type:** Physical, Elemental, or no damage.
- **Scaling attribute:** The attribute used to calculate a skill's effectiveness.
- **Status effect:** A condition a skill applies to a target.

### Physical damage

- Physical is a **damage type**, not a sixth Aspect.
- Any hero can use Physical skills, regardless of their Aspect.
- Physical skills can apply the Physical baseline status, Bleed.

### Elemental damage

- Elemental damage is associated with one of the five Aspects.
- A hero's Aspect is relevant to their elemental affinity, but does not restrict them from using Physical or non-damaging skills.

### Non-damaging skills

- Skills can deal no damage and instead heal, shield, buff, debuff, control, or provide another utility effect.
- Such skills are neither Physical nor Elemental damage skills.

## 1.6 Aspect matchup system

**Decided matchup structure:**

- Verdant is strong against Tidal.
- Tidal is strong against Machine.
- Machine is strong against Verdant.
- Hollow and Radiant are mutually strong against each other.
- The three-Aspect cycle (Verdant, Tidal, Machine) has neutral matchups against Hollow and Radiant.

**Decided damage multipliers:**

- Advantage: **150%** damage.
- Neutral: **100%** damage.
- Disadvantage: **75%** damage.

This matchup system is separate from status-effect reactions.

## 1.7 Status effects

### Baseline statuses

The current concept is one baseline status for each Aspect, plus one Physical status.

| Source / affinity | Status | Current working effect | Status of design |
|---|---|---|---|
| Verdant | **Rooted** | Reduces Speed by 15% for 2 turns. | Working proposal |
| Tidal | **Soaked** | Current suggested version: increases incoming Physical damage by 10% for 2 turns. | Working proposal; exact effect not approved |
| Machine | **Jammed** | Prevents the target from gaining Ultimate gauge for 1 turn. | Working proposal; updated for the gauge system |
| Hollow | **Unravelled** | Reduces resistance to status applications by 20% for 2 turns. | Working proposal |
| Radiant | **Soulmarked** | For 2 turns, damage dealt to the target restores a small amount of HP to the attacking team. | Working proposal |
| Physical | **Bleed** | Deals damage over time. | Status name decided; exact values and rules open |

Additional notes:

- **Bleed is the chosen Physical status**, replacing the previously discussed Staggered status.
- Any hero can apply Bleed through an appropriate Physical skill, regardless of their Aspect.
- Bleed's damage, duration, refresh behaviour, and stacking rules are still open.
- The exact mechanics and numbers for the five Aspect statuses are not locked.

## 1.8 Status reactions

**Decided direction — retained core feature:** Status-combination reactions are part of the combat design and are intended to be implemented; they are not shelved. There are 15 planned pairings: the ten unique pairs among the five Aspect statuses, plus the five pairings between Bleed and an Aspect status. The reactions should reward team composition while remaining fully automatic.

### Working trigger rules

- A reaction triggers when a second, different primary status is successfully applied to an enemy that already has the other status.
- Pair order does not matter; Rooted followed by Soaked is the same reaction as Soaked followed by Rooted.
- Both triggering primary statuses are consumed when the reaction resolves.
- Reapplying the same status refreshes its duration by default rather than stacking it.
- Reactions resolve separately for each enemy. An area attack can therefore trigger reactions on multiple targets.
- Reactions do not automatically chain into further reactions. Reaction effects may deal damage, heal, shield, or apply temporary effects, but they do not themselves count as new primary statuses unless explicitly designed later.
- These trigger rules are the current implementation proposal; exact timing edge cases and numbers remain open for testing.
- The current concept applies reactions to an enemy when that enemy has both required primary statuses. Whether the same system should also trigger on player-controlled allies, or from enemy-applied statuses, needs confirmation.

### Reaction catalogue

All effects below are **working concepts**, not final balance values. Each pairing should have a distinct tactical purpose.

| Primary statuses | Reaction | Intended effect |
|---|---|---|
| Rooted + Soaked | **Mirebloom** | Deals reaction damage, applies a short damage-over-time effect, and further reduces the target's Speed. |
| Rooted + Jammed | **Rootbreaker** | Deals burst damage, removes part of the target's shield, and reduces its Defence. |
| Rooted + Unravelled | **Nightbloom** | Applies damage over time; a portion of the damage dealt is converted into healing for the ally with the lowest Health. |
| Rooted + Soulmarked | **Soulbloom** | Heals the team and cleanses one negative status from each ally. |
| Soaked + Jammed | **Corrosion** | Applies damage over time and significantly reduces the target's Defence. |
| Soaked + Unravelled | **Black Tide** | Removes one enemy buff and delays the target's next action. |
| Soaked + Soulmarked | **Soultide** | Grants the team temporary life leech when attacking the affected target. |
| Jammed + Unravelled | **Overdrive** | Increases team Speed and grants Ultimate gauge to allies. This replaces the earlier cooldown-advance concept, because Ultimates now use a charge gauge. |
| Jammed + Soulmarked | **Soulforge** | Grants the team a shield. The scaling attribute and shield amount are still undecided. |
| Unravelled + Soulmarked | **Eclipse** | Removes one enemy buff and transfers a weakened version to the team; if no buff can be removed, it deals bonus damage instead. |
| Bleed + Rooted | **Splinterburst** | Deals burst damage and applies a short additional Bleed effect. |
| Bleed + Soaked | **Breaker Wave** | Deals area damage and applies Soaked to enemies hit. |
| Bleed + Jammed | **Shatterpoint** | Breaks or heavily damages the target's shield and reduces its Defence. |
| Bleed + Unravelled | **Nullstrike** | Removes one enemy buff and prevents the target from receiving new buffs briefly. |
| Bleed + Soulmarked | **Last Rite** | Converts a portion of damage dealt into healing for the ally with the lowest Health and grants that ally Ultimate gauge. |

**Balance and implementation notes:**

- Reactions should be impactful enough to reward team composition, but simple enough to resolve automatically and predictably.
- Reactions are a core part of the intended combat system. The first implementation should support all 15 pairings, even if exact coefficients and durations are tuned later.
- Exact damage, healing, shield values, durations, buff-steal rules, action-delay behaviour and Ultimate-gauge gains need a later balance pass.
- Reactions should use reusable effect definitions rather than 15 unrelated hard-coded combat routines.
- Individual hero Basic Attacks and Ultimates can apply primary statuses, while reaction logic remains shared across the roster.

## 1.9 Team composition and resonance

### Team size

- **Preferred starting team size:** Four regular heroes.
- A possible fifth slot for a pet, companion, or other special unit has been considered, but is not decided.

### Team resonance

**Strongly favoured baseline concept:** Team composition provides bonuses based on Aspect combinations.

- **3 Verdant:** Increased regeneration.
- **3 Tidal:** Increased evasion.
- **3 Machine:** Increased armour.
- **3 Hollow:** Increased ability effectiveness.
- **3 Radiant:** Increased life leech.
- **Two different Aspects:** A minor combined bonus.

Exact values, thresholds beyond these examples, and how the four-hero team interacts with the resonance rules are open.

## 1.10 Sanctuary and hero assignments

### Functional purpose

- The sanctuary is the central hub and an important idle / management system.
- Buildings provide jobs and activities rather than acting only as navigation menus.
- Assigned heroes generate resources, perform research, craft, explore, tend companions, or carry out other tasks over time.
- Hero Aspect and personal job proficiency can affect assignment effectiveness.
- Job specialisation should give lower-rank heroes a useful role outside combat.

### Core building roster

The current proposed roster has **eight buildings**. Only the first two are dedicated management buildings; the remaining six provide activities, production, research or progression systems.

| Building | Main purpose | Example functions |
|---|---|---|
| **Hero Hall / Adventurer's Lodge** | Hero management | View and organize heroes; level and promote heroes; manage skills and teams; equip and unequip gear. |
| **Forge / Armory** | Equipment management | Level and enhance equipment; refine gear; craft equipment; dismantle unwanted items; unlock equipment recipes. |
| **Conservatory / Greenhouse** | Botanical production | Grow and harvest plants; produce herbs and ingredients; assign cultivation jobs; discover new plants. |
| **Harbour / Lighthouse** | Exploration | Dispatch expeditions; discover locations; gather exploration resources; find rare materials and treasures. |
| **Grand Archive** | Research and discoveries | Research technologies and lore; study artifacts; unlock systems, recipes and improvements. |
| **Alchemical Laboratory** | Transmutation and refinement | Craft potions and consumables; transmute and refine materials; convert surplus resources; unlock recipes. |
| **Spirit Sanctuary** | Companion management | Discover or hatch companions; develop them; manage companion abilities; assign companions to activities. |
| **Spirit Inn / Shrine** | Spiritual and sanctuary activities | Tend to heroes; perform rituals; purify materials; generate spiritual resources; provide possible passive sanctuary bonuses. |

The Hero Hall handles **which gear a hero wears**; the Forge handles **the gear itself**. This separation avoids duplicating equipment management. The Forge may carry Machine-inspired visual language, but it is not restricted to Machine heroes.

**Open:** Exact job lists, assignment slots, resource rates, proficiency formulas, building upgrade paths, construction costs, and how Aspect affinity interacts with individual jobs. The eight-building list is a current plan and can be adjusted as systems become concrete.

---

# 2. Thematic Notes

## 2.1 Setting and atmosphere

- **Overall tone:** Cozy, slightly mysterious fantasy.
- The central hub combines the atmosphere and visual language of:
  - A botanical garden.
  - A lighthouse and harbour.
  - An ancient archive.
  - A mechanical workshop.
  - A supernatural inn or shrine.
- The sanctuary is intended to feel like a place that gradually becomes more lively and developed as the player progresses.
- Buildings can gain new rooms, job spaces, upgrades, and visual improvements.
- The town has a predefined layout with plots that can be expanded over time.

## 2.2 The five Aspects

**Decided:** The five names are **Verdant, Tidal, Machine, Hollow, and Radiant**.

**Decided scope:** Aspects are fundamental affinities, not exclusive cultures or factions. Multiple cultures can share an Aspect and interpret it in different ways.

| Aspect | Thematic direction | Colour direction |
|---|---|---|
| **Verdant** | Nature, growth, vitality, botanical life. | Fern / forest green (e.g. `#39794D`). |
| **Tidal** | Water, currents, adaptation, the sea. | Teal blue (e.g. `#287F9D`). |
| **Machine** | Machinery, craft, construction, engineered order. | Steel / gunmetal with copper accents (e.g. `#60666D`, `#C28C65`). |
| **Hollow** | Void, absence, mystery, entropy. | Deep void purple with luminous violet accents (e.g. `#302043`, `#B48BEF`). |
| **Radiant** | Light, spirit, restoration, warmth. | Bright golden yellow (e.g. `#EBC44A`). |

These colours are working visual references rather than final locked palette values.

## 2.3 Cultural expression

- A shared Aspect does not imply a shared nation, species, culture, or faction.
- Characters with the same Aspect can have different origins, aesthetics, traditions, and combat styles.
- Example: Verdant could be expressed by a forest guardian, a botanical alchemist, or a travelling herbalist.
- Heroes should generally feel thematically coherent with their own background and culture, while their Aspect remains an affinity rather than a faction label.

## 2.4 Aspect matchup flavour

The mechanical matchup cycle has optional thematic explanations:

- **Verdant overcomes Tidal:** Growth can overtake or absorb flowing water.
- **Tidal overcomes Machine:** Water and corrosion wear down machinery.
- **Machine overcomes Verdant:** Engineered systems can control, cut through, or contain natural growth.
- **Hollow and Radiant oppose one another:** Hollow conceals or binds what Radiant reveals or restores; each can counter the other.

These explanations are flavour, not additional combat rules.

## 2.5 Character art direction

**Current chosen direction:** Stylized 2D comicbook / cel-shaded fantasy game art.

- Clean, bold linework with a clearly visible, darker and thicker outline around the entire character silhouette.
- Simplified shapes and slightly stylized proportions.
- Mostly flat colour areas with only one or two simple cel-shaded shadow tones.
- Minimal surface detail; avoid elaborate textures, tiny ornaments, painterly rendering and realistic lighting.
- Strong silhouette readability so characters remain recognizable at small roster and battle UI sizes.
- Character assets should be isolated on genuinely transparent backgrounds (alpha channel), without scenery, backdrop effects, frames or text.
- Aspect colours and motifs can inform a character's design, but heroes sharing an Aspect should still have distinct silhouettes, cultures and archetypes.

This art direction should be reused across heroes and, where appropriate, monsters, equipment and other illustrated assets.

## 2.6 Character relationships

- Extensive relationship systems are a low priority for the current design phase.
- The focus should remain on the sanctuary, hero collection, combat kits, and progression before developing a large relationship feature set.

---

# 3. Open Design Questions

The following questions are deliberately ordered by implementation dependency. The first group should be answered before the combat engine is balanced; the remaining systems can be designed afterward.

## 3.1 Combat questions to clarify first

1. **Turn structure:** Is combat divided into rounds (each living unit acts once in Speed order), or is it a continuous action queue? When do ties resolve, and when exactly do statuses tick and expire?
2. **Primary attribute formula:** What do Power, Magic and Focus each contribute? Do they directly scale damage/healing/shields, modify the Attack stat, or serve other functions? How do they combine with the skill's Attack coefficient?
3. **Targeting:** Should each skill have a fixed target rule, selected from a small shared list (one enemy, lowest-Health enemy, two enemies, all enemies, lowest-Health ally, all allies)? What happens when a chosen target is defeated before resolution?
4. **Ultimate gauge:** Are the current test values (100 maximum, +25 after a Basic Attack, +10 when hit) acceptable as a starting point? Does charge gained from a Basic Attack or reaction allow an Ultimate during the same turn, or only on the hero's next turn? Can gauge be reduced, blocked or overflow?
5. **Primary status rules:** What are the exact effects, durations, proc chances, refresh/stack rules and resistance checks for Rooted, Soaked, Jammed, Unravelled, Soulmarked and Bleed? Can multiple different statuses coexist on the same target?
6. **Reaction trigger and scope:** Confirm whether a reaction consumes both triggering statuses, whether it triggers only on enemies, and whether statuses applied by enemies can trigger reactions too. Should reaction effects be able to apply ordinary statuses, or should they remain separate effects with no reaction chaining?
7. **Reaction catalogue and tuning:** Are all 15 current reaction names and effect concepts acceptable as the initial set? Which effects should resolve immediately, and which should be temporary buffs/debuffs? Exact coefficients can be tuned after the trigger rules are confirmed.
8. **Aspect matchups and damage:** Is the 150% / 100% / 75% multiplier applied based on the attacking skill's Elemental Aspect versus the target's Aspect? Should Physical and non-damaging skills ignore Aspect matchups?
9. **Critical hits and secondary stats:** Do Critical Rate and Critical Damage affect every damaging skill, including reaction damage? Can healing or shields critically scale, or are they always fixed? Which secondary stats are needed for the first combat prototype?
10. **Rank balance:** Are the starting primary-attribute budgets (90 / 105 / 120 / 140) and rank coefficient ranges a suitable baseline? Should rank affect only starting stats and kit complexity, or also skill coefficients and effect strength?

## 3.2 Progression and game-loop questions

11. **Hero growth:** What are the per-level linear gains, level caps, and 10-level milestone upgrade effects? How does Promotion change stats and skills, and can it change a hero's rank without changing their identity?
12. **Team size and resonance:** Is four the fixed initial team size? How exactly should three-of-an-Aspect and mixed-Aspect resonance work in a four-hero team?
13. **Sanctuary jobs:** Which jobs belong to each of the proposed eight buildings? How should Aspect affinity, proficiency, hero rank and building upgrades affect output?
14. **Building progression:** Are all eight proposed buildings intended for the initial version, or should some unlock later? Which buildings introduce core systems versus optional production?
15. **Idle/offline progress:** Which activities continue offline, how is offline time capped, and are combat encounters simulated individually or summarized?
16. **Gacha and hero acquisition:** What summon rates, pity rules, duplicate handling and non-gacha acquisition sources should exist?

## 3.3 Implementation questions

17. **Technology foundation:** React + Vite + JavaScript is the recommended direction. Confirm whether to use plain JavaScript modules or add TypeScript later; keep the combat engine framework-independent either way.
18. **Data and saves:** How should hero, skill, status, reaction and building definitions be organized, and what save-versioning strategy should be used?
19. **Prototype scope:** Should the first playable prototype focus on a small set of heroes and enemies with combat simulation, before implementing the full sanctuary and gacha loop?

---

# 4. Quick Reference — Decisions So Far

- **Working project name:** Eternal Sanctuary (not confirmed as the final public title).
- **Game structure:** Gacha RPG with fully automated, idle-able turn-based combat and an idle sanctuary-management layer.
- **Hub:** One expandable sanctuary town.
- **Core buildings:** Hero Hall, Forge, Conservatory, Harbour, Grand Archive, Alchemical Laboratory, Spirit Sanctuary, Spirit Inn / Shrine.
- **Primary attributes:** Power, Magic, Focus.
- **Aspects:** Verdant, Tidal, Machine, Hollow, Radiant.
- **Aspect scope:** Fundamental affinities shared by multiple cultures, not factions.
- **Damage types:** Physical, Elemental, or no damage.
- **Physical baseline status:** Bleed.
- **Aspect statuses:** Rooted, Soaked, Jammed, Unravelled, Soulmarked.
- **Status reactions:** All 15 two-status combinations are intended core combat features (not shelved); exact trigger edge cases and balance values remain open.
- **Hero kit:** One Basic Attack and one automatically triggered Ultimate; no additional active skills. Passives are optional later; the first 25 heroes have none.
- **Turn order:** Higher Speed acts first.
- **Ultimate use:** Automatically replaces the Basic Attack when the individual Ultimate gauge is full; no separate cooldown.
- **Critical baselines:** 10% Critical Rate and 150% Critical Damage for all heroes.
- **Aspect advantage multipliers:** 150% / 100% / 75% for advantage / neutral / disadvantage.
- **Preferred team size:** Four regular heroes.
- **Starting ranks:** C, B, A, S, with S as the highest power tier; lower-rank heroes are intended to be promotable.
- **Level growth:** Linear increases per level, plus a separate multiplicative milestone upgrade every 10 levels. Promotion is a separate system.
- **Hero roster:** 25 first-batch heroes; see [`hero-roster.md`](hero-roster.md).
- **Art direction:** Simplified 2D comicbook / cel-shaded style, bold full-silhouette outlines, limited shading and transparent character backgrounds.
- **Technology direction:** React + Vite + JavaScript; keep combat logic in a framework-independent pure JavaScript engine.