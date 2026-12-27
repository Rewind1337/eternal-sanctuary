# Eternal Sanctuary — Game Design Document

> Working design document. Confirmed decisions and current proposals are labelled separately so that ideas are not mistaken for locked mechanics.
> The [canonical Hero Roster](hero-roster.md) is the source of truth for all 25 heroes, including names, titles, identities, stats and skills. Its character specifications are locked to the existing artwork. This document defines shared systems; individual hero details belong in the roster.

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

This chance formula applies to chance-based status applications. **Bleed is guaranteed whenever a skill specifies it** and does not use a chance roll, Effect Accuracy or Effect Resistance. A weapon passive may itself have a fixed chance to activate; if an activated weapon effect applies Bleed, Bleed remains guaranteed without a second roll. Other chance-based primary statuses from weapons use the same formula as skills.

All attacks hit their selected targets in the current design. Effect Accuracy and Effect Resistance only affect chance-based status application, not whether an attack hits.

### Hero identity

- A hero has an **Aspect affinity**; an Aspect does not determine the hero's culture or faction.
- A hero's Aspect, personal specialisation, and job proficiency can influence how effective they are at town assignments.
- A hero who is not particularly strong in combat can still be valuable as a specialist in the sanctuary.

## 1.3 Hero ranks and progression

### Rank promotion

**Decided direction:**
- The four ranks, from lowest to highest, are **C → B → A → S**. S is the highest rank; no rank above S is currently planned. Additional endgame progression beyond the systems already listed is intentionally deferred until the existing progression systems have been implemented and balanced.
- Every hero can eventually be promoted to S, regardless of starting rank.
- Rank Promotion is a distinct system from normal levels, 10-level stat breakthroughs, the shared hero-enhancement path, individual skill upgrades and equipment.
- A promotion requires the common currency (working name: **Aether**), rank-promotion materials and Hero Shards belonging to that specific hero.
- Duplicate summons convert into that hero's Hero Shards. Duplicates accelerate investment but are not an absolute requirement: Hero Shards should also have gameplay acquisition routes.
- Promotion improves the hero's overall stat potential and may unlock additional opportunities in the hero-enhancement or skill-upgrade tracks. Exact rank bonuses and unlocks remain open.
- **Hero titles are always visible**, including at starting Rank C. Rank no longer controls title visibility.

### Hero levels and experience

**Working baseline:**
- Heroes begin at level 1. The released level ceiling is configurable; there is no permanent maximum level. The current three-tier star artwork supports 18 breakthroughs through level 180, without committing to releasing all 180 levels immediately.
- Normal level-ups increase Power, Magic, Focus, Health, Defence and Speed using fixed per-level growth values. Exact base gains are still to be designed.
- Heroes earn experience through combat while participating in the player's fighting team and through the designated idle team. They can also be levelled manually with experience items.
- Experience items have three proposed tiers:
  - **Experience Wisp** — 1 experience unit.
  - **Experience Tome** — 25 experience units.
  - **Experience Codex** — 625 experience units.
- Each higher item is worth 25 times the previous tier. These names and values are working proposals and can be renamed or tuned.
- Using experience items also costs Aether. The currency cost depends on the item tier and quantity used.
- Experience cannot be banked past a level cap or a required breakthrough. If an item provides more experience than is needed to reach the next blocked level, the excess is lost. For example, using a large item at level 8 may take the hero to level 10, with the remaining experience wasted until the level-10 breakthrough is purchased.

### 10-level stat breakthroughs

- Display six permanent star slots. Breakthroughs 1–6 fill Tier I, 7–12 replace those stars from left to right with Tier II, and 13–18 replace them with Tier III. For example, eight completed breakthroughs display two Tier II and four Tier I stars; thirteen display one Tier III and five Tier II stars. Render from completed breakthroughs, not hero level. Unfilled slots use an empty CSS treatment. The star artwork capacity is separate from the configurable released level ceiling.

**Decided direction; exact balance values remain a working proposal:**
- A separate breakthrough is available at every 10-level milestone: every multiple of 10 within the released progression range.
- Each breakthrough costs resources and grants a **10% multiplicative increase to the hero's current base stats**.
- After each breakthrough, the per-level linear stat gains used for all subsequent level-ups are also increased by **10%**. The increase compounds multiplicatively at each later breakthrough, creating the intended exponential growth curve.
- These breakthroughs do not change the hero's Rank and are separate from Rank Promotion and Aspect-attuned 20-level materials.
- The precise scope of "base stats", rounding, costs and whether any release-ceiling breakthrough has an additional capstone purpose remain open.

### 20-level Aspect material progression

**Working proposal based on the chosen resource structure:**
- In addition to 10-level stat breakthroughs, hero level progression uses materials tied to the hero's own Aspect.
- There are five material tiers for each of the five Aspects, creating **25 Aspect-specific material variants** overall.
- Proposed tier names, using the same tier name across all Aspects:
  1. **Faint [Aspect] Shard**
  2. **Greater [Aspect] Shard**
  3. **[Aspect] Orb**
  4. **Greater [Aspect] Orb**
  5. **[Aspect] Heart**
- Examples include Faint Verdant Shard, Greater Hollow Shard, Tidal Orb, Greater Machine Orb and Radiant Heart.
- The required material tier advances every 20 hero levels. The five tiers correspond to the five 20-level portions of the level-1-to-100 journey.
- These materials are used with Aether for the relevant level-progression breakthrough; they are separate from Rank Promotion materials and the 10-level multiplicative stat breakthrough.
- The exact transaction points, quantities and whether the fifth tier is consumed at level 100 as a final capstone are still open.

### Hero enhancement path

**Decided structure: one shared eight-node path applied to every hero.**
- Every hero has the same eight sequential enhancement nodes. There are no branches, alternate paths or individually authored node effects for each hero in the current design.
- The path is purchased in order. The player cannot skip a node, even after reaching the level required for a later node.
- The hero-level gates are 20, 40, 60, 80, 100, 120, 140 and 160 for nodes 1–8 respectively. One node unlocks per milestone.
- The shared node template is:

| Node | Shared effect | Notes |
|---:|---|---|
| 1 | **+10% Primary Attribute** | Automatically uses the hero's declared Primary Attribute: Power, Magic or Focus. |
| 2 | **+10 percentage points Effect Accuracy** | Additive percentage points for chance-based status applications, not a 10% relative multiplier. |
| 3 | **+10% Max Health** | Multiplicative increase to the hero's base Max Health. |
| 4 | **Statuses applied by this hero last +1 Turn** | Applies to statuses directly applied by the hero's own skills. Exact exceptions and interaction with reaction effects need to be defined. |
| 5 | **+10% Primary Attribute** | Uses the same attribute as node 1. |
| 6 | **+10 percentage points Effect Resistance** | Additive percentage points against incoming chance-based status applications. |
| 7 | **+10% Defence** | Multiplicative increase to the hero's base Defence. |
| 8 | **Increased Ultimate gauge gain** | Applies to Ultimate gauge gained by this hero; the exact amount and included sources remain open. |

- Nodes 1 and 5 are data-driven: the node definition is shared and the affected stat is resolved from the hero's Primary Attribute. For example, a Focus-primary hero receives +10% Focus from each node.
- Nodes 2, 3, 4, 6, 7 and 8 are identical across the full roster. The data should store shared node-template IDs rather than copying the same effect description into 25 separate hero definitions.
- The listed +10% stat values and +10 percentage-point Effect Accuracy/Resistance values are the current proposed template values. The duration and Ultimate-gauge effects, stacking rules and final balance values still require playtesting.
- Hero identity remains primarily defined by each hero's fixed kit. This path is universal progression rather than a branching build system; equipment provides additional build variety through attribute-restricted gear, set bonuses and automatic unique weapon effects.
- Store the eight node definitions once. Each hero needs only a reference to the shared path and its Primary Attribute. Add a hero-specific override only if a future character has a deliberate exception.

**Progression workload note:** Each hero has 24 total upgrade slots (eight hero nodes, eight Basic Attack nodes and eight Ultimate nodes), but the effects are designed as shared templates. The intended authoring workload is eight shared hero-node definitions plus eight shared skill-node definitions, with a small number of conditional variants and exceptional overrides rather than 24 bespoke entries for every hero.

## 1.4 Skills and combat kits

### Hero skill slots

Every hero has two required skills:
1. **Basic Attack** — used automatically when the hero acts and their Ultimate gauge is not full.
2. **Ultimate** — automatically replaces the Basic Attack when the gauge is full.

- No other active skills. The player never has to choose, trigger or time a skill.
- The first 25-hero batch has no intrinsic kit passives. Each equipped named-family weapon adds one automatic, definition-specific damage-triggered passive; starter-family weapons have none (see §1.15 and [item-roster.md](item-roster.md)); this does not add another active skill, change the canonical skill kits or require manual input. Other intrinsic hero/Promotion passives may exist later.
- Combat must always be fully idle-able.
- During active play, the player may optionally override an eligible **enemy** target for a skill that supports direct enemy selection. The player can never manually select an ally target; ally effects are resolved automatically using `all-allies`, `lowest-health-ally`, optional `random-ally` or `self`.

### Skill properties and scaling

Each skill explicitly defines:
- **Scaling source:** Power, Magic or Focus (normally the hero's Primary Attribute). Health and Speed are possible special sources for future skills, but are not used in the first roster.
- **Targeting patterns:** Enemy and ally effect-target patterns are declared separately. Enemy patterns include `single`, `lowest-health-enemy`, random groups, adjacency, bounce, multi-hit and `all-enemies`. Ally support patterns include `all-allies`, `lowest-health-ally`, optional `random-ally` and `self`.
- **Effect:** Damage, healing, shielding, buff, debuff, control or another supported effect.
- **Status application:** Status type, base chance and duration, where relevant. Bleed is guaranteed when listed; it has no application chance.

There is **no Physical / Elemental / no-damage classification**. Damage is a single common value. A skill may independently apply one of the five Aspect statuses or the Physical status Bleed. Applying Bleed does not turn the skill's damage into a separate damage type.

A skill that says **200% Focus damage** deals twice the acting hero's Focus as its base damage. Healing and shields similarly use the chosen scaling stat and coefficient, but do not pass through the enemy Defence or Aspect damage multiplier.

### Individual skill upgrade tracks

**Decided structure: each Basic Attack and Ultimate has its own shared eight-node track.**
- Every hero's Basic Attack and Ultimate are upgraded independently. Each skill has its own node progress from 1–8.
- Every skill uses the same eight node positions, and nodes must be purchased in order. Reaching a later level gate does not allow the player to skip an earlier node.
- The hero-level gates are 20, 40, 60, 80, 100, 120, 140 and 160 for nodes 1–8 respectively. One node unlocks per milestone.
- The shared node template is:

| Node | Shared effect | Basic Attack behaviour | Ultimate behaviour |
|---:|---|---|---|
| 1 | **Primary coefficient increase** | Increase the skill's damage coefficient by **20 percentage points** where it deals damage. | Increase the skill's primary numerical coefficient (damage, healing or shield) by **20 percentage points**, where a coefficient exists. |
| 2 | **Ultimate gauge economy** | Increases the gauge this Basic Attack grants to its user. | Reduces the amount of Ultimate gauge this hero needs to accumulate before this Ultimate can activate. |
| 3 | **Status chance or numerical fallback** | Increases the chance of applying a chance-based status; if there is no chance-based status, increases the skill's primary damage/effect magnitude instead. | Same shared rule for the Ultimate's chance-based status or primary numerical effect. |
| 4 | **Ultimate gauge economy** | Further increases gauge gained from this Basic Attack. | Further reduces the gauge threshold for this Ultimate. |
| 5 | **Primary coefficient increase** | A further **20 percentage-point** coefficient increase, where applicable. | A further **20 percentage-point** increase to its primary numerical coefficient, where applicable. |
| 6 | **Ultimate gauge economy** | Further increases gauge gained from this Basic Attack. | Further reduces the gauge threshold for this Ultimate. |
| 7 | **Status chance or numerical fallback** | Further increases chance-based status application; if inapplicable, improves the primary damage/effect magnitude. | Same shared rule for the Ultimate's chance-based status or primary numerical effect. |
| 8 | **Ultimate gauge economy** | Further increases gauge gained from this Basic Attack. | Further reduces the gauge threshold for this Ultimate. |

- The coefficient examples are additive percentage-point changes: a 110% damage coefficient would become 130% after node 1 and 150% after node 5, assuming no other coefficient changes.
- For a skill that heals, grants shields or applies a numerical buff instead of dealing direct damage, coefficient nodes improve that skill's primary numerical output. Exact fallback rules for skills without a conventional coefficient remain open.
- Nodes 3 and 7 improve the base application chance of chance-based statuses. The amount added at each node is still open. Bleed is guaranteed and cannot have its application chance increased; guaranteed statuses and skills with no status application use the defined numerical-effect fallback instead.
- Nodes 2, 4, 6 and 8 form one shared Ultimate-gauge progression system:
  - On a **Basic Attack**, they increase the amount of gauge generated by that specific Basic Attack above the universal +25 baseline.
  - On an **Ultimate**, they reduce the personal activation threshold below the universal 100-gauge baseline.
- The gauge changes affect the acting hero's own gauge only. They do not automatically change the +10 gauge baseline received from being hit, unless a later explicit rule says otherwise.
- The exact gauge increments, minimum Ultimate threshold, status-chance increases, coefficient exceptions and numerical fallbacks remain open for balancing.
- Skills use manuals matching their declared scaling attribute, in addition to the common currency:
  - **Power Skill Manual - Vol. 1–4**
  - **Magic Skill Manual - Vol. 1–4**
  - **Focus Skill Manual - Vol. 1–4**
- Each manual volume covers two nodes: Vol. 1 for nodes 1–2, Vol. 2 for nodes 3–4, Vol. 3 for nodes 5–6 and Vol. 4 for nodes 7–8.
- Future skills using a non-standard scaling source such as Health or Speed will need a separate manual-category rule.

**Implementation direction:** Store the eight skill-node definitions once. Basic Attacks and Ultimates reference the same node IDs, with a track-type flag selecting the gauge behaviour. Skill effect metadata (damage coefficient, healing/shield coefficient, chance-based status, guaranteed status, primary effect) determines the shared node's fallback behaviour. Store per-skill overrides only for deliberate exceptions.

### Ultimate gauge

**Universal starting baseline:**
- Each hero has an individual Ultimate gauge with a maximum of **100 points**.
- A Basic Attack grants **25 gauge**.
- Receiving an enemy attack grants **10 gauge**.
- When the gauge reaches the hero's current Ultimate activation threshold, the Ultimate automatically replaces that hero's next Basic Attack. The starting threshold is **100**; Ultimate skill-upgrade nodes may reduce an individual hero's threshold while the gauge maximum remains 100.
- The expected baseline is to reset the gauge after the Ultimate is used; exact reset and overflow handling should be verified in the combat prototype.
- Future passives, Promotion effects or equipment may modify or improve gauge generation. The values above are the shared baseline for every hero.

These are initial test values and should be tuned through simulations.

### Battlefield formation and adjacency

- Each team uses five fixed formation positions: **two Front Row positions** and **three Back Row positions**. The same formation applies to player teams and enemy teams.
- Positions are named F1 and F2 in the Front Row, and B1, B2 and B3 in the Back Row. Unoccupied positions remain empty; units do not automatically move to fill gaps during battle.
- Adjacency is a fixed graph:
  - F1 is adjacent to F2, B1 and B2.
  - F2 is adjacent to F1, B2 and B3.
  - B1 is adjacent to B2 and F1.
  - B2 is adjacent to B1, B3, F1 and F2.
  - B3 is adjacent to B2 and F2.
- An adjacent-target skill selects its primary target first, then hits every living enemy connected to that target by the adjacency graph. Empty positions do not count as targets. Adjacent skills may define a reduced coefficient for secondary adjacent targets. Individual coefficients are defined in the canonical roster.
- **Recommended default targeting protection:** ordinary enemy-targeting skills select from the Front Row while at least one living Front Row unit remains. Back Row units become eligible once the Front Row is empty. A skill may explicitly bypass this protection; this should be a separate target-rule flag rather than an implicit property of random or lowest-Health targeting. Random and lowest-Health patterns select only from the currently eligible set unless their skill explicitly bypasses the frontline.
- Adjacency only determines which additional units an adjacent skill hits. It does not itself impose damage sharing, interception or protection; those require explicit skill effects.

### Skill target patterns and hit resolution

- Targeting patterns, formation interactions and coefficients are defined here and in the hero roster. Temporary comparison calculations can be performed during balance work without maintaining a separate report or helper script.

- Every skill declares its enemy target pattern separately from its scaling attribute and coefficient. Any secondary effect on the player's team declares a separate ally target pattern.
- The supported target-pattern catalogue is:

| Pattern | Meaning | Target side |
|---|---|---|
| `single` | One eligible enemy chosen by autoplay priority. | Enemy |
| `lowest-health-enemy` | The eligible enemy with the lowest current Health. | Enemy |
| `random-one` | One randomly selected eligible enemy. | Enemy |
| `random-two` | Two distinct randomly selected eligible enemies. | Enemy |
| `random-three` | Three distinct randomly selected eligible enemies. | Enemy |
| `random-four` | Four distinct randomly selected eligible enemies. | Enemy |
| `adjacent` | One primary enemy and every living enemy adjacent to it. | Enemy |
| `bounce-one` | One primary enemy, with no follow-up bounce. | Enemy |
| `bounce-two` | One primary enemy followed by up to one sequential bounce to a distinct enemy. | Enemy |
| `bounce-three` | One primary enemy followed by up to two sequential bounces to distinct enemies. | Enemy |
| `two-hit-single` | Two sequential hits against one selected enemy. | Enemy |
| `three-hit-single` | Three sequential hits against one selected enemy. | Enemy |
| `two-hit-all-enemies` | Two sequential hits against every living enemy. | Enemy |
| `three-hit-all-enemies` | Three sequential hits against every living enemy. | Enemy |
| `all-enemies` | One hit against every living enemy. | Enemy |
| `all-allies` | Applies the support effect to every living ally. | Ally |
| `lowest-health-ally` | Applies the support effect to the living ally with the lowest current Health, including the acting hero if they qualify. | Ally |
| `random-ally` | Applies the support effect to one randomly selected living ally, including the acting hero. | Ally |
| `self` | Applies the support effect to the acting unit only. | Self |

- **No manual ally targeting:** The player never directly selects a unit on their own team as a skill target. There is no ally-target cursor or manually selected `single-ally` pattern. Ally effects use `all-allies`, `lowest-health-ally`, optional `random-ally` or `self`, all resolved automatically. `lowest-health-ally` chooses the living ally with the lowest current absolute Health; `random-ally` is available for future skills but is not used by the current roster. A skill can combine an enemy target pattern with a separate ally effect pattern, such as a single-enemy attack that also heals the lowest-Health ally. Ally effects have no Front Row / Back Row restriction.
- Random enemy patterns select their full set of distinct targets once at the beginning of the skill action. If fewer eligible enemies exist than requested, the skill affects all eligible enemies; it does not repeat a target to fill the count.
- Bounce counts describe the maximum number of distinct enemies hit in total, including the initial target. `bounce-one` has no additional bounce; `bounce-two` can hit one additional enemy; `bounce-three` can hit two additional enemies. Each next target is selected after the previous hit and may use a different coefficient.
- `two-hit-single`, `three-hit-single`, `two-hit-all-enemies` and `three-hit-all-enemies` are explicit multi-hit presets. Each hit is a separate damage instance. Multi-hit patterns may also be represented as a target pattern plus a hit-count/per-hit-coefficient definition in the skill data.
- The Front Row remains protected by default: ordinary enemy patterns select only from living Front Row enemies while at least one remains. A skill may explicitly set `bypassFrontline` to include Back Row enemies. This is a separate skill rule, not an automatic property of random or lowest-Health targeting.
- For `adjacent`, the primary target must be eligible, but additional adjacent targets may be in either row. For bounce patterns, the first target must be eligible; later bounces can hit any other living enemy unless a skill explicitly restricts them.

- Coefficients are **per hit, per target**. Total output depends on coefficient × hit count × number of affected targets. Single-target attacks should generally have higher per-target coefficients than two-target, adjacent or all-enemy attacks. Balance should compare per-target damage and total team damage separately.
- A skill that applies a status normally attempts that status once per affected target per skill action, regardless of its hit count. A skill may explicitly say that each hit makes a separate status attempt, but that is an exception and must be clearly defined in its data.
- The roster's five S-rank Ultimates intentionally remain All Enemies skills. Every hero can eventually reach S Rank and equivalent stat potential; starting Rank is not a permanent power ceiling. Long-term hero differentiation comes from skill kits and team interactions.

### Recommended skill execution order

Use one consistent resolution sequence for all player and enemy skills:

1. **Choose targets.** Resolve the target pattern and lock the target list for this skill action. For random patterns, roll the target set once.
2. **Snapshot pre-hit conditions.** Record relevant statuses and conditions that are meant to be checked before damage, such as "deals more damage if the target is Soaked". These checks use the state immediately before this skill begins affecting that target.
3. **Resolve damage hits.** Process hits in their declared order. Each hit calculates damage independently against the target's current Defence, Aspect matchup, shields and applicable modifiers. For multi-hit skills, later hits can see changes caused by earlier hits, such as a depleted shield, unless a skill explicitly snapshots a value.
4. **Apply direct statuses.** After all damage hits against a target have resolved, make each listed status application attempt once for that target. A failed chance does not apply the status or trigger a reaction.
5. **Resolve reactions.** Resolve any reaction caused by a successful status application immediately after that application. Each target resolves its own reaction independently. Reaction-generated statuses do not chain into further reactions during the same original skill action.
6. **Resolve secondary effects.** Apply explicitly defined follow-up healing, shields, cleansing, buff removal, gauge changes, damage reduction and other non-damage effects at their stated timing. Effects based on damage dealt use the actual damage dealt by this skill, after mitigation and shields, and state whether that means damage to shields, Health, or both.
7. **Resolve the equipped weapon effect.** If the living attacker dealt positive direct skill damage to an enemy's Health or shield, perform at most one weapon-proc opportunity following the shared rules in §1.15 and item-roster.md. Resolve its payload and any resulting primary-status reaction before the end of the action; weapon/reaction damage cannot recursively trigger another weapon effect.
8. **Finish the action.** Apply gauge gains and other end-of-action triggers, then return the acting unit to the action queue. Status durations on the acting unit or other units are reduced only when that affected unit completes its own action, according to the existing duration rules.

- A skill may explicitly override this order when its effect requires a different timing, but the override must be stated in its definition.
- Status applications are made after the skill's damage hits by default. This prevents a status newly applied by the same skill from retroactively enabling that skill's own pre-hit damage bonus. Existing statuses can still be consumed or transformed by reactions after damage.
- For damage-and-healing skills, resolve healing after damage so the engine can use actual damage results. The skill must explicitly define whether healing scales from total damage dealt to all targets or from damage dealt to a specific target.
- For shield and healing-only skills, skip damage and status steps that do not apply; resolve the relevant support effect directly.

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
- For enemy patterns that allow priority selection, autoplay uses simple, role-based priorities to select an eligible enemy. The behaviour should be deterministic and understandable rather than elaborate. Ally support patterns (`all-allies`, `lowest-health-ally`, `random-ally`, `self`) resolve automatically and are never manually targeted by the player.
- Aspect matchup advantage may be one targeting priority when relevant. Other possible priorities include lowest Health, highest threat, or an ally most in need of support; exact role priorities remain open.
- Skills that explicitly target random units remain random by design; the AI must not silently replace their random pattern with a preferred target.
- During active play, the player may optionally choose or override an eligible enemy target for a skill that supports direct enemy selection. This does not let the player activate or delay a skill. The player cannot select or override an ally target.

**Open:** Exact Speed timing formula, role-to-enemy priority rules, tie-breaking and handling of defeated targets. Manual target override, if implemented, applies only to enemies; ally targeting is always automatic.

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
| Physical | **Bleed** | Guaranteed damage over time | Bleed is always applied when a skill specifies it. At the start of each of the affected unit's Turns while Bleed is active, before it acts, it deals ordinary damage equal to **3% of the affected unit's Max Health**. It has no Aspect matchup, cannot critically hit, and bypasses shields to damage Health directly; target Defence and other applicable non-Aspect damage modifiers still apply. |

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
- Ordinary Bleed is not True Damage: it is based on 3% of the affected unit's Max Health, ignores Aspect matchups and critical hits, and bypasses shields, but it is still mitigated by Defence and affected by other applicable non-Aspect damage modifiers.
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

- A reaction triggers when the second status application is successful, including a primary status from an activated weapon effect. A failed chance roll does not trigger a reaction; Bleed has no status-application chance roll and is always successfully applied when specified by a skill or an activated weapon effect.
- For two different statuses, the affected unit must already have one status when the other is successfully applied.
- For same-status reactions, the affected unit must already have that status when another successful application of the same status is attempted.
- Both triggering applications are consumed. **No copy of either status remains** after the reaction.
- The reaction resolves once per affected unit. Multi-target skills can trigger separate reactions on multiple eligible targets.
- Reactions are not damage types; they are effect events caused by status combinations.
- The five same-Aspect reactions apply their beneficial effect to the **hero/unit that successfully applied the second status**. They do not affect the whole team.
- Skills used by heroes on the player's team apply primary status effects to enemies, not allies. Therefore, the player's own status-combination reactions currently trigger on enemies. A reaction's result may still grant a beneficial status or other effect to an ally, including the hero that triggered it.
- Enemy-applied statuses can trigger the same reactions against the player's team, as confirmed in the later combat decisions. See [enemy-roster.md](enemy-roster.md) for proposed non-hero enemy skills; their tuning is not final.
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

- The sanctuary is the central hub and an independent production, collection and management layer.
- It contains **ten buildings**, unlocked progressively through campaign and other meta progression. Most are intended to become available relatively early, but the player does not begin with every building unlocked.
- Building plots and structures are represented in the town panorama. Locked buildings remain visibly locked and cannot be opened until their unlock condition is met.
- Production workplaces require an assigned hero. An empty workplace produces **nothing**. Any assigned hero provides its normal output; assigning a hero to one of their ideal workplaces makes them work somewhat more efficiently.
- The ideal-workplace bonus is a simple productivity modifier, not a relationship system. There are no planned complex bonds, affinity conversations or relationship-management mechanics.
- A hero's ideal workplaces are defined in the current working hero roster: each C/B hero has one; each A/S hero has two. The exact numerical productivity bonus remains open; the earlier +50% value is not confirmed.
- **Decided prototype baseline:** every building starts at Level 1 with one unlocked workspace. Building upgrades may unlock additional workspace slots; the exact upgrade levels and later slot counts remain open.
- A hero can occupy only one sanctuary workspace at a time. Reassigning that hero moves them from the previous workspace. Preferred workplaces are recommendations, not assignment restrictions.
- In the current prototype, a hero assigned to a workplace can still be placed in a combat team. Whether the final game should reserve assigned heroes from combat remains open.
- Assigned heroes are shown clearly in the relevant building interface. They do **not** appear as wandering character sprites in the town panorama.
- Building production is separate from the campaign's selected-Chapter idle rewards; improving one does not automatically advance or replace the other.

### Core building roster and outputs

| Building | Main purpose | Main activity and output |
|---|---|---|
| **Hero Hall / Adventurer's Lodge** | Hero management | View and organize heroes; level and promote heroes; manage skills, teams and equipped gear. Generates **Aether** (the main general-purpose currency, currently serving the Gold role). |
| **Forge / Armory** | Equipment management | Manage, craft, enhance and dismantle equipment (refinement deferred). Generates **Tempering Dust**, used alongside Aether for guaranteed enhancement. Crafting uses dedicated provisional materials as specified in [item-roster.md](item-roster.md). |
| **Conservatory / Greenhouse** | Cultivation and commodity market | Grow plants and herbs in timed plots, then harvest them into stored stock. It does **not** generate a generic passive resource. Each plant has a base value and a reward type, such as Aether, hero experience items or another material. |
| **Harbour** | Main adventure hub | The player's main destination for Campaign combat, expeditions, missions / operations, The Endless Descent, Aspect Towers and events. Generates **Expedition Energy**; upgrades can improve capacity, idle regeneration and simultaneous expedition slots. |
| **Lighthouse** | Future coastal landmark | A separate building beside the Harbour. Its eventual gameplay purpose is intentionally undecided and reserved for a later phase. |
| **Grand Archive** | Encyclopedia and collection | Browse an informative in-game catalogue for heroes, enemies, items, equipment, companions, materials, Aspects, statuses and other game content. It generates **Experience Wisps**. Collection-based milestone rewards, such as unique-hero acquisition milestones that grant town boons, are planned for a later implementation phase rather than the first draft. |
| **Alchemical Laboratory** | Resource conversion and transmutation | Convert or transmute materials using defined recipes, potentially including refinement between tiers. The player selects one unlocked material or resource to produce passively at a material-specific rate. No potions are planned. |
| **Spirit Sanctuary** | Companion management | Discover, hatch, develop and manage companions and their abilities. Generates **Companion Feed** (working name), used to level or improve companions. No hunger or maintenance timer is planned. |
| **Shrine** | Hero-Shard conversion and exchange | Let the player choose how many Hero Shards to convert into **Remembrance Sigils** (working currency), then spend Sigils on shards for a selected hero. The player makes the conversion decision manually; the game does not automatically reserve shards for future Promotion costs. A cumulative shard-conversion reward track is a later feature, not part of the first draft. The Shrine's separate passive output is still undecided. |
| **Summoning Hall** (working name) | Hero summoning and acquisition | Dedicated building for all summon banners, summon previews, summon results and duplicate conversion. It unlocks very early and is part of the first playable version. Its own resource-production role, if any, remains undecided. |

### Initial companion roster

The initial roster contains five companions, one per Aspect. The following descriptive names identify the approved artwork; final in-game names and abilities remain open.

| Aspect | Companion | Artwork theme |
|---|---|---|
| Verdant | Leaf-Eared Mossbound Fox | Leaf-covered fox with a glowing sprout on its tail |
| Tidal | Otter Spirit | Aquatic otter with flowing wave motifs |
| Machine | Brass Clockwork Beetle | Brass mechanical beetle with a glowing gear core |
| Hollow | Spectral Veilwing Moth | Violet spectral moth with luminous markings |
| Radiant | Golden Winged Griffin | Gold-and-ivory griffin with sun motifs |

Each companion has four transparent sprite variants: full art, right-facing side profile, portrait and circular avatar. Companion-specific abilities, stats, acquisition requirements and combat integration remain to be defined; this roster does not change existing Spirit Sanctuary or team-size decisions.

### Building unlock phases

**Selected broad progression; exact triggers remain open:**

| Unlock phase | Buildings | Intended pacing |
|---|---|---|
| **Start / first onboarding** | Hero Hall, Summoning Hall, Harbour, Forge / Armory | All four become available during the opening tutorial and first-session progression. They do not all need to be interactive on the very first town screen; the tutorial may introduce them at appropriate moments. |
| **Early progression** | Grand Archive | Introduces the catalogue and its passive Experience Wisp contribution after the core town and campaign loop are established. |
| **Midgame** | Conservatory / Greenhouse, Spirit Sanctuary | Adds the plant market and companion-management loops once the player has a foundation in the core systems. |
| **Later progression** | Alchemical Laboratory, Shrine | Adds deeper resource conversion and Hero Shard exchange after the player has begun building a broader resource and hero-investment economy. |

- Building unlocks use a **mixed progression model**, combining campaign/story milestones with account or other meta-progression milestones where appropriate. The exact trigger for each building is not yet fixed.
- The four start-phase buildings are part of the opening onboarding, but their reveal order and exact tutorial steps remain open. The other six plots can remain visible as locked locations from the beginning.
- These phases define the broad cadence, not exact Chapter, Stage or Account Level requirements.

### Hero assignments and workplace output

- A workplace with no assigned hero generates no output.
- A workplace with any assigned hero generates its normal baseline output.
- An assigned hero at an ideal workplace improves that workplace's output by a modest bonus. The exact percentage and whether it applies to quantity, speed or both remain open.
- Workplace assignment is functional and does not create relationship progression. Heroes do not need to be friends with, bond with or build affinity toward a building.
- The initial one-workspace-per-building baseline is selected. Exact additional slot counts and building levels that unlock them remain open, as does whether an assigned hero remains eligible for combat use.

### Greenhouse market

- Each plant variety has a defined base value and a defined reward type. Some plants may pay out Aether, others Experience Wisps or selected materials.
- Each plant's current market value fluctuates independently as a multiplier of its base value. The market updates hourly and ranges between **50% and 200%** of base value.
- Harvested plants become stock held by the player. The player chooses when and how much to sell at the current market price.
- Plants do not spoil, and harvested stock can be held indefinitely. No strict storage cap is planned for the first version.
- The intended feel is a light commodity market: grow and harvest stock, watch prices, and sell when the current value is attractive. Crop lists, growth times, plot limits and the exact price-update behaviour remain open.

### Grand Archive catalogue and future rewards

- The Archive is primarily an informative compendium, not a conventional research-timer building.
- It should contain an entry for every hero, enemy, item, equipment piece or type, companion, material and other relevant piece of game content. Unknown entries may appear as undiscovered silhouettes or locked catalogue entries.
- The first implementation should focus on browsing and information. Do **not** build full completion tracks into the first draft.
- A later version may add category completion and milestone rewards. A dedicated hero milestone could count unique heroes obtained and grant permanent town-wide boons at selected thresholds. Duplicate copies of a known hero do not count as additional unique heroes.
- The Archive's passive Experience Wisp production is separate from these future collection rewards.

### Shrine conversion and future milestones

- Hero Shards are hero-specific fragments used for Rank Promotion and other hero investment.
- The first successful summon of a hero grants the complete hero. Each subsequent summon of that same hero grants a balance-tuned quantity of that hero's Hero Shards rather than another copy of the complete hero.
- The Shrine converts Hero Shards into Remembrance Sigils. The player chooses when to convert and how many shards to spend; no automatic reserve protects Promotion requirements. The UI should show the consequences clearly, but the final decision belongs to the player.
- The player can spend Remembrance Sigils to acquire Hero Shards for a selected hero, rather than relying on a rotating random selection.
- A lifetime Hero Shard conversion milestone track with rewards is planned for a later feature phase, not part of the first draft. The Shrine's passive resource output, conversion ratio, exchange prices and purchase limits remain open.

### Alchemical Laboratory production and transmutation

- The Laboratory is dedicated to **resource materials**, not potions or potion crafting.
- The player selects one unlocked material or resource as the current passive-production target. Only that selected output accumulates at a time.
- Each selectable output has its own production rate or time-per-unit. Rates differ according to the usefulness and value of the selected output. For example, Experience Wisps should accumulate much faster than Experience Tomes, while Aether production should be a fraction of the normal campaign idle income.
- Production options are unlocked progressively; not every resource is available in the Laboratory at the beginning.
- The transmutation interface will likely use explicit recipes to convert one material or a combination of materials into another, but exact recipe rules are not decided yet.
- Exact output rates, unlock conditions, recipe costs, conversion ratios and whether changing the selected output has a delay or cost remain open.

### Resource output summary

| Building | Main output / contribution |
|---|---|
| Hero Hall | Aether |
| Forge | Tempering Dust; possibly limited equipment duplicate/salvage output |
| Greenhouse | Harvestable plant stock with fluctuating market value; no generic passive resource |
| Harbour | Expedition Energy |
| Grand Archive | Experience Wisps |
| Alchemical Laboratory | One player-selected unlocked resource at its own production rate |
| Spirit Sanctuary | Companion Feed |
| Shrine | Remembrance Sigils from player-chosen Hero Shard conversion; separate passive output TBD |
| Summoning Hall | Summoning access; any passive resource output TBD |

The Hero Hall handles **which gear a hero wears**; the Forge handles **the gear itself**. The Forge may carry Machine-inspired visual language, but it is not restricted to Machine heroes.

**Open:** Exact campaign/story/account triggers and tutorial reveal order for the selected building-unlock phases; additional workspace-slot unlock levels and productivity bonus; whether assigned heroes remain usable in combat; all production rates and storage caps; Greenhouse crop lists and growth times; Harbour Energy capacity, regeneration and expedition slots; Archive content coverage and later milestones; Laboratory unlocks and recipes; Shrine passive output and conversion economy; Summoning Hall name and resource role.
## 1.10 Campaign and challenge progression

### Campaign structure

**Decided direction:**
- The player progresses through a predefined campaign made of **Chapters**, each containing multiple **Stages**.
- Each Stage contains **1–3 Waves** of enemies.
- Each Wave can contain up to **five enemies**.
- Chapter, Stage, Wave and enemy layouts are predefined authored content, not randomly generated encounters.
- The prototype contains **10 Chapters**. Chapters 1–5 have 10 stages each, Chapters 6–10 have 15; all stages have 3 waves. The chapter limit is temporary and future difficulty tiers are possible.
- The player's five-hero team may face fewer than five enemies in early campaign content; this is an intentional early-game ramp.

### Chapter 1 — initial enemy ramp

| Stages | Enemies per Wave | Waves per Stage | Status |
|---|---:|---:|---|
| Stages 1–3 | 1 | 3 | Approved |
| Stages 4–7 | 2 | 3 | Approved |
| Stages 8–10 | 3 | 3 | Approved |

Chapters rotate Verdant → Machine → Tidal → Hollow → Radiant, repeating indefinitely. Enemies are not restricted to the chapter Aspect. Chapter 2 ramps from 3 to 4, Chapter 3 uses 4 earlier, Chapter 4 ramps from 4 to 5, Chapter 5 reaches consistent 5-enemy waves during the chapter, and Chapters 6–10 have five enemies on every wave. First clears grant 10 Account XP and five Building Supplies; repeat clears grant neither.

Every fifth Stage (5, 10, 15, and so on) is intended to be a **Boss Stage**:
- One enemy on the final Wave is designated as the boss.
- The boss uses the normal enemy design plus a substantial stat increase.
- Initial boss-stat concept: **+100% Health and primary attributes (Power, Magic and Focus)**, approximately **+25% Speed**, and a modest increase to Critical Rate.
- These modifiers remain proposals for the first balance pass.
- A campaign Boss Stage is an encounter designation rather than the Boss classification below. Confirmed: designate a strengthened Elite on the final Wave, with authored modifiers. The five unique Boss-class creatures belong to rotating Aspect challenges, not ordinary campaign stages. Exact final-wave compositions and modifiers still need balancing.

### Non-hero enemy roster

**Confirmed structure:** Five Aspects, with two Regular enemies, two Elites and one Boss each (25 distinct enemies).
- **Regular (10):** One Basic Attack; no Ultimate or passive.
- **Elite (10):** One Basic Attack and one Ultimate; no passive.
- **Boss (5):** One Basic Attack, one Ultimate and one passive.
- Enemies are independent of hero rarity and ownership. No promotions or player-owned enhancement tracks apply to them.
- [Enemy roster](enemy-roster.md) maps the 25 established visual concepts to initial stats and 45 proposed abilities; all individual kit concepts are approved for testing; numeric values remain provisional.
- Confirmed baseline: reuse shared secondary stats, automatic targeting, statuses, reactions and Speed queue. Only Elites and Bosses use the Ultimate gauge. Bosses use standard resistance, exactly one passive, and no extra actions. These rules and all first-pass abilities are implemented in Combat Lab. Enemy levels use authored encounter modifiers; the current provisional Lab curve is +3% base per level for primary stats, Health and Defence; Speed is independent.
- Campaign waves can contain mixed Aspects, duplicate creatures and opposing heroes; introduce Elites gradually after early Regular enemies. Dedicated Boss mode rotates Aspect challenges with one large standalone Boss initially; victories unlock fixed authored difficulty tiers. The rewards are Aspect-specific progression materials and general resources. Rotation cadence, unlock gates, exact tiers and amounts remain open. On the battlefield, use a larger Boss sprite with dedicated Health/Ultimate HUD and statuses. The Grand Archive will have a separate Bestiary revealed when creatures are encountered.
- [Enemy roster questionnaire](enemy-roster-questionnaire.md) records the 21 confirmed decisions. Sprite import, campaign encounter authoring, full Boss-mode implementation and Bestiary integration remain pending.

### Selected-Chapter campaign idle rewards

- The player can designate **any Chapter they have fully beaten** as their current campaign chapter.
- The selected Chapter, rather than the highest unlocked Stage or an automatically advancing offline battle, determines the campaign's idle reward rate.
- Higher Chapters produce greater campaign idle rewards.
- The player can choose a lower completed Chapter instead of being forced to use their furthest progress.
- Campaign progress does **not** advance automatically while the player is offline. The game does not simulate or auto-clear battles in the player's absence.
- Campaign idle rewards accrue while away based on the selected completed Chapter. A **12-hour accumulation cap** is retained as a working proposal from the accepted starting direction; the exact cap and claim behaviour still need final tuning.
- Campaign idle rewards are separate from passive sanctuary building production.

### Expeditions

- Expeditions are separate timed activities dispatched from the Harbour.
- The player assigns heroes to an expedition and receives focused resources when it completes. Guaranteed rewards are joined by one shared bonus roll for the entire expedition, not separate independent rolls per material.
- Expeditions are an intended source of specialized progression materials, including resources that may be needed for hero breakthroughs and other upgrade systems.
- Exact expedition duration, assignment limits, hero effectiveness, failure rules and reward tables remain open.

### Permanent Harbour challenge — The Endless Descent (working name)

- The Harbour will host a permanent, repeatable depth-based challenge provisionally named **The Endless Descent**.
- Progress begins at **Depth 1**. The player takes their current team as deep as that team can manage against increasingly difficult encounters.
- The challenge is intended to provide substantial rewards as the player advances, with deeper progress offering better rewards.
- It is a permanent progression mode rather than a limited-time event.
- The exact encounter structure, difficulty scaling, reward checkpoints, repeat rewards, highest-depth records, retry rules and whether players resume from their best depth or start again at Depth 1 remain open.

### Time-gated progression — the five Aspect Towers

- There are five separate towers, one for each Aspect: **Verdant Tower, Tidal Tower, Machine Tower, Hollow Tower and Radiant Tower**.
- A tower only permits heroes matching that tower's Aspect. For example, Verdant Tower teams may contain only Verdant heroes.
- One tower is available per weekday, cycling through the five Aspects:
  - Monday: Verdant Tower
  - Tuesday: Tidal Tower
  - Wednesday: Machine Tower
  - Thursday: Hollow Tower
  - Friday: Radiant Tower
- **Saturday and Sunday:** all five towers are available.
- The towers are time-gated progression content. Their floor structure, weekly reset behaviour, attempt limits, rewards and exact reward relationship to the corresponding Aspect materials remain open.

## 1.11 Resource economy

### Main currency

- The game uses one broad currency for general costs such as manual experience-item use, Promotion and other upgrades.
- **Aether** is the current fantasy-themed working name for this currency, replacing the generic placeholder "Gold". The final name remains open.
- Aether income is intended to come from campaign idle rewards, combat, sanctuary production, expeditions and other activities. Daily and weekly Quest Board reward amounts for Aether and hero experience are intended to scale with the player's **Account Level**. The Account Level formula, experience sources and scaling curves remain open.

### Hero experience items

Three tiers of experience items are proposed:

| Item | Relative experience value |
|---|---:|
| **Experience Wisp** | 1 |
| **Experience Tome** | 25 |
| **Experience Codex** | 625 |

Each tier is worth 25 times the previous tier. These items grant hero experience and also require Aether to use. Heroes additionally gain experience from combat and while participating in the player's designated idle team. Exact passive/combat experience rates and currency costs are open.

Experience items do not preserve overflow. If an item takes a hero to the next level cap or breakthrough gate, any excess experience is lost rather than stored for after the player purchases the required breakthrough. The interface should clearly show the expected level reached and any experience that would be wasted before the player confirms use.

### Aspect-attuned level materials

- Level progression uses five material tiers for each Aspect, giving 25 distinct material variants.
- The current proposed tier naming is **Faint [Aspect] Shard**, **Greater [Aspect] Shard**, **[Aspect] Orb**, **Greater [Aspect] Orb** and **[Aspect] Heart**.
- A hero uses the material family matching their own Aspect. For example, a Verdant hero requires Verdant materials, while a Hollow hero requires Hollow materials.
- The required tier advances every 20 hero levels. Exact quantities and the precise consumption points, particularly the level-100 capstone, remain open.
- These Aspect materials are for level progression and are separate from Rank Promotion materials.

### Skill manuals

- Skill upgrades consume Aether and manuals matching the skill's scaling attribute.
- Each of Power, Magic and Focus has four manual volumes: **[Attribute] Skill Manual - Vol. 1**, **Vol. 2**, **Vol. 3** and **Vol. 4**.
- Vol. 1 is used for skill upgrades 1–2, Vol. 2 for upgrades 3–4, Vol. 3 for upgrades 5–6, and Vol. 4 for upgrades 7–8.
- Required quantities, costs and acquisition activities remain open.

### Other resource families

- Rank Promotion requires Hero Shards, rank-promotion materials and Aether.
- The hero-specific enhancement path requires its own enhancement materials and Aether; the exact material name and tier structure remain open.
- Equipment uses Aether, four tiers of Tempering Dust for enhancement, and dedicated crafting materials (provisional Equipment Alloy and Enchanted Fibre). The first numerical model is in [item-roster.md](item-roster.md); acquisition rates and costs require balancing.
- Most resource families may have multiple tiers. The aim is to keep the total number of currencies understandable and give each material a clear source and purpose.

## 1.12 Gacha and hero acquisition

### Introduction banner

- Summoning is accessed through a dedicated ninth town building, provisionally named the **Summoning Hall**. It unlocks very early and is included in the first playable version.
- The **Introduction Banner** is the only summon banner available when a new player begins.
- The available heroes should be previewable before summoning, and the player should be able to make a selection ahead of time. The exact selection mechanism and eligible hero pool remain open.
- Pull 1 guarantees an original C-rank hero and pull 2 an original B-rank hero. Both count towards pity.
- After pull 2, the A countdown is 8. The rolling A pity guarantees an A-rank hero within 10 pulls since the last A-or-better result; an early qualifying result resets it to 10. There are no fixed A milestones at pull 10 or 20.
- The first S is guaranteed by introductory pull 25, unless already obtained earlier. Any S resets the S countdown to the ordinary 100-pull pity immediately. Both counters carry into the permanent banner.
- Confirmed VT06.2: S resets both counters, S wins simultaneous guarantees, and a due A is exactly A unless S is also due. Base odds remain **45% C**, **35% B**, **19% A**, **1% S** when no guarantee is due. One regular Scroll per summon; the final fewer-than-ten intro pulls offer a batch equal to the exact remaining count alongside single summons (one remaining uses the single button). The first two onboarding pulls remain singles. A batch never crosses the introduction boundary.
- The Introduction Banner remains the only available banner for the first **25 total summons**.
- After the twenty-fifth summon, the Introduction Banner becomes the permanent banner with the same artwork, presentation, hero pool, rates and one-Scroll cost. The ordinary S pity is 100; if an S was obtained early, the running counter is carried forward, not reset again.

### Permanent banner

- The permanent banner contains **all heroes currently in the roster** at the time it becomes available, across C, B, A and S ranks.
- Future heroes should be added to the permanent pool as they join the roster, subject to the eventual banner policy.
- Permanent featured selection and premium-currency exchange remain open. Rolling A/S pity and regular Scroll cost are as above; cross-rank reset and simultaneous guarantees are confirmed. Duplicate fragments remain based on original rank and existing economy values.
- The first successful summon of a hero grants the complete hero. Each subsequent summon of that same hero grants a balance-tuned quantity of that hero's Hero Shards based on their original rank (C/B/A/S), independent of later promotion. Hero Shards can be used for Promotion, and gameplay routes should prevent duplicate summons from being mandatory for completion.



## 1.13 Town navigation and player interface

### Sanctuary panorama

- The sanctuary is the game's primary navigation interface. There is no conventional persistent side navigation or bottom navigation bar in the initial design.
- The town is a **wide illustrated panorama** arranged around a central plaza in an **organic radial layout**. Main paths branch outward from the plaza into distinct garden, quiet, workshop, shrine and waterfront districts. The layout should feel like a small, connected sanctuary settlement rather than a rigidly symmetrical city plan.
- The **central plaza** is the spatial hub. The Hero Hall sits at the centre facing the plaza, while the Summoning Hall stands immediately behind the plaza as a prominent civic landmark.
- The **Harbour** and **Lighthouse** are two distinct buildings placed beside one another along the lower waterfront. The Harbour is the active adventure hub; the Lighthouse is a separate, later-unlocked landmark whose gameplay purpose remains open.
- The other buildings follow the selected district layout:
  - **Left / garden district:** Conservatory / Greenhouse and Spirit Sanctuary.
  - **Upper-left / quiet district:** Grand Archive.
  - **Right / workshop district:** Forge / Armory and Alchemical Laboratory.
  - **Upper-right / secluded corner:** Shrine.
  - **Lower waterfront:** Harbour and Lighthouse, placed beside one another at the coast.
- The panorama uses **predefined camera zones** rather than relying on unrestricted free panning. Moving between town areas reframes the camera to the relevant zone; selecting a building focuses the camera on that building before opening its interface. The transitions may be immediate in the first version.
- The overview adapts to the available screen size. Wider screens can show more of the connected settlement at once; narrower screens prioritize the current camera zone rather than shrinking the entire town until buildings and paths become difficult to read.
- Buildings and plots are represented in this view. A building becomes interactive when it is unlocked; locked buildings remain visibly locked, even when they are outside the currently focused camera zone.
- The town uses predefined building plots. New plots, rooms and building upgrades become available through progression.
- There are no wandering hero sprites or ambient character NPCs moving around the town. Hero assignments are shown inside the relevant building interface.

### Building screens

- Selecting an unlocked building changes the camera framing to focus on that building and opens a large modal interface over the town view.
- The building modal covers approximately **95% of the viewport width and height**, leaving a narrow margin and a little of the town context visible behind it. The content area scrolls independently when a screen is taller than the available space.
- The modal has a clear back/close control. Clicking outside the modal also closes it.
- The camera focus change and modal transition can be immediate in the first version. Animated transitions are not planned at this stage; motion and animation can be reconsidered later.

### Floating town widgets

The town view uses a small set of floating interface widgets rather than a conventional top navigation bar. Their selected arrangement is **corner-based**:

- **Top-left:** Player profile card and profile avatar.
- **Top-centre / upper-right:** Currency and resource displays.
- **Top-right:** Inventory, Mailbox and current events.
- **Bottom-left:** Sanctuary management shortcut immediately to the left of the Quests shortcut. Sanctuary opens a tabbed overview of all buildings, their workspaces, assigned heroes and current production / service focus.
- **Bottom-left:** Quests shortcut, separate from the Quest Board orb.
- **Bottom-right:** Settings.
- Other small status or notification indicators may be added later, but their behaviour is not yet designed.

Keep the widgets compact and visually separated where their screen areas meet. They should not obscure important building entrances, the Quest Board or key paths through the panorama.

The player can choose **one owned hero to showcase on their profile**. This showcase hero is separate from the profile avatar. The showcase selection is intended to support public player profiles and sharing in a future online/social feature set.

### Player profile and HUD panels

- The Player Profile widget opens a profile panel showing the display name, profile avatar, Account Level / experience, journey statistics and the selected owned-hero showcase. The showcase hero and profile avatar are independent choices.
- The player can edit their local display name and choose from the available profile-avatar styles. The showcase selector only includes owned heroes.
- Resource widgets show the current amounts of the main currencies and activity resources. Detailed stacks, equipment and consumable items belong in Inventory rather than expanding the town HUD into a large permanent inventory bar.
- The Inventory shortcut opens a centered modal. The inventory is browsable by category and search, can be sorted, and shows each selected item’s quantity, description and available actions. Consumable actions should identify their target and show their effect before confirmation. Using items must update the shared resource / hero state and validate all costs; the exact item families and final layout can expand with the economy.
- The Mailbox shortcut opens a side drawer. Messages show read / unread state, sender or source, message details and any attached rewards. The player can claim each attachment once. Expiry and delivery cadence remain open.
- The Events shortcut opens the Harbour’s Events section; Events are not a separate town building.
- Settings opens a modal with **General**, **Audio**, **Gameplay** and **Data** sections. It includes local presentation preferences, battle speed / accessibility preferences, save status and local save backup export / import. Preferences are stored separately from the core game save where appropriate.

### Quest Board and activities

- The **Quest Board** is a distinct, interactable town marker near the central plaza. It is not a tenth building. In the panorama it is represented by a smaller orb marker using the same visual language as the building markers, rather than a large physical noticeboard illustration.
- A separate **Quests** HUD widget sits in the bottom-left corner and opens the Quests interface in a centered modal. The Quest Board orb and the Quests widget lead to the same quest interface.
- The Quests interface provides access to daily quests, weekly quests and achievements.
- These activities are optional in the sense that they do not block the main campaign or building progression, but their rewards are intended to be important over the long term.
- Rewards may include Aether, hero experience items and summoning resources.
- Aether and hero-experience rewards should scale with the player's **Account Level**. The Account Level progression formula and reward-scaling curves are not yet defined.
- The Quest Board is separate from Harbour expeditions and the Campaign map.

### First-time tutorial

- The first game launch begins with a guided tutorial that the player is expected to complete.
- Tutorial steps use the actual permanent game systems and grant normal account progress. For example, the hero obtained through the tutorial summon remains in the player's roster, and campaign stages completed during the tutorial remain completed.
- The tutorial is not a disposable sandbox or a separate temporary save. It introduces the real game loop through the player's permanent account.
- The exact step order, tutorial dialogue and which systems are introduced at each step remain open.

### Hero management interface

- The Hero Hall contains the hero roster, hero details and team-management interface.
- The roster is displayed as a grid of hero cards showing portrait, Rank, Aspect and level, with sorting and filters.
- The core hero detail interface uses four tabs: **Overview**, **Skills**, **Training** and **Equipment**. Training replaces the earlier working label "Progression". The current Playground expands this with separate **Roster**, **Teams**, **Showcase** and **Workspaces** surfaces so each prototype interaction can be inspected without combining unrelated controls.
- The Overview should prioritize a large character-art area (or an explicit placeholder while artwork is pending), Rank / Aspect / level identity, grouped primary and secondary stats, concise Basic Attack and Ultimate cards, preferred / current workplace information and a clear summary of the hero's improvement tracks. Equipment should show all four slots, item rarity, main / secondary stats, the named weapon's unique effect (including rarity-specific base chance, duration and targeting), set bonuses only where applicable, the current and maximum rarity, rarity-upgrade preview and the resulting stat comparison; unequipped or unavailable assets must have clear placeholders.
- Training separates experience and levels, 10-level stat breakthroughs, the shared eight-node hero enhancement path and Rank Promotion. Skills presents independent eight-node tracks for Basic Attack and Ultimate. Equipment presents the four planned slots: Weapon, Armour, Accessory and Relic.
- Team formation uses the five existing positions (F1, F2, B1, B2, B3) with drag-and-drop editing.
- The player has three saved team presets initially. Additional presets may be considered later.
- The player can compare heroes before investing in them or changing teams; exact comparison UI can be decided during interface design.

### Campaign and combat interface

- The Harbour provides access to Campaign combat, expeditions, missions / operations, events, The Endless Descent and Aspect Towers. Campaign navigation uses a Chapter map with selectable Stages and clear completed, current and locked states.
- Selecting a Stage displays enemy formations, wave count, boss indicators and possible rewards.
- The battle view is a clean 2D battlefield with visible formation positions, Health bars, Ultimate gauges and status icons.
- Initial battle speeds are **1× and 2×**. A **3×** speed may unlock after a progression milestone; faster speeds may be considered later.
- Campaign battles cannot be skipped while the player is actively progressing through new campaign content.
- Other combat modes may gain a skip/auto-resolve option after the player has cleared the relevant encounter at least once. The exact modes and unlock rule remain open.
- Battle results display rewards, hero experience, damage dealt, healing and other useful combat statistics.

### First playable version

The first playable version must include the Summoning Hall and a functioning summon flow, in addition to the sanctuary overview, initial building unlocks, Hero Hall, hero management, team formation, Campaign access, automated battles, results and basic settings. Some deeper building systems may be implemented in later steps, but summoning is not deferred out of the first playable version.

## 1.14 Future online and social features

The following are long-term ideas, not requirements for the first playable version:

- Online player accounts and public player profiles, including a profile avatar and a separately selected showcase hero.
- A friend list and a limited daily system for sending small amounts of energy to friends.
- An online Arena where players compete using their teams.
- Global, seasonal and/or friends-only leaderboards.
- Potential future player profile sharing and social discovery.

**Recommended first Arena direction:** asynchronous PvP rather than live real-time battles. A player challenges a saved defensive team belonging to another player; the opponent does not need to be online at the same time. This matches the game's automated combat and avoids requiring simultaneous matchmaking or real-time battle synchronization.

These features require a trusted online backend. Important state such as account ownership, resources, energy gifts, Arena results, ratings and leaderboard scores must be validated and stored server-side. The browser client must not be trusted to award itself resources or submit an unverified competitive result.

The existing framework-independent JavaScript combat engine is a useful foundation for this future work. A deterministic server-side battle simulation, or another verifiable result method, can be used to validate Arena outcomes. The precise protocol and backend provider should be chosen when online development becomes an active priority.

Potential backend directions:
- **Nakama:** a game-oriented backend with accounts, friends/social features, leaderboards and multiplayer/turn-based systems.
- **Supabase:** a general backend providing Postgres, authentication, server functions, Realtime and row-level access controls; game-specific Arena, friend-gifting and leaderboard rules would be implemented as custom game logic.

No backend provider, account system or online feature is locked for the first version.
## 1.15 Equipment

**Approved structure:** The canonical item definitions, individual weapon effects, provisional formulas, crafting tables and test cases live in [item-roster.md](item-roster.md). These replace the nine sample Playground item concepts and supersede the earlier deferral of unique equipment effects. They are design decisions, not a claim of runtime implementation.

- Four slots: Weapon, Armour, Accessory, Relic. Every item requires exactly one Primary Attribute (Power, Magic or Focus), matching the hero's declared primary rather than their highest current stat. No Aspect, hero rank or level requirement. Equipment artwork is independent of hero combat art.
- 54 definitions total, eighteen per attribute: 36 named/set-family items (twelve per attribute) and 18 starter/stat-only filler items (six per attribute). Each attribute has three weapon archetypes, with two named and one starter version per type; other slots each have two named and one starter version. Named items start at Rare, upgrade to Epic then Legendary, and never exist at Common/Uncommon. Starter items start at Common, upgrade through Uncommon/Rare to Epic, and never reach Legendary, belong to a set or gain a weapon effect. Both use the identical stat budget and enhancement rules at the same rarity, item level and enhancement level. Main stat is fixed, secondaries random (0–4 initially by rarity), and every owned copy is independent.
- Enhancement is guaranteed up to +15, with linear main-stat growth and secondary upgrades at every third level (unlock missing secondary stats, then improve existing ones). Costs Aether and four tiers of Tempering Dust; refinement and enhancement transfer are deferred. Rarity increases are separate guaranteed one-step upgrades, preserve item level/enhancement/instance and prior roll multipliers, recalculate stats using the new rarity factor and add one secondary roll using the shared milestone rule. Proposed prices and acquisition weights live in item-roster.md. Two-/four-piece sets provide additional stats only for named items; starter items never count toward sets.
- Crafted at the Forge or dropped from campaign stages and Boss reward claims. Crafting selects a named definition from either family; acquisitions begin at the family base rarity (Common or Rare) with randomized applicable secondaries. Higher rarity is reached by upgrading. Provisional drop family weights favor starter items in campaign and named items more often in Boss rewards. Inventory is unlimited initially; equip/unequip free outside active combat, with confirmation for moving an equipped item between heroes. Dismantle unlocked, unequipped items for Dust, including a partial return of invested Dust, and provisional matching equipment crafting materials. Filler items support the early-game loadout and salvage loop. New accounts start without equipment.
- Use the 54 generated transparent 256x256 equipment sprites in inventory, Hero Hall, Forge, rewards and the Grand Archive, with shared rarity/attribute UI and item tooltips. The same sprite represents an item at all eligible rarities and levels; starter gear looks simpler and less ornate; all effect and stat data are rendered by the interface. All 54 equipment images are imported and available via the shared asset catalogue.

### Unique weapon effects

Each of the 18 named weapons carries its own fixed automatic passive on dealing damage (including support, gauge, bonus-damage and primary status effects). Approved base activation chance is **50% at Rare, 60% at Epic, 70% at Legendary** for every named weapon. The effect identity and payload do not change with rarity, item level or enhancement. These are not intrinsic hero passives or random secondary stats. All nine starter weapons have no passive or proc roll. Armour, Accessories and Relics stay stat-based. Examples: Ironwake can apply Soaked; Bloodthorn can apply Bleed; Starweaver can gain Ultimate gauge; Dawnneedle can shield the lowest-Health ally.

- At most one proc opportunity per damaging Basic Attack or Ultimate, regardless of hit count, bounces or number of enemies. Positive actual direct Health or shield damage qualifies; turn-start damage, reaction damage, weapon-generated damage, zero damage and support-only actions do not. Resolve after ordinary skill effects and before end-of-action gauge gains. Only a living wearer can proc.
- Enemy-targeted effects use the first still-living enemy directly damaged by the action in resolved hit order; no new enemy target and no reroll if none survives. Self/ally effects may trigger on lethal hits. The base proc chance is determined by the equipped named weapon's current rarity. Ordinary effects use that chance directly; chance-based enemy status applications use the normal Effect Accuracy/Resistance formula for one roll. Bloodletting uses a fixed activation roll, then guaranteed Bleed. Hero skill upgrades and the skill-status duration node do not extend weapon procs.
- Weapon primary statuses share the existing reaction matrix, duration and reapplication rules; use the weapon's required attribute for any reaction scaling reference. No new Aspect, damage type, primary status or recursive proc chain. Non-primary weapon buff/debuff modifiers are removable and do not react. Detailed payload, shield, gauge and timing rules are canonical in item-roster.md.
- Use the headless engine's injected RNG, combat snapshots (including current equipment rarity) and resolved event playback; expose the unique effect in item details and Combat Lab results. Reuse existing combat effects/status icons and generic modifier icons; no extra artwork generation is needed.
- **Balance pending:** Assess a Common stat-only starter loadout against the 20–30% combat-strength target; include higher named set/proc power and the approved 50/60/70% rates in endgame tests. Compare proc-adjusted damage, reaction rate, sustain, control and Ultimate cycle impact across archetypes, ranks and encounter sizes before confirming numerical values.

# 2. Thematic Notes

## 2.1 Setting and atmosphere

- **Overall tone:** Cozy, slightly mysterious fantasy.
- The central hub combines the atmosphere and visual language of:
  - A botanical garden.
  - A Harbour and a separate Lighthouse.
  - An ancient archive.
  - A mechanical workshop.
  - A supernatural shrine.
- The sanctuary is intended to feel like a place that gradually becomes more lively and developed as the player progresses.
- Buildings can gain new rooms, job spaces, upgrades, and visual improvements.
- The town has a predefined layout with plots that can be expanded over time.

- **Spatial expression for the panorama:** The town should read as a small, secluded coastal sanctuary and place of refuge, not a large capital city or fortress. A sheltered harbour and calm water define one edge, with the separate Lighthouse standing beside the Harbour; greenery, cultivated garden spaces and natural scenery soften the other districts; the lighthouse Beacon gives the settlement a reassuring point of orientation. Weathered stone paths, timber-and-stone buildings, warm lantern light and a restrained magical atmosphere should preserve the established cozy, slightly mysterious fantasy tone. This is a visual composition direction, not a new gameplay system or a requirement to add another building.

## 2.2 The five Aspects

**Decided:** The five names are **Verdant, Tidal, Machine, Hollow, and Radiant**.

**Decided scope:** Aspects are fundamental affinities, not exclusive cultures or factions. Multiple cultures can share an Aspect and interpret it in different ways.

| Aspect | Thematic direction | Colour direction |
|---|---|---|
| **Verdant** | Nature, growth, vitality, botanical life. | Fern / forest green (e.g. `#39794D`). |
| **Tidal** | Water, currents, adaptation, the sea. | Teal blue (e.g. `#287F9D`). |
| **Machine** | Machinery, craft, construction, engineered order. | Warm stone and weathered brown-grey with muted copper accents (e.g. `#B9A58A`, `#655547`, `#B58B68`). |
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

This art direction should be reused across heroes and, where appropriate, monsters, equipment and other illustrated assets. The planned sprite inventory and crop-ready image-generation prompts for heroes, buildings, items, resources, town scenes and backgrounds are listed in [`prompting.txt`](prompting.txt).

## 2.6 Character relationships

- Complex hero relationship systems are **not planned**.
- Workplace bonuses are purely functional: an assigned hero produces the normal output at any workplace and receives a modest productivity bonus at an ideal workplace.
- No friendship meters, bond conversations, relationship quests or relationship-driven workplace effects are intended.

## 2.7 User interface art direction

### Approved interface specification

- Skills use large individually framed illustrated cards; upgrade tracks contain four groups of two nodes separated by level gates.
- Primary attributes use large cards; secondary combat stats use compact illustrated rows.
- Campaign chapter or geographical region selects battlefield artwork. Combat uses opposing side-view formations with floating Health and Ultimate bars, status icons above the bars with remaining turns and tooltips, and brief floating reaction names and icons.
- Inventory supports grid and list views, combining rarity borders with Aspect accents.
- Hero roster cards are tall illustrated portraits with rank, level and Aspect overlays. Hero overview uses a full-screen Aspect backdrop with bounded character artwork and floating readable information panels.
- Summoning uses animated reveals with skip and multi-summon summary.
- Shared UI uses ornate fantasy frames, decorative corners, metallic accents and magical motifs; buildings retain shared components with individual accent colours. Moderate animations respect reduced-motion preferences.
- Modal dimensions depend on content complexity. Town supports manual zoom and smooth building focus while retaining drag navigation and approved building positions.
- Consolidate repetitive building headers, bound card widths, and test at normal zoom and varied viewport sizes. Keep developer controls separate from player-facing content.
- These are approved design requirements, not a declaration of completed implementation. The canonical hero roster remains unchanged.

### Shared presentation principles

- Use an illustrated fantasy RPG presentation that complements the bold cel-shaded sprite library: dark slate foundations, warm metallic frames, strong silhouettes, layered panels and restrained magical accents.
- Keep information hierarchy, contrast, keyboard access and responsive layouts central. Decorative elements must not obscure controls or stats.
- Use Aspect-specific accents and backgrounds consistently: Verdant evokes growth and resilience; Tidal flow and adaptation; Machine invention and structure; Hollow memory and mystery; Radiant hope and renewal. These are affinities, not factions.
- Use the four canonical hero variants for full illustrations, roster portraits, compact circular avatars and side-view combat sprites respectively. Use the existing skill, status, rank, attribute, stat, resource and slot artwork wherever applicable.
- Use the illustrated town panorama and individual building sprites while preserving clickable locations and drag navigation. Refine alignment after visual testing.
- Roboto remains the readable body font; Trade Winds is reserved for prominent fantasy headings and hero identity.
- Use subtle hover, selection and reveal transitions with reduced-motion support. Avoid distracting continuous animation.
- Render shared modals above the application shell through a portal; keep dialog contents scrollable within the viewport.
- Keep asset paths centralized, preserve fallbacks for missing artwork, and audit asset coverage and responsive rendering before marking integration complete.
- The playground roadmap tracks artwork integration separately from gameplay completion.


---

# 3. Open Design Questions

The following points remain undecided or require numeric tuning. Rules explicitly marked as decided in the sections above should not be reopened unless playtesting reveals a problem.

## 3.1 Combat and engine questions

1. **Damage modifier order:** What is the exact order and stacking behaviour for critical hits, buffs, debuffs and other direct-damage modifiers? Which modifiers are additive, multiplicative or capped?
2. **Shield refresh rules:** Shields from separate sources stack. When the same source grants another shield, should it replace the old shield, refresh its duration, or preserve the larger remaining value?
3. **Action queue:** What is the exact Speed-to-delay formula, initial queue order, tie-breaking behaviour and handling of defeated units?
4. **Autoplay targeting:** What target priorities should each role use, and which skill patterns permit manual target override during active play?
5. **Reaction balance:** What exact numeric values should the 21 reactions use after simulation and playtesting?
6. **Status-effect chance values:** How should the new 40–60% base application chances for chance-based statuses be tuned and how should Effect Accuracy / Resistance values be distributed across future heroes and equipment?

## 3.2 Hero progression and resource questions

8. **Linear hero stat gains:** What are the exact Power, Magic, Focus, Health, Defence and Speed gains per level for each starting Rank?
9. **10-level breakthrough formula:** Does each 10-level breakthrough multiply every current base combat stat by 1.10 and multiply future per-level gains by another 1.10, exactly as currently described? Which stats are excluded, how are values rounded, and how should release-ceiling breakthroughs work?
10. **Rank Promotion effects:** What exact stat-potential increase and unlocks does each C→B, B→A and A→S promotion grant? What are the Hero Shard, rank-material and Aether quantities?
11. **Aspect level-material costs:** At which exact points are the five Aspect material tiers consumed, how many are needed, and is the fifth tier a level-100 capstone?
12. **Hero enhancement template tuning:** Are the shared node effects and their values balanced (Primary Attribute, Effect Accuracy, Health, status duration, Effect Resistance, Defence and Ultimate gauge gain)? What are the costs and materials?
13. **Skill upgrade template tuning:** What are the exact gauge increments, personal Ultimate-threshold reductions, status-chance increases, coefficient increments and fallback rules for skills without applicable effects? What are the manual quantities and Aether costs?
14. **Resource tuning:** Are Aether, Experience Wisp/Tome/Codex and the five Aspect material names suitable final names? What are their exact drop rates, values, costs and sources?
15. **Experience income:** How much experience should heroes gain from active combat and from the designated idle team? Does the idle team always earn experience or only when assigned to campaign activity?
16. **Hero-specific enhancement materials:** What is the material family and acquisition route for the eight-node hero enhancement path?
17. **Equipment balancing:** The 54-item roster, two distinct rarity paths, +15 enhancement, four slots, named-only sets, and named weapon effects with 50/60/70% base chances are specified in [item-roster.md](item-roster.md). Validate the provisional stat budgets, costs, family drop weights, rarity-upgrade roll preservation, reaction frequency and support/gauge effects in the Combat Lab. Refinement and enhancement transfer remain deferred.
18. **Team resonance and companion:** What are the exact five-hero resonance values and mixed-Aspect bonuses? What role does the possible sixth-slot companion play, and does it act on the continuous action queue?

## 3.3 Sanctuary, campaign and recurring content

19. **Sanctuary production and building loops:** What are the exact rates, caps and assignment rules for Aether, Tempering Dust, Expedition Energy, Experience Wisps, selected Laboratory materials, Companion Feed and Remembrance Sigils? What are the Greenhouse crop lists, growth times, stock rules and hourly 50–200% market-price behaviour?
20. **Building progression and collection tracks:** Which buildings unlock at which milestones, what do their upgrade paths cost, how do building levels affect production or activity capacity, what Archive collection milestones grant town boons, and what Shrine shard-conversion milestones grant?
21. **Campaign content:** What are the final authored enemy levels and Elite milestone strength modifiers? Chapter lengths and formation sizes are approved.
22. **Campaign idle rewards:** What are the exact reward rates for each selected completed Chapter? Can the player change the selected Chapter at any time? Is the proposed 12-hour accumulation cap correct?
23. **Expeditions:** What are the expedition durations, assignment limits, reward tables, hero effectiveness rules and failure conditions?
24. **The Endless Descent:** How does Depth difficulty scale, how are rewards distributed, can players repeat cleared depths, and do they resume from their best depth or start at Depth 1 on a new run?
25. **Aspect Towers:** What are the floor structures, weekly reset rules, attempt limits and rewards? Are tower rewards primarily the matching Aspect materials?
26. **Gacha guarantees:** VT06.2 replaces fixed A milestones with rolling 10-pull A pity, preserves C/B tutorial guarantees and guarantees the first S by pull 25, resetting S pity to 100 after any S. Base rarity odds remain 45% C / 35% B / 19% A / 1% S. See section 1.12 for confirmed interaction rules.
 
## 3.4 Town, interface and account progression questions

29. **Town unlock triggers and tutorial pacing:** The broad building phases are selected (four during opening onboarding, one early, two midgame and two later). What exact campaign/story or account milestones trigger each unlock, and in what order should the four start-phase buildings be introduced during the tutorial?
30. **Workplace system:** Which building levels unlock additional workspaces beyond the initial Level 1 slot, what is the exact ideal-workplace productivity bonus, and should assigned heroes remain eligible for combat teams?
31. **Summoning Hall:** What is its final name, does it have a passive resource output, and which summon resources or tickets are used there?
32. **Quest Board and Account Level:** What actions grant Account XP, how does Account Level progress, and what are the daily/weekly task reset rules and reward-scaling curves?
33. **Greenhouse and Laboratory:** What are the initial crop types, growth times, reward types, market price update details, Laboratory unlock order and material-specific production rates?
34. **Shrine:** What is the Shrine's passive output, Hero Shard-to-Sigil conversion rate, and Sigil shop price structure?
35. **Battle convenience:** At what point does 3× speed unlock, will faster speeds exist, and which non-campaign combat modes can be skipped after a first clear?

## 3.5 Future online features

36. **Online backend:** When online features become a priority, should the game use a managed game backend such as Nakama, a general backend such as Supabase, or another provider?
37. **Arena format:** Should the Arena be asynchronous against saved defensive teams, or is live real-time PvP ever required?
38. **Social rules:** What are the friend discovery, friend limit, daily energy gift/claim limits, and anti-abuse rules?
39. **Leaderboards and profile sharing:** Which statistics should be ranked, how often should leaderboards reset, and which profile information (including the showcase hero) should be public?
## 3.6 Implementation questions

40. **Data and save structure:** What exact data schema and save-versioning strategy should be used for heroes, three upgrade tracks, resources, summons, buildings, campaign selections and challenge progress?
41. **Prototype boundaries:** Which small group of heroes, reactions and enemy formations should be included in the first combat prototype before the complete progression and sanctuary systems are connected?

# 4. Quick Reference — Decisions So Far

- **Working project name:** Eternal Sanctuary (not confirmed as the final public title).
- **Game structure:** Gacha RPG with fully automated, idle-able combat and a sanctuary-management layer.
- **Hub:** One expandable, wide sanctuary panorama is the primary navigation interface. Its buildings are arranged organically and radially around a central plaza, with predefined camera zones and an adaptive overview.
- **Town layout:** Hero Hall faces the central plaza; Summoning Hall stands just behind it. The left garden district contains the Conservatory and Spirit Sanctuary; the upper-left quiet district contains the Grand Archive; the right workshop district contains the Forge and Alchemical Laboratory; the upper-right secluded area contains the Shrine; and the Harbour and Lighthouse sit beside one another along the lower waterfront. The Lighthouse is a separate building, not part of the Harbour.
- **Building unlocks:** Hero Hall, Summoning Hall, Harbour and Forge unlock during opening onboarding; Grand Archive in early progression; Conservatory and Spirit Sanctuary in midgame; Alchemical Laboratory, Shrine and Lighthouse later. Unlocks use mixed campaign/story and account/meta progression; exact triggers and tutorial reveal order remain open. Locked plots remain visible.
- **Town navigation:** No conventional side/bottom navigation. Camera movement is intended to be zone-based; selecting a building focuses its area and opens a large modal interface over the town. Building modals target approximately 95% of viewport width and height. Floating widgets use a corner layout: profile/avatar top-left, currencies/resources top-centre/right, mailbox/events top-right, Sanctuary immediately left of Quests at bottom-left, and settings bottom-right.
- **Quest Board:** A small orb marker near the central plaza, not a tenth building or a literal noticeboard illustration. A separate bottom-left **Quests** HUD widget opens the Quests modal; the orb and widget lead to the same interface. The adjacent **Sanctuary** widget opens the workforce overview and individual building assignment tabs.
- **Summoning:** Dedicated ninth building (working name Summoning Hall), unlocked very early and required in the first playable version. First summon of a hero grants the full hero; later copies grant that hero's Hero Shards.
- **Quests:** The Quests interface provides daily quests, weekly quests and achievements. Tasks are optional but important long-term rewards; Aether and hero XP scale with Account Level.
- **Tutorial:** Required first-time guided sequence using the permanent account. Tutorial summons and campaign clears remain part of the player's normal progress.
- **Hero profile display:** The player can select one owned hero as a showcase hero, separately from their profile avatar.
- **Hero management UI:** A working 25-hero roster with in-progress portraits; roster grid with sorting / filters; a structured Overview with a large portrait area, grouped stats, skill cards and improvement-track summary; Skills, Training and Equipment detail tabs; drag-and-drop five-slot team formation and three saved team presets. The prototype also exposes Showcase and Workspaces tabs.
- **Combat controls:** 1× and 2× speed initially; 3× may unlock later. Campaign progression battles cannot be skipped; other modes may be skippable after a first clear.
- **UI direction:** Minimal, modern and slightly mysterious, with a cool dark-slate foundation, restrained gradients, crisp organized panels and prominent but controlled Aspect-specific colours. Hero screens prioritize portrait area, stats, skills and separate improvement sections. Use explicit placeholders until character artwork is ready; no UI/town animations in the first version.
- **Online/social (deferred):** Possible accounts, friends, daily energy gifts, asynchronous Arena, leaderboards and public showcase profiles. Requires a trusted backend and server-side validation.
- **Primary attributes:** Power, Magic and Focus. Every skill explicitly selects its scaling source; the hero's Primary Attribute is the intended default.
- **Damage model:** One common damage value; no Physical/Elemental damage types. Base damage is scaling stat × coefficient ÷ 100.
- **Secondary stats:** Health, Defence, Speed, Critical Rate, Critical Damage, Effect Accuracy and Effect Resistance. Attack and Accuracy are removed.
- **Status chance:** Base chance + attacker Effect Accuracy − target Effect Resistance, clamped to 0–100% for chance-based statuses. Bleed is guaranteed and ignores this formula.
- **Aspects:** Verdant, Tidal, Machine, Hollow, Radiant; fundamental affinities shared by multiple cultures. Apply the attacker's Aspect matchup separately to each target hit.
- **Primary statuses:** Rooted (-10% Speed), Soaked (-10% Defence), Jammed (-50% Ultimate gauge gained), Unravelled (-20 percentage points Effect Resistance), Soulmarked (10% damage-to-Health return) and guaranteed Bleed (3% of target Max Health as ordinary damage; no Aspect matchup or critical hit; bypasses shields but still uses Defence and other applicable non-Aspect modifiers).
- **Hemorrhage:** Bleed + Bleed creates 1-Turn Hemorrhage, dealing 10% of target Max Health as fixed True Damage directly to Health; no critical hit, Defence, shield or other modifier.
- **Status reapplication:** Ordinary statuses replace existing ones only when the new duration is longer. Reapplying Bleed follows this rule. Reapplying Bleed to a target with Hemorrhage triggers an immediate 10% Max Health True Damage explosion and leaves 1 Turn of Hemorrhage.
- **Reactions:** 21 total pairings. A reaction resolves at most once per original skill action. Enemy-applied statuses can trigger the same reaction rules against the player's team.
- **Hero kit:** One Basic Attack and one automatically triggered Ultimate; no additional active skills. Passives may be introduced later; the first 25 heroes have none.
- **Turn system:** Continuous action queue; Speed controls the delay until a unit acts again. No global rounds.
- **Targeting:** Role-based autoplay priorities with skill-defined enemy patterns (`lowest-health-enemy` etc.). Enemy target override during active play is optional; ally patterns (`all-allies`, `lowest-health-ally`, `random-ally`, `self`) are always automatic.
- **Ultimate gauge:** 100 maximum, +25 after a Basic Attack, +10 when hit. The starting Ultimate activation threshold is 100; an individual Ultimate's skill-upgrade track may lower that threshold.
- **Critical baseline:** 10% Critical Rate and 150% Critical Damage for all heroes. Healing, shields, Bleed and Hemorrhage cannot critically hit.
- **Aspect advantage multipliers:** 150% / 100% / 75% for advantage / neutral / disadvantage.
- **Team size:** Five regular heroes; a companion may eventually occupy a sixth slot.
- **Ranks:** C, B, A, S, with S as the highest rank. Every hero can eventually reach S; all hero titles are visible from Rank C.
- **Rank stat budgets:** Current starting baseline: C 90, B 105, A 120, S 140 total Power + Magic + Focus.
- **Level ceiling:** Configurable; current star artwork supports progression through 180. Normal level growth is linear, with separate 10-level breakthroughs.
- **10-level breakthroughs:** At every released ten-level milestone, a breakthrough applies a 10% multiplicative increase to current base stats and increases future per-level growth by 10% again, compounding over time.
- **Aspect level materials:** Five tiers for each of five Aspects (25 variants), with a new tier every 20 levels.
- **Hero enhancement:** One shared eight-node path used by every hero: +10% Primary Attribute, +10 percentage points Effect Accuracy, +10% Health, +1 Turn to statuses applied, +10% Primary Attribute, +10 percentage points Effect Resistance, +10% Defence and increased Ultimate gauge gain. Values/edge cases remain subject to tuning.
- **Skill progression:** Basic Attack and Ultimate each have their own eight sequential nodes, using shared templates. Nodes 1/5 improve coefficients; 3/7 improve status chance or a numerical fallback; 2/4/6/8 adjust Ultimate gauge gained or required. Attribute-specific skill manuals have four volumes, each covering two nodes.
- **Equipment:** 54 items across Weapon, Armour, Accessory and Relic: 36 named Rare→Epic→Legendary items with two-/four-piece sets and unique weapon effects (50/60/70% base chance), plus 18 stat-only Common→Uncommon→Rare→Epic starter items with no sets/passives. Strict Primary Attribute matching, shared fixed main/random secondary stats and +15 guaranteed enhancement. See [item-roster.md](item-roster.md) for all 18 weapon effects, acquisition and provisional numbers. Persistent runtime integration is implemented; numerical balancing and browser QA remain open.
- **Hero specialization:** Fixed hero identity and kits; no separate branching build system at this stage. Equipment provides passive build variety without changing the hero's two active skills.
- **Currency:** Aether is the working name replacing Gold.
- **Hero XP items:** Experience Wisp (1 unit), Experience Tome (25 units), Experience Codex (625 units). Item use also costs Aether; excess XP at a breakthrough cap is wasted.
- **Rank Promotion:** Costs Aether, rank materials and Hero Shards. Duplicate summons become Hero Shards, but duplicates are not mandatory. At the Shrine, the player decides freely when and how many Hero Shards to convert into Remembrance Sigils, which can buy shards for a selected hero.
- **Campaign:** Predefined Chapters, Stages and Waves; Chapter 1 is planned for 10 Stages, boss stages every 5 Stages.
- **Campaign idle rewards:** The player chooses any fully beaten Chapter to determine campaign idle income; higher Chapters give greater rewards. No offline battle simulation or automatic Chapter clearing. Campaign idle rewards are separate from sanctuary production; 12-hour accumulation cap is a working proposal.
- **Expeditions:** Timed Harbour activities using assigned heroes for focused rewards.
- **Permanent challenge:** The Harbour hosts The Endless Descent (working name), starting at Depth 1 and scaling indefinitely as far as the team can progress.
- **Time-gated challenges:** Five Aspect Towers; one tower per weekday, cycling Verdant, Tidal, Machine, Hollow and Radiant Monday–Friday; all five open on weekends. Teams may contain only heroes matching the tower's Aspect.
- **Gacha introduction:** Introduction Banner is the only banner for the first 25 summons, with C on pull 1 and B on pull 2, rolling A pity of 10 and the first S by pull 25. An S resets S pity to 100. Normal rarity odds are 45% C / 35% B / 19% A / 1% S. The permanent banner then becomes available with all current roster heroes and carries both counters forward.
- **Sanctuary:** Eleven buildings: Trading Post (recurring stock), Hero Hall (Aether), Forge (Tempering Dust), Conservatory (harvestable market stock), Harbour (expedition dispatch and main adventure hub), Lighthouse (Expedition Energy management), Grand Archive (Experience Wisps), Alchemical Laboratory (one chosen material at a material-specific rate), Spirit Sanctuary (Companion Feed), Shrine (Hero Shard-to-Remembrance Sigil exchange; passive output TBD), and Summoning Hall (name/output TBD). Empty workplaces produce nothing; any assigned hero produces normal output and ideal-workplace heroes receive a modest bonus.
- **Technology:** React + Vite + JavaScript; combat logic in a framework-independent pure JavaScript engine; definitions data-driven and local saves versioned.
- **Current design priority:** (1) Town panorama, building unlocks and building resource loops; (2) screen structure, hero management and summoning; (3) resource economy, Account Level and task rewards; (4) campaign and activity interfaces; (5) combat edge cases and equipment; (6) future online/social features.
- **Prototype order:** Establish the town panorama, one building-modal interaction, Hero Hall, Summoning Hall, team formation and a small Campaign battle loop first. Then connect the other building resource systems; online features are a much later phase.

## Approved gameplay and presentation refinements

- Each campaign Chapter has an Aspect affinity independent of its enemies' Aspects. Chapter affinity selects the regional battlefield artwork and is reserved for future mechanics.
- Stage rewards are fixed, authored per stage. Aether (the general-purpose gold-equivalent currency) increases with chapter and stage progression; every fifth stage is a boss stage and additionally awards resources. Exact amounts and material tables remain open.
- Expeditions grant guaranteed rewards plus one bonus roll per expedition (a successful roll grants the authored bonus package). Collection opens an illustrated reward summary separating guaranteed and bonus materials; probabilities and amounts remain open.
- Combat temporarily replaces the town in a dedicated screen. Rear-row characters are slightly smaller; Health and Ultimate bars remain visible, while names and exact values appear on hover or keyboard focus.
- Duplicate summons retain hero artwork with a shard quantity overlay. Duplicate quantities depend on the hero's original C/B/A/S rank, not their current promoted rank. Exact quantities remain open.
- Item tooltips include name, tier, description, owned amount, sources and uses. Quantities use compact notation with exact values in tooltips.
- Buildings share dark panel surfaces with individual accent colours and decorative motifs.

## Approved combat animation and reward questionnaire decisions (2026-12-21)

These decisions refine presentation without revising the mechanically unified damage model, canonical hero roster or balance coefficients.

- Melee attacks use a short lunge toward the selected target and return to formation; the Health and Ultimate bars remain anchored. Ranged attacks use moving source-to-target projectile sprites.
- Area-of-effect attacks show an individual effect on every affected target. AoE and non-bouncing multiple-target effects land together; bounce attacks travel sequentially from the initial attacker to the first target and then between the actual resolved targets.
- Multi-hit attacks display separate impact effects, damage numbers and Health changes for each actual hit. Future multi-hit AoE attacks show the same hit index simultaneously across affected targets.
- Health and shield values, damage numbers and hit-recoil poses update at the visual impact, not at action start. Turn-start damage precedes the cast. Playback consumes resolved events; no RNG, targeting, damage, actions, reward eligibility or final battle outcome may depend on animation timing.
- The roster explicitly uses one common mechanical damage calculation. Physical / Aspect / support are **visual effect families**, selected per skill independently of scaling stat or the acting hero's Aspect, with individual overrides. The first-pass visual map for the 50 current skills is presentation data only.
- Existing attack and casting poses are used now. Dedicated Ultimate poses for all 25 heroes are planned later; Regular enemies do not have Ultimates; Elites and Bosses do. For those 15 enemies, reuse attack poses for Ultimates initially, with dedicated poses later if needed. Dedicated reusable effects for all 21 named reactions are also planned later. Existing effects and reaction labels provide interim feedback.
- Battle playback timings scale with selected battle speed; reduced-motion mode removes travelling effects and lunges, simplifies feedback and keeps actual impact values. Pause and phase-step controls support inspection.
- Companion battlefield participation is explicitly deferred until companion combat roles and rules are designed. The five documented companion artwork identities are retained.
- Hero fragments use the existing five Aspect backgrounds, five matching foreground borders and hero portraits; no individual fragment artwork is required.
- The expedition bonus uses one roll per expedition; duplicate summon fragment quantity is determined by the hero's original rank. Actual guaranteed quantities, bonus package/chances and C/B/A/S duplicate amounts remain undecided. The UI must not imply real reward delivery until those tables and persistent claim rules exist.

See [Combat presentation questionnaire](combat-presentation-questionnaire.md) and [Combat Engine Implementation](combat-engine.md).

## Approved development decisions — 2026-12-21

This section supersedes conflicting earlier prototype rules. Numerical progression/economy tables require explicit user approval; do not invent final values.

- Campaign: increasing enemy levels and authored encounter modifiers; full first-clear and reduced repeat rewards. Every stage grants one Summoning Scroll on first clear. Surviving units carry Health, gauge, shields, statuses and remaining action timing between waves. No persistent battle history. Bestiary reveals complete entries on first encounter.
- Bosses: dedicated Harbour tab, Verdant Monday, Tidal Tuesday, Machine Wednesday, Hollow Thursday, Radiant Friday (existing Aspect schedule), all five on weekends; unlimited attempts, rewards limited per difficulty, first-clear plus repeat farming rewards. Ten initial victory-unlocked tiers. First clear per Aspect/difficulty is independent of the provisional three repeat claims shared per UTC day; numerical reward quantities are implemented for testing.
- Heroes: nonlinear XP thresholds; rank-independent growth based on individual base stats; Aspect materials and Aether for breakthroughs; promotion increases original stat potential to the new rank budget; equal combat XP for all participants including defeated heroes. Enhancement node 8 increases gauge generation by 20%. All remaining numerical tables require approval.
- Summoning: Scrolls or premium currency; original-rank duplicate fragment amounts deferred. Permanent pool contains all 25 heroes with equal odds within rank; S-rank guaranteed within 100 pulls. Shrine permits manual conversion of any owned fragments with confirmation and unlimited Sigil purchases.
- Sanctuary: initial building cap 10, expandable; instant upgrades costing Aether and building-specific materials; workforce slots unlock at building milestones; preferred workplace +50% productivity; workers can fight but cannot be dispatched on expeditions. Unstaffed production reduced. Twelve-hour offline production cap; manual collection from buildings and Sanctuary overview.
- Expeditions: 15 minutes to 8 hours, minimum team requirements, extra heroes improve single bonus roll chances; dispatched heroes remain combat-eligible. Daily reset 00:00 UTC, weekly Monday 00:00 UTC. Approximately ten fixed daily and ten fixed weekly quests. Player selects any fully cleared chapter for passive farming; chapter-specific material drops incentivize lower chapters, hero fragments potentially later.
- Tutorial: mandatory, empty starting roster, one initial Scroll; pull 1 random original C, fight chapter 1 stage 1 with that hero; first clear grants Scroll; pull 2 random original B. Further stage first clears each grant a Scroll. A rolling 10-pull pity and first S by pull 25 apply; no fixed A at 20 or additional S at 25 after an early S. Building unlocks combine campaign and account milestones. Account XP from all major activities; levels unlock features and increase resource rewards.
- Presentation: reaction artwork on trigger unit shortly after ordinary impact; keep free drag with smooth building focus; companion development deferred until core progression works.

Implementation status: first-clear Scroll grant and wave state carryover implemented; other decisions above are approved design, not claims of completed gameplay. Premium exchange rate, XP/stat curves, costs, rewards, reset reward limits and all other unspecified numbers remain open.

## Approved numerical progression values

XP to next level = round(100 × 1.05^(level−1)). Wisp/Tome/Codex grant 100/2500/62500 XP. Automatic leveling stops at breakthrough gates and discards excess item XP at the gate. Linear per-level growth: Power/Magic/Focus 2%, Health 3%, Defence 2%, Speed 0%; each breakthrough multiplies accumulated growing stats and future gains by 1.1. Shared derived stats are connected to Hero Hall and campaign combat. Repeat campaign reward multiplier 0.25 and unstaffed productivity 0.5 are approved configuration values; reward tables and workforce production integration remain pending. Prototype cap 180 (not a permanent ceiling). Paid breakthrough and enhancement costs remain undefined. Regression/build/browser QA pending.

Upgrade gate revision: all three eight-node tracks use one node per 20 levels. Existing effects and costs are unchanged. Prototype hero ceiling raised to 180 to match existing breakthrough art and permit all nodes to be reached.


### Equipment system implementation and Aspect attributes

See [item-roster.md](item-roster.md) and [equipment-questionnaire.md](equipment-questionnaire.md). A single saved owned-instance model supports the four Hero Hall slots, named/starter acquisition, Forge enhancement and rarity purchases, locks, moves and salvage, shared inventory and Archive discoveries. Derived attributes and current weapon passive data are captured at combat entry; all 18 named passives use the headless resolver and replay event stream. The Combat Lab can include equipped gear, and developer tools can grant a definition, item level and allowed rarity. Campaign victories make seeded equipment and material drops; Boss-mode claims now use the same inventory and reward resolver. Ten new rate stats roll on equipment and are represented in hero/enemy combat units: five Aspect damage bonuses and five corresponding damage reductions. The approved calculation is multiplicative by source Aspect, with a 75% reduction cap and no effect on true damage, reactions or DoTs that ignore Aspect. All ten use a provisional 3pp base. New players start without equipment; a stocked demo is available through Developer Tools. The rarity icons are hexagonal gemstone medallions, visually independent of hero rank emblems.

Working Dust economy: Tier 1 passive Forge production is collectable (0.5/min empty or 1/min staffed per workspace, account multiplier, 12h cap); campaign victories guarantee one stage-band Dust and a crafting material. Higher-tier sources and rates remain provisional.


### Approved equipment follow-up
20% equipment drop per campaign victory: conditional starter/named 90/10, base rarity only. All ten Aspect stats are eligible; 75% reduction cap and attacker-Aspect damage math confirmed. Forge level × 10 is the independent crafting and item-level upgrade cap (10–100). Campaign drops equal the chapter number, not stage or Forge level. Other acquisition levels remain unchanged pending balancing. Existing gear can be leveled to a chosen higher item level for the approved cumulative cost (100 Aether × each target level + matching materials equal to that level), preserving rarity, enhancement and rolls. Life Leech is accepted as an existing combat rate stat, distinct from Soulmarked. Forge upgrade uses the shared building cost. Bulk salvage supports filtered multi-selection, exact refunds and atomic validation. Rotating Boss challenge tab uses one canonical Boss, ten difficulties, first clears with triple rewards, and a provisional shared three repeat reward claims per UTC day. First-clear loot gets three ordinary equipment rolls. Boss scaling, repeat quantities and daily quota need visual/economic QA. All nine utility/crafting icons, 100 recovered new combat poses and 18 environments are integrated; the ten Regular optional Ultimate sprites are unused because Regulars have no gauge. Defeat uses same-sheet relative size and partial opacity so fallen units remain visible.


### Current workforce and icon implementation (2026-12-22)
All ten buildings have assignable workplaces, including the Summoning Hall and Lighthouse; assignment availability follows building unlocks. Quest Board is not a building. Each unlocked building begins with one slot; building levels 4, 7 and 10 add slots. A hero can occupy one workplace and may fight, but cannot go on expeditions until unassigned. Forge preferred-workplace bonus and locked-building production behaviour are implemented; other production modifiers remain open. Lighthouse manages Expedition Energy capacity and regeneration; Harbour manages dispatch. Round job icons use building color tokens, and Building Supplies is represented by wooden planks and bricks.


### Proposed workforce economy revision (2026-12-22 — awaiting approval)

Starseals replace the working premium-currency name Aethermarks. The
currency is visually a miniature bound cosmic eclipse, not a diamond or
gem. The icon and resource catalogue entry are implemented; acquisition
and premium transactions are not enabled. Starseals should not be a
passive production output.

The following changes are proposals, not implemented or approved rates.
Retain existing workforce principles: vacant 0.5x, staffed 1x, preferred
1.5x for production, additive 20% growth per building level, account-level
reward bonus, capped offline accumulation for 12 hours, and settlement at
the old rate before changing staffing or production focus.

- Hero Hall: Aether and a modest fixed second output of Experience Wisps,
  both basic hero-development resources.
- Grand Archive: selectable Power/Magic/Focus Skill Manuals, initially
  Vol. 1 with Vol. 2 gated by building progression; higher volumes remain
  active-content rewards for the prototype.
- Forge: one selected production focus (Tempering Dust Tier 1, Equipment
  Alloy, or Enchanted Fibre). Keep higher Dust tiers tied to active rewards.
- Conservatory: retain crop cultivation and market stock; workforce
  productivity accelerates growth, without also multiplying sale prices.
- Spirit Sanctuary: retain Companion Feed.
- Summoning Hall: persistent Ritual Preparation progress toward ordinary
  Summoning Scrolls, 24 staffed-slot hours per scroll at level 1; impose a
  provisional maximum rate of two scrolls per day across the building.
  Collect fractional progress into a persistent meter under the 12-hour
  accumulation cap. No influence on banner rates, pity or guarantees.
- Shrine: collect Remembrance Sigils, one per six staffed-slot hours at
  level 1, maximum provisional rate of 24 Sigils/day, alongside the
  existing manual Hero Fragment exchange (1:1, purchases 2:1).
- Lighthouse: base Expedition Energy regeneration exists independently
  of workforce; upgrades increase capacity and regeneration, staffing
  gives a modest additional regeneration benefit. Harbour dispatches.
- Harbour: workforce service benefit improves expedition bonus-material
  probability, fixed at departure; guaranteed rewards and energy cost
  do not change; keep one bonus roll per expedition.
- Alchemical Laboratory: one selected material at a time from a cross-
  category allowlist. Initial candidates: Aether, Wisps/Tomes, Tier 1
  Dust, Equipment Alloy, Enchanted Fibre, five faint Aspect shards;
  Companion Feed after Spirit Sanctuary unlock. Later consider Tier 2
  Aspect shards and more manuals. Exclude Starseals, Scrolls, Hero
  Fragments, Remembrance Sigils, Building Supplies, Equipment instances,
  high-tier promotion materials, and Expedition Energy.

Only actual quantities and rates already implemented remain authoritative
until this proposal is accepted; no new balance changes were made here.

### Summoning artwork direction (2026-12-22)

The Introduction and Permanent banners will share one simplified cel-shaded
2:1 hero ensemble illustration (five original S-rank heroes as focal figures,
with smaller A-rank supporting heroes). The labels, guarantees, buttons,
pity and border are rendered by the interface rather than baked into artwork.
The proposed supporting cast is Moss, Rook, Vexa, Dorian and Eira; actual
canonical hero art is the identity reference. This illustration does not
change hero selection or rates. A first Special banner is planned, without
an expiration in the prototype; its featured roster, rates, pity, currency
and event artwork remain open for questionnaire approval. Existing Special
Summoning Scroll and Starseals assets can be reused. See prompting.txt
entries 269–270. No new images or summon mechanics in this documentation pass.

### Battle presentation update (2026-12-22)

The dedicated battlefield has two vertical team rails at desktop widths:
five allied formation slots on the left, five enemy positions on the right,
plus one companion slot on each side. Portraits, Health and Ultimate bars,
ability icons, active-unit emphasis and defeated visual states reflect the
same displayed combat frame. Regular enemies have no Ultimate gauge;
vacant slots are retained. The demo companion is explicitly a non-combat
preview until companion assignment and combat rules are designed. On narrow
screens the rails become compact horizontal rows above/below the field.

While any hero, Elite or Boss executes an Ultimate, display its existing
dedicated Ultimate pose in a small Aspect-accented battlefield cut-in with
ability icon/name. The cut-in begins with the cast and spans the actual
approach/impact sequence, vanishing before the next action. Playback speed,
pause, phase stepping and reduced-motion behaviour share the existing visual
timeline; no extra action delay is added. No combat formulas have changed.

## Feature unlock progression
Basic tabs and building upgrades open with their building. Tutorial gift claim unlocks Summoning History and Workspaces, Forge Salvage and Harbour Workspaces. Clear 1-5: Hero Equipment; 1-10: Hero Skills and Forge Crafting; 2-10: Forge Enhancement (including item leveling); 3-10: Archive Reference; 4-10: Expeditions; 5-10: Boss Challenges and Forge Rarity Upgrade. Endless Descent, Aspect Towers, Harbour Events and Laboratory Conversion remain locked in fresh saves. Demo bypass retained. Shared featureAccess gates navigation and reducer actions; existing expedition claims remain accessible at reducer level to preserve earned rewards. Regression tests added; execution and browser QA pending.

- Approved economy: linear building supplies 10×current level; Rare crafting ×10 Aether ×5 materials, crafting level highest cleared chapter (implemented, CI pending). Pending: six expedition durations 15m–8h all cost 1 energy, approved reward tables and bonus 10% +10pp extra hero +5pp effective Harbour workspace capped 75%, bonus 50%; scrolls 1/24h no daily ceiling; Shrine C/B/A/S 2/1/.5/.25 fragments/h capped 100/day; Archive selectable manuals; Laboratory approved pool; Conservatory +20% growth speed per effective workspace.


## F00 — Campaign and renewable equipment

Campaign stages are one-time victories; failed attempts may be retried. Crafting unlocks after 1-4; instant random, slot and exact recipes. Forge produces Alloy and Fibre at provisional 6/hour each before workforce modifiers, with 12-hour storage. Expeditions unlock after 2-10; reward pools include materials, Aether, XP, scrolls and Starseals; guaranteed Common gear for C/B and Uncommon for A/S is the approved design. Explicit ranks: C 15–30 min, B 60 min, A 120–240 min, S 480 min. Primary resource guaranteed; each additional resource rolls independently at 35%, followed by one shared bonus roll. Claim reveals deterministic equipment identity and rarity. Values provisional; browser verification pending. Simulator no longer farms cleared stages; simulation workflow manual only. Storage expansion by account level deferred.


## F02 — Trading Post

A new Sanctuary building, Trading Post, provides gameplay-only spending of Aether and Starseals. Daily limited stock: basic resources and consumables. Weekly limited stock: basic and progression materials. Monthly limited stock: important rewards such as hero shards and special summoning scrolls. Approved: unlock after 1-5; fixed recurring catalogue; resets at 00:00 UTC (Monday weekly, first day monthly); monthly shards target a selected owned hero; building upgrades unlock additional offers. The 14 implemented offers have approved prices, quantities and level gates; special scroll mechanics remain unresolved. Persist purchases by offer and period; validate currency, stock and grants atomically in the reducer. Reuse shared resource icons, tooltips, reward displays and building modal components. No real-money purchases. Building placement and artwork pending.


Trading Post catalogue approved at 100% prices: daily wisps 5/500 Aether (5 purchases), alloy and fibre 5/400 each (3 each), dust 10/600 (3), feed 10/500 (3, level 3). Weekly supplies 10/2500 (3), tomes 2/3000 (3, level 2), scroll 1/100 Starseals (5). Monthly 10 shards per purchase, C/B/A/S prices 100/150/250/400 Starseals, five shared purchases per original rank, building levels 1/2/3/4. Weekly breakthrough materials and manuals implemented at approved prices (100/75 Starseals), quantities (5/3), shared limits (3 each), gates (2/3). Special Summoning Scrolls are developer-grantable; special banners and normal acquisition deferred. Reducer, save normalization, town marker and stock tabs implemented; cumulative CI #281 passed.


### Conservatory, Trading Post and Forge — implementation checkpoint

Conservatory: six persistent plots, unlocked at building levels 1/2/4/6/8/10. Base growth: Moonleaf 5m, Glass Orchid 10m, Tide Reed 15m, Sunroot 30m. Collect All harvests mature crops; Replant All restores remembered crops in empty unlocked plots. Legacy planted crops remain harvestable. Existing yields and market values unchanged.

Trading Post: 14 approved offers implemented; monthly full stock costs 4,500 Starseals. Responsive reward cards and original-rank owned hero selection implemented. Weekly selection implemented: five tier-I Aspect materials for 100 Starseals (3/week, level 2), or three Volume I attribute manuals for 75 Starseals (3/week, level 3), shared stock per offer. Weekly Starseal maximum 1,025. Special Summoning Scrolls are developer-grantable; special banners and normal acquisition deferred. Unlock/upgrade/save integration tests committed in b0a6478; their CI result and final visual review pending.

Forge: Alloy/Fibre production sprites, shared equipment identity, rich effect descriptions and crafting resource tooltips implemented. Forge detail workflow #275 and cumulative workflow #281 passed; remaining navigation and control styling pending. F03 remains gated on Trading Post verification.

F02 approved catalogue verification passed workflows #294 and #298. F03 started: Lighthouse storage and regeneration countdown implemented; energy and developer scroll regression tests pending CI.

## Mandatory onboarding — December 24 update

The fresh-account sequence is first summon, 1-1, second summon, 1-2, Keeper's Gift, 1-3, compatible starter weapon crafting and equipping, 1-4, experience-item leveling, 1-5 and second Campaign slot assignment. Persistent tutorial milestones govern guidance and default combat mode; explicit combat preferences are preserved. Weapon crafting requires an owned hero of the matching attribute. During crafting onboarding only exact compatible starter weapons are offered; named recipes require 5-10 and discovery. Stranded crafting saves receive a one-time affordability top-up during normalization. Playground header tools remain accessible during tutorial guidance.

Verification: workflow #353 passed compatibility, recovery and milestone tests. Full reducer playthrough test added in 49e5afa; CI and browser interaction verification pending. Mandatory onboarding is not signed off.

Next phase (deferred until verification): optional persistent contextual building introductions, starting with planting/harvesting in the Conservatory and manual production in the Grand Archive, then other buildings at existing unlock milestones. These should not impose additional mandatory navigation restrictions.

## New-user experience development priorities

Prioritize the first hour and independent playtesting. Existing unfinished tasks remain in the backlog.

- **UX01: Mandatory onboarding reliability.**
- **UX02: Combat satisfaction and presentation.**
- **UX03: Contextual building introductions.**
- **UX04: Hero progression clarity.**
- **UX05: Shared rewards, inventory and item tooltips.**
- **UX06: Quests and first-hour progression.**
- **UX07: Idle progression and returning-player experience.**
- **UX08: Sanctuary atmosphere and visual polish.**

UX01: Experience guarantee and recovery passed workflow #361; dedicated regression tests added in 92ba16e. Browser navigation and playground tool sign-off remain pending. UX02 follows with existing assets: attack impact, Ultimate anticipation, reaction feedback, viewport fit and victory presentation. Preserve gameplay values.

UX01 automated quality workflows #362 and #366 passed, including experience recovery regressions. Browser sign-off remains outstanding. UX02 presentation batch 1bb7b53 / 09a8d77 adds playback-driven hit flashes, recoil, reaction readability, target markers, cut-in entrance, manual panel sizing and victory reward spacing. CI and visual QA pending; no combat mechanics changed.

UX02 deterministic feedback checks passed #375. Final viewport and simultaneous feedback polish remain open. UX03 optional contextual introductions now persist Conservatory planting/harvesting and Grand Archive selectable production/collection, with dismissal and migration. They appear on visiting unlocked buildings after mandatory onboarding; no navigation gates. CI and browser checks pending.

December 24: #383 showed all five C starters lost 1-5 in 20/20 retained-starter trials each. Candidate 1-5 stat multiplier 0.4 instead of 2/3; other stages unchanged. Campaign Hollow/Radiant restricted to chapter 4/5 elites at stages 5/10. Team introduction after Keeper's Gift added. UX03 initialization mismatch fixed. CI and browser QA pending; turn order, mailbox and summon polish outstanding.

Stage 1-4 scaling restored to 2/3; 1-5 remains 0.4. #401 failed strict tutorial accessibility. Isolated A/B/C/D comparison added in 686e925 (200 focused cases); results pending. Five projected combat order portraits integrated; visual QA pending.

A/B/C/D tutorial comparison #409: 45/50, 50/50, 45/50, 45/50 respectively. Neri B wins 5/5 at 1-4 and 1-5; mean remaining HP at 1-4 is 126.2. No live adoption approved. 100-seed validation added in 2b8ad6f. Desktop viewport overlay layout in 8e16645 requires browser QA.

Neri configuration B approved and adopted after 100/100 experimental victories; minimum HP 30.8 at 1-4 and 581.4 at 1-5. Mailbox grid and single summon sizing implemented. Trading Post artwork absent from building assets. CI/browser verification pending.

Live Neri #419: 20/20 retained starter victories at 1-5. #424 and #428 fail only stale AoE fixture expectations: 110 × 100/150 rounds to 73 per target, 365 per five-target action. Historical Neri test inputs pinned; browser QA pending. Required artwork: src/assets/buildings/trading-post.webp.

First combat guide: fresh stage 1-1 pauses before playback until the player acknowledges formation, targeting, Aspect chart, Speed, action forecast, Ultimate gauge, shields, statuses and controls. Acknowledgement persists in tutorial state; previously cleared accounts skip it. Compact Ultimate banner and stronger control contrast; regression and browser verification tracked separately.

UX05 batch 1: shared portal tooltips with viewport positioning; hero-specific inventory shards project heroes.fragments; duplicate display uses existing economy C/B/A/S 10/25/50/100. No balance or save schema changes. Browser verification pending.

UX04 batch 2: visual compatible equipment selector reuses Forge item cards and equipment details, previews full loadout stats and set bonuses, confirms transfers and unequips through existing reducer. Batch 1 CI #432 passed; batch 2 browser verification pending.

### Artwork integration checkpoint — 2026-12-26
Uploaded Trading Post, expedition, progression, result, quest and summoning art connected to existing interfaces; dedicated boss challenge arenas use central rear B2. Generic expedition art assigned deterministically by primary resource for presentation only. Returning-player reward emblem reserved until that feature exists. No reward or stat changes. Visual alignment and ritual layering require browser QA.

### Visual testing phase — 2026-12-27
- VT01 — Visual testing infrastructure
- VT02 — Shared UI consistency
- VT03 — Hero management
- VT04 — Combat presentation
- VT05 — Summoning experience
- VT06 — Sanctuary and buildings
- VT07 — Economy and inventory
- VT08 — Activities and production
- VT09 — Player experience
- VT10 — Final visual consistency
Six user screenshots confirm navigation, Trading Post art, expedition art, enhancement icons, ritual layering and Verdant B2 boss placement. Named archived and latest suites, fixed demo clock, preview fixtures and fully hidden controller implemented. First density/contrast pass, ritual sizing and boss HUD adjustments implemented. Friendly HUD overlap, expedition reward definitions, developer-control gating and per-arena alignment remain open. No balance changes. Browser verification pending; equipment replacement fixture requires further validation.

### VT02/03 follow-up
Ten screenshot review: reward display now adapts expedition quantity to amount; skill gate text derives from upgradeLevels. Desktop shop grid, overview surface and ritual skip contrast adjusted. Persistent expedition board is not connected to the reducer yet; equipment fixture, isolation and combat HUD remain open. Browser verification pending.

### VT04 preview implementation
Registered sixteen steps and archived VT02/03. Extracted deterministic fixture factory and bounded real playback frame search; unavailable frames are explicitly reported. Fixed fresh locked-Harbour save normalization regression. Browser validation, full Harbour integration, targeting fixture and boss support layout remain open.

VT04 screenshot review (16/16 reached): normal formation, projectile, Ultimate and Soulbloom presentation verified. All five boss environments and boss anchors visible; support occupancy and overlapping HUDs remain unverified/unresolved. Harbour still uses legacy selectors; equipment selector did not open; progression disabled reasons missing; victory lacks rewards. Manual fixture now seeks a friendly decision; melee fixture seeks near end of approach. Both require visual recheck. Result fixtures need representative combat statistics.
