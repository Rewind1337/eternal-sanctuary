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
- **Power**
- **Magic**
- **Focus**

Each skill explicitly declares a scaling source. The hero's Primary Attribute is the intended default, but an individual skill may deliberately use another primary attribute. A small number of future skills may scale from Health or Speed, but those are not used in the initial roster.

The skill coefficient is applied directly to the chosen stat. For example, a skill dealing **200% Focus damage** uses:

`Base Damage = Hero Focus × 2.00`

A hero with 150 Focus therefore starts with 300 base damage before Aspect matchups, Defence, critical hits and other modifiers. There is no separate Attack conversion stat or formula.

### Secondary combat stats

**Keep:**
- **Health** — determines how much damage a unit can survive.
- **Defence** — reduces incoming damage.
- **Speed** — determines how quickly a unit returns to the continuous action queue.
- **Critical Rate** — chance for direct damage to critically hit.
- **Critical Damage** — damage multiplier when a critical hit occurs.
- **Effect Accuracy** — percentage points added to the skill's displayed chance to apply a status.
- **Effect Resistance** — percentage points subtracted from the attacker's chance to apply a status.

**Removed from the current combat-stat model:**
- **Attack** — unnecessary because skills scale directly from Power, Magic, Focus, or a future Health/Speed exception.
- **Accuracy** — attacks do not miss in the current design.

**Shared starting baselines:**
- Critical Rate: **10%** for all heroes.
- Critical Damage: **150%** for all heroes.
- Effect Accuracy and Effect Resistance: **0% by default** unless a hero, item or other mechanic explicitly changes them. This is a working baseline.

**Status application chance:**

`Final Chance = clamp(Base Chance + Attacker Effect Accuracy − Target Effect Resistance, 0%, 100%)`

The values are additive percentage points. For example, a skill with a 40% base chance, used by a hero with +5% Effect Accuracy against a target with 0% Effect Resistance, has a 45% chance to apply its status. A target with 5% Effect Resistance would reduce that chance to 40%.

This chance formula applies to chance-based status applications. **Bleed is guaranteed whenever a skill specifies it** and does not use a chance roll, Effect Accuracy or Effect Resistance.

All attacks hit their selected targets in the current design. Effect Accuracy and Effect Resistance only affect chance-based status application, not whether an attack hits.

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

**Current direction:**
- Heroes begin at level 1.
- The initial level cap and later cap increases are still to be finalized; the earlier level-10 cap is only a first progression sketch.
- Normal level-ups increase Power, Magic, Focus and relevant secondary stats by fixed, linear amounts. Exact per-level gains are open.
- Every 10 levels unlocks a **separate upgrade** that requires resources. A multiplicative stat improvement is the current direction, but its name, exact effects, multiplier and cost are open.
- Resources for these milestone upgrades may come from Expeditions, combat rewards and sanctuary activities such as the Conservatory / Greenhouse.
- Milestone upgrades are separate from normal linear growth and from **Rank Promotion**.
- Heroes are intended to be promotable from lower ranks toward S. Promotion rules, costs and effects are not designed yet.
- **Planned hero-specific enhancement system:** Each hero should have an elaborate, dedicated upgrade path beyond normal levels, 10-level milestone upgrades, Promotion and equipment. Its structure, effects, resources and limits are still open.
- **Planned individual skill progression:** Each skill should be upgradeable separately. Basic Attack and Ultimate upgrades should be independent, rather than one shared skill level; exact upgrade levels, effects, costs and materials are still open.

**Open:** Level caps, per-level gains, milestone upgrade effects and resource costs, promotion stages and promotion materials, hero-specific enhancement design, and individual skill progression.

## 1.4 Skills and combat kits

### Hero skill slots

Every hero has two required skills:
1. **Basic Attack** — used automatically when the hero acts and their Ultimate gauge is not full.
2. **Ultimate** — automatically replaces the Basic Attack when the gauge is full.

- No other active skills. The player never has to choose, trigger or time a skill.
- Passives may exist later, including passives gained through a hero's kit, Promotion or equipment. The first 25-hero batch has no passives.
- Combat must always be fully idle-able.
- During active play, the player may optionally override the target of a skill that supports direct target selection. This is a targeting convenience, not manual skill activation and is not required for autoplay.

### Skill properties and scaling

Each skill explicitly defines:
- **Scaling source:** Power, Magic or Focus (normally the hero's Primary Attribute). Health and Speed are possible special sources for future skills, but are not used in the first roster.
- **Targeting pattern:** One target, multiple selected targets, random targets, all enemies, one or more allies, all allies, and similar reusable patterns.
- **Effect:** Damage, healing, shielding, buff, debuff, control or another supported effect.
- **Status application:** Status type, base chance and duration, where relevant. Bleed is guaranteed when listed; it has no application chance.

There is **no Physical / Elemental / no-damage classification**. Damage is a single common value. A skill may independently apply one of the five Aspect statuses or the Physical status Bleed. Applying Bleed does not turn the skill's damage into a separate damage type.

A skill that says **200% Focus damage** deals twice the acting hero's Focus as its base damage. Healing and shields similarly use the chosen scaling stat and coefficient, but do not pass through the enemy Defence or Aspect damage multiplier.

### Ultimate gauge

**Universal starting baseline:**
- Each hero has an individual Ultimate gauge with a maximum of **100 points**.
- A Basic Attack grants **25 gauge**.
- Receiving an enemy attack grants **10 gauge**.
- When the gauge reaches 100, the Ultimate automatically replaces that hero's next Basic Attack.
- The expected baseline is to reset the gauge after the Ultimate is used; exact reset and overflow handling should be verified in the combat prototype.
- Future passives, Promotion effects or equipment may modify or improve gauge generation. The values above are the shared baseline for every hero.

These are initial test values and should be tuned through simulations.

### Turn queue, actions and automation

**Decided: Continuous action queue — no global rounds.**
- Each unit takes an action, then returns to the queue after a delay determined by Speed.
- Higher Speed should generally let a unit act more frequently, not merely act earlier in a repeating round.
- A unit's **Turn** means one action taken by that unit.
- Buff, debuff and control durations decrease after the affected unit completes an action, whether it used a Basic Attack or Ultimate. A 3-Turn effect becomes 2 after that unit acts, then 1 after its next action, and expires after the following action.
- This per-unit Turn countdown applies to buffs, debuffs, control effects and damage-over-time effects unless an effect explicitly defines an exception.
- The Speed-to-delay formula, initial queue order, ties and event timing remain open.

**Automatic targeting — decided direction:**
- Each skill defines a targeting pattern, such as one selected enemy, a random enemy, multiple random enemies, all enemies, one or more random allies, or all allies.
- When a skill allows target selection, autoplay uses simple, role-based priorities to select an eligible target. The behaviour should be deterministic and understandable rather than elaborate.
- Aspect matchup advantage may be one targeting priority when relevant. Other possible priorities include lowest Health, highest threat, or an ally most in need of support; exact role priorities remain open.
- Skills that explicitly target random units remain random by design; the AI must not silently replace their random pattern with a preferred target.
- During active play, the player may optionally choose or override the target for a skill that supports direct target selection. This does not let the player activate or delay a skill; it only changes who the automatic action targets.

**Open:** Exact Speed timing formula, role-to-target priority rules, tie-breaking, handling of defeated targets and the limits of manual target override.

## 1.5 Damage calculation and Aspect matchups

### Damage has no type

- There is only one common damage value; no Physical or Elemental damage type.
- Skills may apply Rooted, Soaked, Jammed, Unravelled, Soulmarked or Bleed. The applied status is independent of the damage calculation.
- Any hero can apply Bleed. The status applied by a skill does not change the damage type, because damage has no type.
- The acting hero's **Aspect** is compared with each target's Aspect for every damage instance, regardless of which status the skill applies.
- Damage is resolved separately for each target. An area attack that hits enemies of different Aspects can therefore deal a different final amount to each one.

### Base damage

Every damaging skill declares a scaling stat and coefficient:

`Base Damage = Scaling Stat × (Coefficient ÷ 100)`

Examples:
- 100% Power = 1.00 × the hero's Power.
- 150% Magic = 1.50 × the hero's Magic.
- 200% Focus = 2.00 × the hero's Focus.

### Defence mitigation

**Selected baseline formula:**

`Damage After Defence = Incoming Damage × (100 ÷ (100 + Target Defence))`

For example, 50 Defence allows 66.7% of incoming damage through, reducing it by approximately 33.3%. Use this formula going forward. The constant 100 can still be revisited later if playtesting demonstrates a need to tune it.

### Combined direct-damage formula

`Final Damage = (Scaling Stat × Coefficient ÷ 100) × Aspect Multiplier × (100 ÷ (100 + Target Defence)) × Critical Multiplier × Other Damage Modifiers`

- Critical Multiplier is **1.00** on a normal hit, or the hero's Critical Damage divided by 100 on a critical hit (the 150% baseline is ×1.50).
- Other Damage Modifiers include applicable buffs, debuffs and reaction effects.
- Round only the final result to a whole number.
- The 100 in the Defence formula is a tunable constant, not a new character stat.

### Aspect matchup

The acting hero's Aspect is compared with the target's Aspect:
- Advantage: **×1.50**
- Neutral: **×1.00**
- Disadvantage: **×0.75**

The existing matchup structure remains:
- Verdant > Tidal
- Tidal > Machine
- Machine > Verdant
- Hollow ↔ Radiant
- Verdant, Tidal and Machine are neutral against Hollow and Radiant.

### Critical hits and other modifiers

- Critical Rate determines whether direct damage critically hits.
- Critical Damage is the direct-damage multiplier on a critical hit; the shared baseline of 150% means ×1.50.
- Buffs, debuffs, reaction modifiers and other applicable effects are applied as additional damage modifiers.
- Apply the final Defence and Aspect calculations, then round the final damage to a whole number. Exact ordering and stacking rules for multiple modifiers remain open.
- Healing and shielding use their skill's scaling stat and coefficient, then applicable healing or shield modifiers. They do not use enemy Defence or Aspect matchup multipliers.
- Critical hits on healing and shields are not part of the current baseline; whether they should ever be possible remains open.

The full order and stacking behaviour of damage modifiers should be tested in the combat simulator, but the base attribute calculation is direct and does not require an Attack conversion formula.

## 1.6 Status effects

There are six primary statuses: one for each Aspect and one Physical status. Their purposes are deliberately distinct so they cover different parts of combat.

| Source | Status | Unique mechanic | Current effect |
|---|---|---|---|
| Verdant | **Rooted** | Action frequency | Reduces Speed by **10% for 1 Turn**. |
| Tidal | **Soaked** | Damage mitigation | Reduces Defence by **10% for 1 Turn**. |
| Machine | **Jammed** | Ultimate resource generation | Reduces Ultimate gauge gained by the target from all sources by **50% for 1 Turn**. It does not remove gauge the target already has. |
| Hollow | **Unravelled** | Status resistance | Reduces Effect Resistance by **20 percentage points for 1 Turn**. |
| Radiant | **Soulmarked** | Target-linked life leech | Heroes dealing damage to the Soulmarked target restore Health equal to **10% of damage dealt for 1 Turn**. |
| Physical | **Bleed** | Guaranteed damage over time | Bleed is always applied when a skill specifies it. At the start of each of the affected unit's Turns while Bleed is active, before it acts, it deals ordinary damage equal to **10% of the affected unit's Max Health**. It has no Aspect matchup, cannot critically hit, and bypasses shields to damage Health directly; target Defence and other applicable non-Aspect damage modifiers still apply. |

The status names are decided. Rooted, Soaked, Jammed and Unravelled use the effects shown above as the current baseline. Soulmarked and ordinary Bleed retain their stated effects; balance values can still be revisited through playtesting.

### Shields

- A shield is a separate barrier value, not a status effect by default.
- Shields absorb incoming damage until depleted.
- **Working default:** A shield remains until depleted or the battle ends unless a skill or reaction explicitly gives it a duration.
- Shield stacking, replacement and refresh rules remain open.
- Reinforced Circuit is an immediate shield grant, not a 1-Turn status.

### Duration, reapplication and removal

- Status durations are measured in the **affected unit's own Turns**, not global rounds.
- A duration decreases after the affected unit completes a skill action, whether it used a Basic Attack or Ultimate.
- Every direct status application in the first 25-hero roster lasts **1 Turn**.
- A 1-Turn Bleed deals its damage at the start of the affected unit's next Turn, before that unit takes its action. It then expires after that Turn's action.
- Ordinary Bleed is not True Damage: it is based on 10% of the affected unit's Max Health, ignores Aspect matchups and critical hits, and bypasses shields, but it is still mitigated by Defence and affected by other applicable non-Aspect damage modifiers.
- When the same ordinary status is successfully applied again outside a reaction, compare durations: the new application replaces the existing one only if its duration is longer. An equal or shorter application does not refresh, shorten or stack the existing status.
- Same-Aspect repeats and Bleed + Bleed are handled by their reaction rules below rather than ordinary reapplication.
- Some future effects may be explicitly non-removable, but non-removable effects are out of scope for the initial hero roster.
- A faster unit may consume its own status durations more frequently by taking actions more often.

These six statuses operate on different combat mechanics: Speed, Defence, Ultimate gauge, Effect Resistance, life leech against a marked target, and damage over time. They should not be collapsed into interchangeable damage or stat debuffs.

## 1.7 Status reactions

**Core direction:** Reactions are a central combat feature. The complete system contains **21 pairings**:
- 10 combinations between two different Aspect statuses.
- 5 combinations between an Aspect status and Bleed.
- 5 same-Aspect repeat-application reactions.
- 1 Bleed + Bleed reaction.

### Shared trigger rules

- A reaction triggers when the second status application is successful. A failed chance roll does not trigger a reaction; Bleed has no chance roll and is always successfully applied when specified.
- For two different statuses, the affected unit must already have one status when the other is successfully applied.
- For same-status reactions, the affected unit must already have that status when another successful application of the same status is attempted.
- Both triggering applications are consumed. **No copy of either status remains** after the reaction.
- The reaction resolves once per affected unit. Multi-target skills can trigger separate reactions on multiple eligible targets.
- Reactions are not damage types; they are effect events caused by status combinations.
- The five same-Aspect reactions apply their beneficial effect to the **hero/unit that successfully applied the second status**. They do not affect the whole team.
- Skills used by heroes on the player's team apply primary status effects to enemies, not allies. Therefore, the player's own status-combination reactions currently trigger on enemies. A reaction's result may still grant a beneficial status or other effect to an ally, including the hero that triggered it.
- Enemy skills and whether enemy-applied statuses can trigger reactions against the player's team are not yet designed.
- Some mixed reactions may apply a new primary status as part of their effect. This is intentional and should be limited to specifically defined reactions. Whether a newly applied status can immediately trigger another reaction remains open; avoid accidental or infinite chains.

### Reaction damage

- Damage dealt directly by a reaction does **not** use an Aspect matchup multiplier. It receives no Advantage, Neutral or Disadvantage multiplier.
- Reaction damage still goes through the target's Defence mitigation and other normal damage processing, including applicable critical, buff, debuff and damage modifiers.
- For a reaction that damages multiple targets, resolve Defence and other applicable modifiers separately for each target.

### 10 different-Aspect pairings

All values below are **working effect proposals** for the first balance pass.

| Status combination | Reaction | Effect |
|---|---|---|
| Rooted + Soaked | **Mirebloom** | Deals bonus damage equal to **100% of the triggering skill's scaling stat** to the affected target. |
| Rooted + Jammed | **Rootbreaker** | Removes the target's shield up to an amount equal to **25% of its Max Health**. |
| Rooted + Unravelled | **Nightbloom** | Reduces the target's Critical Rate by **15 percentage points for 1 Turn**. |
| Rooted + Soulmarked | **Soulbloom** | Removes **1 negative status** from the triggering hero. |
| Soaked + Jammed | **Corrosion** | Reduces the target's damage dealt by **20% for 1 Turn**. |
| Soaked + Unravelled | **Black Tide** | Removes **1 positive buff** from the target. |
| Soaked + Soulmarked | **Soultide** | Applies the **Soultide** status to the triggering hero: **10% of damage dealt to the affected target is also converted into a shield for the triggering hero for 1 Turn**. |
| Jammed + Unravelled | **Overdrive** | Grants the triggering hero **25 Ultimate gauge** immediately. |
| Jammed + Soulmarked | **Soulforge** | Grants the triggering hero **+20% Defence for 1 Turn**. |
| Unravelled + Soulmarked | **Eclipse** | Copies **1 positive buff** from the target to the triggering hero. The copied buff retains its remaining duration. |

### 5 Aspect + Bleed pairings

| Status combination | Reaction | Effect |
|---|---|---|
| Bleed + Rooted | **Splinterburst** | Deals bonus damage equal to **125% of the triggering skill's scaling stat** to the affected target, ignoring **25% of its Defence**. |
| Bleed + Soaked | **Breaker Wave** | Deals damage equal to **60% of the triggering skill's scaling stat** to all enemies. |
| Bleed + Jammed | **Shatterpoint** | Removes **30 Ultimate gauge** from the affected target. |
| Bleed + Unravelled | **Nullstrike** | Prevents the affected target from receiving positive buffs for **1 Turn**. |
| Bleed + Soulmarked | **Last Rite** | Heals the allied unit with the lowest current Health for **20% of the triggering hero's scaling stat**. |

### 5 same-Aspect repeat-application reactions

These use the exact effect recipients and values below. The beneficial effect is applied only to the **hero that successfully applied the second status**.

| Repeated status | Reaction | Effect |
|---|---|---|
| Rooted + Rooted | **Verdant Renewal** | Immediately heals the triggering hero for **10% of their Max Health**. This is a reaction effect, not a status. |
| Soaked + Soaked | **Rising Tide** | Applies the **Rising Tide** status to the triggering hero: **+25% Speed for 1 Turn**. |
| Jammed + Jammed | **Reinforced Circuit** | Immediately grants the triggering hero a shield equal to **10% of their Max Health**. This is a reaction effect, not a status. |
| Unravelled + Unravelled | **Veil Alignment** | Applies the **Veil Alignment** status to the triggering hero: **+10 percentage points Effect Accuracy for 1 Turn**. |
| Soulmarked + Soulmarked | **Dawn's Favor** | Applies the **Dawn's Favor** status to the triggering hero: **+10% Life Leech for 1 Turn**. |

### Bleed + Bleed

| Repeated status | Reaction | Effect |
|---|---|---|
| Bleed + Bleed | **Hemorrhage** | Consumes both Bleed applications and applies **Hemorrhage** to the affected target for **1 Turn**. At the start of that target's next Turn, before it acts, Hemorrhage deals **10% of the affected unit's Max Health as True Damage**. The full amount is dealt directly to Health. |

**Status versus reaction clarification:**
- **Verdant Renewal** is an immediate healing event, not a status.
- **Reinforced Circuit** is an immediate shield grant, not a status. The shield follows the general shield rules.
- **Rising Tide**, **Veil Alignment**, **Dawn's Favor** and **Soultide** are actual beneficial statuses applied to the triggering hero for 1 Turn.
- **Hemorrhage** is an amplified Bleed status applied to the affected target for 1 Turn. At the start of the affected unit's next Turn, before it acts, it deals True Damage equal to **10% of that unit's Max Health**. This exact amount is dealt directly to Health and cannot be changed by Defence, shields, Aspect matchups, critical hits, buffs, debuffs or any other damage modifier. Neither ordinary Bleed nor Hemorrhage can critically hit. Both bypass shields; only Hemorrhage bypasses all other mitigation and modifiers.
- The rest of the reactions are effect events or explicitly described temporary effects, not new primary Aspect statuses.

The 21 reaction concepts are intended to cover different outcomes: direct damage, True Damage, shield removal, buffs, debuffs, dispels, cleansing, healing, shielding, gauge manipulation and damage prevention. Damage-dealing reactions use Defence and normal damage modifiers but skip Aspect matchups; Hemorrhage is the explicit True Damage exception. All coefficients and values are first-pass proposals and need simulation.

## 1.8 Team composition and resonance

### Team size

- **Decided:** The regular combat team has **five hero slots**.
- A companion may eventually occupy an additional **sixth slot** and act as a special team member. Whether it acts like a full hero, how it gains actions, and whether it affects Aspect resonance are open.

### Team resonance

**Retained baseline concept:** Team composition provides bonuses based on Aspect combinations.

- **3 Verdant:** Increased regeneration.
- **3 Tidal:** Increased evasion.
- **3 Machine:** Increased armour.
- **3 Hollow:** Increased ability effectiveness.
- **3 Radiant:** Increased life leech.
- **Two different Aspects:** A minor combined bonus.

The five-hero team size is decided. Exact bonus values, how the mixed-Aspect bonus is calculated, and how a possible sixth-slot companion interacts with resonance remain open.

## 1.9 Sanctuary and hero assignments

### Functional purpose

- The sanctuary is the central hub and an important idle / management system.
- Buildings provide jobs and activities rather than acting only as navigation menus.
- Assigned heroes generate resources, perform research, craft, explore, tend companions, or carry out other tasks over time.
- Hero Aspect and personal job proficiency can affect assignment effectiveness.
- Job specialisation should give lower-rank heroes a useful role outside combat.
- Every C/B hero has one ideal workplace; every A/S hero has two. The first hero roster defines a profession and preferred building(s) for each character.
- **Working proposal:** A hero assigned to an ideal workplace receives +50% assignment effectiveness there. The exact affected output should be consistent with the activity (production, research, tending, etc.) and is still open.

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

## 1.10 Campaign progression and offline resources

### Campaign structure

**Decided direction:**
- The player progresses through a predefined campaign made of **Chapters**, each containing multiple **Stages**.
- Each Stage contains **1–3 Waves** of enemies.
- Each Wave can contain up to **five enemies**.
- Chapter, Stage, Wave and enemy layouts are predefined authored content, not randomly generated encounters.
- The initial plan is for **Chapter 1 to contain 10 Stages**. The structure and stage count of later Chapters remain open.
- The player's five-hero team may face fewer than five enemies in early campaign content; this is an intentional early-game ramp.

### Chapter 1 — initial enemy ramp

The following opening structure has been specified:

| Stages | Enemies per Wave | Waves per Stage | Status |
|---|---:|---:|---|
| Stage 1 | 1 | 3 | Decided |
| Stages 2–3 | 2 | 3 | Decided |
| Stages 4–8 | 3 | 3 | Working interpretation of the stated five-stage ramp |
| Stages 9–10 | Not yet specified | Not yet specified | Open; Stage 10 is still a Boss Stage |

Every fifth Stage (5, 10, 15, and so on) is intended to be a **Boss Stage**:
- One enemy on the final Wave is designated as the boss.
- The boss uses the normal enemy design plus a substantial stat increase.
- Initial boss-stat concept: **+100% Health and primary attributes (Power, Magic and Focus)**, approximately **+25% Speed**, and a modest increase to Critical Rate.
- These modifiers are proposals for the first balance pass, not final values. Whether Attack, Defence or other stats receive separate modifiers remains open.

The precise Chapter 1 layouts for Stages 9–10, all boss identities and future Chapter layouts need to be authored later.

### Campaign rewards and offline progression

- Campaign progress determines the player's ongoing idle-resource output.
- Intended resource categories include a hero EXP resource (the current "food" concept), currency such as Gold, and additional resource types introduced later.
- Resource output is expected to improve as the player advances through the campaign. Whether rates use the currently reached Stage, highest cleared Stage, current Chapter or another checkpoint is open.
- Expeditions, combat and sanctuary activities (including the Conservatory / Greenhouse) are potential sources of resources used for the separate 10-level hero upgrades.
- **Open:** Offline combat simulation, how campaign progress is translated into per-time resource rates, whether offline rewards require combat simulation or are calculated from a reward table, and the maximum offline time cap. No offline cap has been selected.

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

## 3.1 Remaining combat questions

1. **Modifier order:** Should critical hits, buffs/debuffs and other normal modifiers multiply independently? Are there desired additive modifiers, stacking rules or caps?
2. **Critical healing and shields:** Should healing and shields remain unable to critically hit, or should a future character/build be able to crit-heal?
3. **Reaction chaining:** Can statuses applied by a reaction trigger another reaction immediately, or should reactions resolve only once per original skill action?
4. **Reaction tuning:** Are the 21 reaction names and effect concepts acceptable? Which individual values should be adjusted before implementation?
5. **Hemorrhage reapplication:** What should happen if another Bleed application hits a target that is already affected by Hemorrhage?
6. **Effect Accuracy / Resistance:** Should the additive percentage-point formula be used for all chance-based status applications, with the final chance clamped between 0% and 100%? Bleed is excluded because its application is guaranteed.
7. **Enemy reactions:** Should enemy-applied statuses be able to trigger reactions against the player's team?
8. **Speed queue and targeting:** What is the exact Speed-to-action-delay formula, tie-breaking behaviour and handling of defeated units? What target priorities should each role use, and which skill patterns permit manual target override during active play?

## 3.2 Progression and game-loop questions

10. **Level growth and milestone resources:** What are the exact linear gains per level, level caps and separate 10-level upgrade effects? Which resources and quantities do milestone upgrades require, and how are those resources split between Expeditions, combat and sanctuary production?
11. **Promotion:** How does Promotion change a hero's stats, skills and rank? How often can C/B/A heroes promote, and what materials are required?
12. **Hero-specific enhancement:** What structure should the separate, elaborate hero upgrade path use (for example, linear tiers, branching paths, a node grid or a hybrid)? Which stats, traits or other parts of a hero can it improve? What are its costs, limits and reset rules?
13. **Individual skill upgrades:** How should Basic Attack and Ultimate be upgraded independently? Do upgrades only improve numbers, or can milestones add effects, change targeting or unlock new mechanics? What are the maximum skill levels and upgrade costs?
14. **Equipment progression:** What equipment slots, item rarities, stats, sets, crafting, refinement and upgrade rules should exist? How should equipment interact with hero-specific upgrades and Promotion?
15. **Team resonance and companion:** What are the exact five-hero resonance rules and mixed-Aspect bonuses? What role does the possible sixth-slot companion play, and does it act on the continuous queue?
16. **Campaign authoring:** What are the exact enemy formations for Chapter 1 Stages 9–10, the boss identities and modifiers, and the layouts of later Chapters? Will every Chapter use 10 Stages?
17. **Campaign idle rewards:** Are reward rates based on the currently reached Stage, highest cleared Stage or another checkpoint? Which resources are included at launch, and how do rates scale?
18. **Offline combat:** Is offline progress simulated as individual battles, summarized in bulk, or calculated from predefined campaign reward tables? What happens on a loss, and is there an offline time cap?
19. **Sanctuary jobs:** Which jobs belong to each of the eight buildings? How should Aspect affinity, proficiency, hero rank and building upgrades affect output? Is the proposed +50% effectiveness bonus at each hero's ideal workplace appropriate?
20. **Building progression:** Are all eight buildings available from the beginning, or should some unlock through campaign progress? Which buildings introduce core systems versus optional production?
21. **Gacha and hero acquisition:** What summon rates, pity rules, duplicate handling and non-gacha acquisition sources should exist?



## 3.3 Implementation questions

22. **Technology foundation:** React + Vite + JavaScript is the recommended direction. Confirm whether to use plain JavaScript modules or add TypeScript later; keep the combat engine framework-independent either way.
23. **Data and saves:** How should hero, skill, status, reaction and building definitions be organized, and what save-versioning strategy should be used?
24. **Prototype scope:** Should the first playable prototype focus on a small set of heroes and enemies with combat simulation, before implementing the full sanctuary and gacha loop?

---

# 4. Quick Reference — Decisions So Far

- **Working project name:** Eternal Sanctuary (not confirmed as the final public title).
- **Game structure:** Gacha RPG with fully automated, idle-able combat and a sanctuary-management layer.
- **Hub:** One expandable sanctuary town.
- **Core buildings:** Hero Hall, Forge, Conservatory, Harbour, Grand Archive, Alchemical Laboratory, Spirit Sanctuary, Spirit Inn / Shrine.
- **Primary attributes:** Power, Magic and Focus. Every skill explicitly selects its scaling source; the hero's Primary Attribute is the intended default.
- **Damage model:** One common damage value; no Physical/Elemental damage types. Base damage is scaling stat × coefficient ÷ 100.
- **Possible special scaling:** Health or Speed may be considered later; not used in the initial roster.
- **Secondary stats:** Health, Defence, Speed, Critical Rate, Critical Damage, Effect Accuracy and Effect Resistance. Attack and Accuracy are removed.
- **Status chance:** Base chance + attacker Effect Accuracy − target Effect Resistance, clamped to 0–100% for chance-based statuses. Bleed is guaranteed and ignores this formula.
- **Aspects:** Verdant, Tidal, Machine, Hollow, Radiant; fundamental affinities shared by multiple cultures. Apply the attacker's Aspect matchup separately to each target hit.
- **Primary statuses:** Rooted (-10% Speed), Soaked (-10% Defence), Jammed (-50% Ultimate gauge gained), Unravelled (-20 percentage points Effect Resistance), Soulmarked (10% damage-to-Health return) and guaranteed Bleed (10% of the affected unit's Max Health as ordinary damage at the start of each affected Turn while active; no Aspect matchup or critical hits; bypasses shields but still uses Defence and other applicable non-Aspect modifiers).
- **Status duration:** Effects last a number of the affected unit's own Turns. Direct statuses in the first 25-hero roster last 1 Turn. Reapplication outside reactions replaces an existing status only when the new duration is longer.
- **Reactions:** 21 total pairings: 15 different-status combinations, five same-Aspect repeat reactions and Bleed + Bleed. Both triggering applications are consumed; Bleed + Bleed creates 1-Turn Hemorrhage, which deals 10% of the affected unit's Max Health as fixed True Damage directly to Health.
- **Bleed damage:** No Aspect matchup or critical hits; bypasses shields, but ordinary Bleed is still mitigated by Defence and other applicable non-Aspect damage modifiers.
- **Reaction damage:** No Aspect matchup multiplier; target Defence and other normal damage modifiers still apply. Hemorrhage is fixed True Damage that bypasses Defence, shields and all other modifiers.
- **Same-Aspect reaction recipients:** Verdant Renewal, Rising Tide, Reinforced Circuit, Veil Alignment and Dawn's Favor affect the hero that applied the second status.
- **Hero kit:** One Basic Attack and one automatically triggered Ultimate; no additional active skills. Passives may be introduced later; the first 25 heroes have none.
- **Turn system:** Continuous action queue; Speed controls the delay until a unit acts again. No global rounds.
- **Targeting:** Role-based autoplay priorities with skill-defined target patterns; manual target override during active play is a possible convenience.
- **Ultimate gauge:** 100 maximum, +25 after a Basic Attack, +10 when hit. Future passives, Promotion effects and equipment may modify the baseline.
- **Critical baselines:** 10% Critical Rate and 150% Critical Damage for all heroes.
- **Aspect advantage multipliers:** 150% / 100% / 75% for advantage / neutral / disadvantage.
- **Team size:** Five regular heroes; a companion may eventually occupy a sixth slot.
- **Starting ranks:** C, B, A, S, with S as the highest power tier; lower-rank heroes are intended to be promotable.
- **Rank stat budgets:** Current starting baseline: C 90, B 105, A 120, S 140 total Power + Magic + Focus.
- **Level growth:** Linear increases per level, plus a separate resource-funded upgrade unlocked every 10 levels. Promotion is a separate system.
- **Campaign:** Predefined Chapters, Stages and Waves; Chapter 1 is planned for 10 Stages, with up to 5 enemies per Wave and Boss Stages every 5 Stages. Exact layouts are still being authored.
- **Offline rewards:** Campaign progress determines idle-resource output; reward calculation and offline cap remain open.
- **Hero roster:** 25 first-batch heroes; see [`hero-roster.md`](hero-roster.md).
- **Art direction:** Simplified 2D comicbook / cel-shaded style, bold full-silhouette outlines, limited shading and transparent character backgrounds.
- **Technology direction:** React + Vite + JavaScript; keep combat logic in a framework-independent pure JavaScript engine.
