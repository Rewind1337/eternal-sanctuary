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

Each skill explicitly declares its own scaling source. The intended default is the hero's **Primary Attribute**, but an individual skill may deliberately choose another of Power, Magic or Focus. A skill's scaling source is independent of its damage classification: Physical does not automatically mean Power, and Elemental does not automatically mean Magic.

**Still open:** The exact mechanical identities and formulas for the three attributes. Using **Health** or **Speed** as special scaling sources for selected skills is a possible future option, but is not approved for the initial roster.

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

**Attack stat note:** Attack remains in the current base-stat reference, but hero skills now explicitly scale from Power, Magic or Focus instead. Attack's final purpose in the combat formula is therefore open and should be reviewed before implementation.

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

**Current direction:**
- Heroes begin at level 1.
- The initial level cap and later cap increases are still to be finalized; the earlier level-10 cap is only a first progression sketch.
- Normal level-ups increase Power, Magic, Focus and relevant secondary stats by fixed, linear amounts. Exact per-level gains are open.
- Every 10 levels unlocks a **separate upgrade** that requires resources. A multiplicative stat improvement is the current direction, but its name, exact effects, multiplier and cost are open.
- Resources for these milestone upgrades may come from Expeditions, combat rewards and sanctuary activities such as the Conservatory / Greenhouse.
- Milestone upgrades are separate from normal linear growth and from **Rank Promotion**.
- Heroes are intended to be promotable from lower ranks toward S. Promotion rules, costs and effects are not designed yet.

**Open:** Level caps, per-level gains, milestone upgrade effects and resource costs, promotion stages and promotion materials.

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
- Damage classification: **Physical**, **Elemental**, or **no damage**.
- Scaling source: normally the hero's Primary Attribute (Power, Magic or Focus); a skill may explicitly select a different primary attribute.
- Targeting pattern and target count.
- Damage, healing, shielding, buff, debuff, control or another supported effect.
- Status application chance and duration, where relevant.

Damage classification and scaling source are independent. For example, a Physical skill can scale from Magic or Focus, and an Elemental skill can scale from Power. **Health and Speed may become special scaling sources for selected skills in the future, but this remains open and is not assumed for the initial roster.**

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
| Verdant | **Rooted** | Reduces Speed by 15% while active. | Working proposal |
| Tidal | **Soaked** | Increases incoming Physical damage by 10% while active. | Working proposal |
| Machine | **Jammed** | Prevents the target from gaining Ultimate gauge while active. | Working proposal |
| Hollow | **Unravelled** | Reduces resistance to status applications by 20% while active. | Working proposal |
| Radiant | **Soulmarked** | Damage dealt to the target restores a small amount of HP to the attacking team while active. | Working proposal |
| Physical | **Bleed** | Deals damage over time while active. | Status name decided; exact values open |

### Duration, reapplication and removal

- All buffs, debuffs and control effects use durations measured in the **affected unit's own Turns**, not global rounds.
- A duration decreases after the affected unit completes a skill action, whether Basic Attack or Ultimate. Example: 3 Turns → 2 → 1 → expires.
- Every direct status application in the first 25-hero roster lasts **1 Turn**. This is the chosen starting duration for this batch, not a permanent restriction on future heroes or effects.
- A faster unit may consume its own status durations more frequently by taking actions more often.
- Reapplication and stacking rules beyond the same-Aspect reaction proposal remain open; effects may refresh, stack, replace or follow individual status rules.
- Some future effects may be explicitly non-removable, but non-removable effects are out of scope for the initial hero roster.
- Bleed is the chosen Physical status. Any Aspect can apply it through a suitable Physical skill.
- The exact mechanics and values of the five Aspect statuses and Bleed remain to be finalized.

## 1.8 Status reactions

**Decided direction — core feature:** The 15 mixed-status reactions are part of the combat design and are intended to be implemented; they are not shelved. There are ten unique pairs among the five Aspect statuses, plus the five pairings between Bleed and an Aspect status. In addition, five same-Aspect repeat-application reactions are proposed below, which would bring the total to 20 if approved. Reactions should reward team composition while remaining fully automatic.

### Reaction resolution — partly decided, partly open

**Decided:**
- A reaction consumes the two primary statuses that triggered it.
- All 15 mixed-status pairings remain part of the intended combat system. Five same-Aspect repeat-application pairings are additionally proposed below.

**Still to define:**
- A reaction is expected to trigger when a second, different primary status is successfully applied to a unit that already has the other required status. Pair order is intended to be irrelevant.
- The catalogue is primarily written around enemies carrying the required statuses. Whether reactions can also trigger on allies, and whether enemy-applied statuses can trigger reactions against the player's team, remain open.
- Some selected reactions may apply a new primary Aspect status after consuming the two triggering statuses. This is an intentional design possibility that can reinforce Aspect identity; it should be reserved for specific reactions, not used everywhere. Breaker Wave's Soaked application is an existing example. The proposed same-Aspect reactions are triggered by reapplying an existing Aspect status and consume both the existing and incoming application.
- Whether a status reapplied by a reaction can immediately trigger another reaction, or only participate in a later ordinary application, remains open. Avoid accidental or infinite reaction chains.
- Reactions resolve per affected unit; multi-target skills can trigger separate reactions on multiple eligible units.
- Exact timing, status-consumption edge cases and values remain open.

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

### Proposed same-Aspect reactions — five additional pairings

**Recommendation:** Add one repeat-application reaction for each of the five Aspect statuses. This would expand the reaction catalogue from 15 mixed-status pairings to **20 total reactions**. These five additions are proposals for approval, not yet locked decisions.

**Proposed trigger rule:** If a unit already has an Aspect status and the same status is successfully applied to it again, consume the existing status and the new application, then trigger that Aspect's same-Aspect reaction. The status does not refresh or stack in this case. The reaction benefits the team that applied the second status, subject to a later decision about ally/enemy reaction scope.

| Repeated status | Reaction | Proposed team benefit |
|---|---|---|
| Rooted + Rooted | **Verdant Renewal** | Restores **10% of each ally's Max Health**. |
| Soaked + Soaked | **Rising Tide** | Grants all allies **+10% Evasion for 1 Turn**. |
| Jammed + Jammed | **Reinforced Circuit** | Grants each ally a shield equal to **10% of their Max Health for 1 Turn**. |
| Unravelled + Unravelled | **Veil Alignment** | Grants all allies **+10% Effect Accuracy for 1 Turn**. |
| Soulmarked + Soulmarked | **Dawn's Favor** | Grants all allies **+10% Life Leech for 1 Turn**. |

These effects are deliberately simple and mostly beneficial to the team. The names, effects and numbers are initial proposals and can be changed before implementation.

**Balance and implementation notes:**

- Reactions should be impactful enough to reward team composition, but simple enough to resolve automatically and predictably.
- The 15 mixed-status reactions are core requirements. The five same-Aspect repeat-application reactions are an additional proposal; if approved, the implementation should support all 20 pairings. Exact coefficients and durations can be tuned later.
- Exact damage, healing, shield values, durations, buff-steal rules, action-delay behaviour and Ultimate-gauge gains need a later balance pass.
- Reactions should use reusable effect definitions rather than 15–20 unrelated hard-coded combat routines.
- Individual hero Basic Attacks and Ultimates can apply primary statuses, while reaction logic remains shared across the roster.

## 1.9 Team composition and resonance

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

## 1.10 Sanctuary and hero assignments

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

## 1.11 Campaign progression and offline resources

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

## 3.1 Combat questions to clarify first

1. **Continuous queue timing:** What is the exact Speed-to-action-delay formula? How should initial order, equal-Speed ties and queued actions after a unit is defeated be handled?
2. **Skill scaling formula:** How should Power, Magic and Focus convert into damage, healing and shields? Should most skills use the hero's Primary Attribute by default? When should a skill deliberately scale from another primary attribute? Should Health or Speed ever be valid special scaling sources?
3. **Role-based targeting:** What simple target priority belongs to each combat role? Should Aspect advantage be a priority? Which skills allow a manual target override during active play, and what happens if a target is defeated before resolution?
4. **Ultimate gauge details:** The universal baseline is 100 maximum, +25 after a Basic Attack and +10 when hit. Should an Ultimate reset the gauge to zero? Can passives, Promotion effects or equipment modify generation later? Can charge be blocked, removed or overflow?
5. **Status effects:** What are the exact effects, application chances, durations and resistance checks for Rooted, Soaked, Jammed, Unravelled, Soulmarked and Bleed? Can different statuses coexist? Which reapplication rules apply to each status?
6. **Reaction scope and chaining:** Reactions consume both triggering statuses. Do they trigger on allies as well as enemies? Can enemy-applied statuses trigger reactions? Which selected mixed reactions should reapply a base status, and can that new status trigger another reaction? Should the five proposed same-Aspect reactions be included, and should their suggested team buffs/numbers change?
7. **Reaction catalogue and tuning:** Are the 15 names and concepts acceptable as the initial set? Which effects resolve immediately versus last for Turns? What are their coefficients, durations and exact effect definitions?
8. **Aspect matchups:** Confirm the 150% / 100% / 75% matchup multiplier for Elemental skills. Do Physical and non-damaging skills ignore Aspect matchups?
9. **Critical hits and secondary stats:** Do Critical Rate and Critical Damage affect every damaging skill, including reaction damage? Can healing or shields critically scale? Which secondary stats are needed for the first combat prototype?
10. **Rank balance:** Keep C/B/A/S primary-attribute budgets at 90 / 105 / 120 / 140 as the current baseline, with room for adjustment. How should skill coefficients be recalibrated for explicit attribute scaling?



## 3.2 Progression and game-loop questions

11. **Hero growth and milestone resources:** What are the exact linear gains per level, level caps and separate 10-level upgrade effects? Which resources and quantities do milestone upgrades require, and how are those resources split between Expeditions, combat and sanctuary production?
12. **Promotion:** How does Promotion change a hero's stats, skills and rank? How often can C/B/A heroes promote, and what materials are required?
13. **Team resonance and companion:** What are the exact five-hero resonance rules and mixed-Aspect bonuses? What role does the possible sixth-slot companion play, and does it act on the continuous queue?
14. **Campaign authoring:** What are the exact enemy formations for Chapter 1 Stages 9–10, the boss identities and modifiers, and the layouts of later Chapters? Will every Chapter use 10 Stages?
15. **Campaign idle rewards:** Are reward rates based on the currently reached Stage, highest cleared Stage or another checkpoint? Which resources are included at launch, and how do rates scale?
16. **Offline combat:** Is offline progress simulated as individual battles, summarized in bulk, or calculated from predefined campaign reward tables? What happens on a loss, and is there an offline time cap?
17. **Sanctuary jobs:** Which jobs belong to each of the eight buildings? How should Aspect affinity, proficiency, hero rank and building upgrades affect output? Is the proposed +50% effectiveness bonus at each hero's ideal workplace appropriate?
18. **Building progression:** Are all eight buildings available from the beginning, or should some unlock through campaign progress? Which buildings introduce core systems versus optional production?
19. **Gacha and hero acquisition:** What summon rates, pity rules, duplicate handling and non-gacha acquisition sources should exist?



## 3.3 Implementation questions

17. **Technology foundation:** React + Vite + JavaScript is the recommended direction. Confirm whether to use plain JavaScript modules or add TypeScript later; keep the combat engine framework-independent either way.
18. **Data and saves:** How should hero, skill, status, reaction and building definitions be organized, and what save-versioning strategy should be used?
19. **Prototype scope:** Should the first playable prototype focus on a small set of heroes and enemies with combat simulation, before implementing the full sanctuary and gacha loop?

---

# 4. Quick Reference — Decisions So Far

- **Working project name:** Eternal Sanctuary (not confirmed as the final public title).
- **Game structure:** Gacha RPG with fully automated, idle-able combat and a sanctuary-management layer.
- **Hub:** One expandable sanctuary town.
- **Core buildings:** Hero Hall, Forge, Conservatory, Harbour, Grand Archive, Alchemical Laboratory, Spirit Sanctuary, Spirit Inn / Shrine.
- **Primary attributes:** Power, Magic and Focus. Every skill explicitly selects its scaling source; the hero's Primary Attribute is the intended default.
- **Possible special scaling:** Health or Speed may be considered later; not approved for the initial roster.
- **Aspects:** Verdant, Tidal, Machine, Hollow, Radiant; fundamental affinities shared by multiple cultures.
- **Damage types:** Physical, Elemental, or no damage.
- **Physical baseline status:** Bleed.
- **Aspect statuses:** Rooted, Soaked, Jammed, Unravelled, Soulmarked.
- **Status duration:** Buffs, debuffs and control effects last a number of the affected unit's own Turns and tick down after that unit uses a skill. All direct status applications in the first 25-hero roster last 1 Turn.
- **Status reactions:** All 15 mixed-status combinations are intended core features. Both triggering statuses are consumed; selected reactions may reapply another primary status. Five additional same-Aspect repeat-application reactions are proposed, which would bring the total to 20 if approved.
- **Hero kit:** One Basic Attack and one automatically triggered Ultimate; no additional active skills. Passives may be introduced later; the first 25 heroes have none.
- **Turn system:** Continuous action queue; Speed controls the delay until a unit acts again. No global rounds.
- **Targeting:** Role-based autoplay priorities with skill-defined target patterns; manual target override during active play is a possible convenience.
- **Ultimate gauge:** 100 maximum, +25 after a Basic Attack, +10 when hit. Future passives, Promotion effects and equipment may modify the baseline.
- **Critical baselines:** 10% Critical Rate and 150% Critical Damage for all heroes.
- **Aspect advantage multipliers:** 150% / 100% / 75% for advantage / neutral / disadvantage.
- **Team size:** Five regular heroes; a companion may eventually occupy a sixth slot.
- **Aspect resonance:** Three-of-an-Aspect bonuses for Verdant, Tidal, Machine, Hollow and Radiant, plus a minor mixed-Aspect bonus.
- **Starting ranks:** C, B, A, S, with S as the highest power tier; lower-rank heroes are intended to be promotable.
- **Rank stat budgets:** Current starting baseline: C 90, B 105, A 120, S 140 total Power + Magic + Focus.
- **Level growth:** Linear increases per level, plus a separate resource-funded upgrade unlocked every 10 levels. Promotion is a separate system.
- **Campaign:** Predefined Chapters, Stages and Waves; Chapter 1 is planned for 10 Stages, with up to 5 enemies per Wave and Boss Stages every 5 Stages. Exact layouts are still being authored.
- **Offline rewards:** Campaign progress determines idle-resource output; reward calculation and offline cap remain open.
- **Hero roster:** 25 first-batch heroes; see [`hero-roster.md`](hero-roster.md).
- **Art direction:** Simplified 2D comicbook / cel-shaded style, bold full-silhouette outlines, limited shading and transparent character backgrounds.
- **Technology direction:** React + Vite + JavaScript; keep combat logic in a framework-independent pure JavaScript engine.
