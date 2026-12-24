# First Hero Roster

> **Version 0.1 — Current working roster: 25 heroes**  
> This is the active content baseline for the prototype: one C, one B, two A and one S hero for each of the five Aspects. The roster is still a work in progress, and stats / skills remain subject to balance revisions, but these 25 definitions are the current roster to use across the Hero Hall, Summoning Hall, Archive and combat data. Character artwork is being generated and integrated gradually; until each portrait or full-body asset is ready, the UI should use clearly marked placeholders rather than treating the hero as missing.
> See [`game-design.md`](game-design.md) for the full combat rules, status effects, 15 mixed-status reactions, five same-Aspect reactions and Bleed + Bleed, progression systems and thematic direction. See [`prompting.txt`](prompting.txt) for the sprite inventory and image-generation prompts.

## Current roster status

- **25 / 25 current working hero definitions are represented in the React roster data.**
- The combat effect definitions use the same 25 hero IDs, so the roster, skill data and working prototype remain aligned.
- The roster is not declared final. New revisions to identity, stats, skills, workplace specialties and art are expected as the project develops.
- Artwork is a separate ongoing production task. A hero remains part of the working roster even while their portrait, bust or full-body illustration is still a placeholder.

## 1. Roster rules

- **Starting Rank:** C, B, A or S. Use *Rank* rather than *Rarity* in the design data, because every hero is intended to be promotable to S.
- **Title:** Every hero has a title from the beginning, and it is always visible at every Rank, including C.
- **Aspects:** Verdant, Tidal, Machine, Hollow and Radiant are affinities, not factions or cultures. Different cultures and character archetypes can share an Aspect.
- **Hero skills:** Every hero in this batch has exactly two skills: one Basic Attack and one Ultimate. No additional active skills and no passives are included in this first batch.
- **Automation:** Combat is fully idle-able. On a hero's turn, the game automatically uses their Ultimate if their gauge is full; otherwise, it uses their Basic Attack.
- **Turn order:** Continuous action queue. Speed determines how long a unit waits before acting again; there are no global rounds.
- **Targeting:** Skills define enemy and ally effect-target patterns separately. Autoplay resolves targets automatically. The player may never directly select an ally as a target: ally effects use `all-allies`, `lowest-health-ally`, optional `random-ally` or `self`. Manual target override, if enabled, is limited to eligible enemies.
- **Status duration:** Every status application in this first roster lasts **1 Turn** of the affected unit. The duration is reduced after that unit completes its next action.
- **Team size:** Five regular heroes. A possible companion sixth slot is a future concept, not part of this initial roster.
- **Workplace specialties:** Every hero has one ideal workplace at C/B rank and two at A/S rank. These are places where that hero's profession makes them especially effective.
- **Assignment bonus proposal:** A hero stationed at an ideal workplace receives **+50% assignment effectiveness** there. The exact output affected (production, research, expedition preparation, spiritual tending, etc.) is a working proposal and may be tuned.
- **Critical stats:** All heroes begin with 10% Critical Rate and 150% Critical Damage. Effect Accuracy and Effect Resistance default to 0% unless explicitly modified.

### Targeting patterns, hit counts and coefficient guidelines

Every skill declares its enemy target pattern separately from its scaling attribute and coefficient. A skill can also define a separate ally-target pattern for a secondary heal, shield or buff. Supported patterns are listed here even when the current 25-hero batch does not use them all.

| Pattern | Meaning | Current example |
|---|---|---|
| `single` | One eligible enemy chosen by autoplay priority. | Tessa — Seedshot |
| `lowest-health-enemy` | The eligible enemy with the lowest current Health. | Sable — Quiet Cut |
| `random-one` | One randomly selected eligible enemy. | Maelis — Current Lash |
| `random-two` | Two distinct randomly selected eligible enemies. | Maren — Deep Current; Ilyra — Margin of Erasure |
| `random-three` | Three distinct randomly selected eligible enemies. | Not used yet |
| `random-four` | Four distinct randomly selected eligible enemies. | Not used yet |
| `adjacent` | One primary enemy and every living enemy adjacent to it. | Dax — Furnace Slam |
| `bounce-one` | One primary enemy; no further bounce. | Not used yet |
| `bounce-two` | One primary enemy followed by up to one sequential bounce to a distinct enemy. | Not used yet |
| `bounce-three` | One primary enemy followed by up to two sequential bounces to distinct enemies. | Rook — Saltwind Execution |
| `two-hit-single` | Two sequential hits against one selected enemy. | Not used yet |
| `three-hit-single` | Three sequential hits against one selected enemy. | Pip — Springloaded Strike |
| `two-hit-all-enemies` | Two sequential hits against every living enemy. | Not used yet |
| `three-hit-all-enemies` | Three sequential hits against every living enemy. | Not used yet |
| `all-enemies` | One hit against every living enemy. | All five S-rank Ultimates |
| `all-allies` | A support effect applies to every living ally. | Lumi — Morning Bell |
| `lowest-health-ally` | A support effect applies to the living ally with the lowest current Health. The acting hero is eligible. | Corin — Breaker Throw; Dorian — Name Unspoken; Lumi — Candleglow; Serin — Gentle Dawn; Solenne — First Radiance |
| `random-ally` | A support effect applies to one randomly selected living ally, including the acting hero. | Not used yet |
| `self` | A support effect applies only to the acting hero. | Corin — Spear Cast; Moss — Rootbound Fist |

- Enemy and ally target patterns are separate. A damaging skill may target an enemy with `single` and also apply a secondary support effect using `lowest-health-ally`, `all-allies`, `random-ally` or `self`.
- **The player never directly selects an ally target.** There is no manual ally-target cursor and no manually selected `single-ally` pattern. Ally effects resolve automatically: `lowest-health-ally` chooses the living ally with the lowest current absolute Health; `all-allies` affects every living ally; `random-ally` selects one living ally at random; and `self` affects only the acting hero. Ally targeting has no Front Row / Back Row restriction.
- `random-two`, `random-three` and `random-four` select their full set of distinct targets at the start of the skill action. If fewer eligible enemies exist than requested, the skill affects all eligible enemies; it does not repeat a target to fill the count.
- Bounce counts describe the **maximum number of distinct enemies hit in total**, including the initial target. Therefore, `bounce-one` has no follow-up bounce, `bounce-two` can hit one additional enemy, and `bounce-three` can hit two additional enemies. Each next target is selected sequentially after the previous hit.
- `two-hit-single`, `three-hit-single`, `two-hit-all-enemies` and `three-hit-all-enemies` are explicit hit-pattern presets. Each hit is a separate damage instance. A multi-hit skill can also specify a custom per-hit coefficient sequence.
- Coefficients are **per hit, per target**. Single-target attacks should generally have higher per-target coefficients than skills that hit multiple targets. Total damage across the enemy team is calculated separately from damage per target.
- The current three-hit single-target example deals 3 × 55% to the same target. Status application normally occurs once per affected target per skill action, not once per hit.
- The intended normalized coefficient relationship is visible in the current roster: a C-starting single-target Basic Attack is 110%, slightly above the 100% per-target coefficient of an S-rank AoE Ultimate. An S-starting single-target Basic Attack is 165–175%, substantially above the 110% C-starting single-target Basic Attack. These comparisons assume equivalent scaling stats, as they are intended to be after all heroes reach S Rank.
- Every hero can eventually reach S Rank and equivalent stat potential. Starting Rank is not a permanent stat ceiling; long-term kit differences come from targeting, coefficient, hit count, effects and synergies.
- All five S-rank Ultimates intentionally retain the `all-enemies` targeting pattern.
## 2. First-pass stat framework

All listed values are **level 1 base stats**, before equipment, buffs or other bonuses. Attack is not a hero stat in the current damage model.

### Primary attribute budget

The three primary attributes are **Power**, **Magic** and **Focus**. Each hero has a designated Primary Attribute, normally the highest of their three values.

| Starting Rank | Power + Magic + Focus total | Single-target Basic Attack coefficient | Two-target Basic Attack coefficient |
|---|---:|---:|---:|
| C | 90 | 110% | — |
| B | 105 | 125–135% | — |
| A | 120 | 140–150% | 105% |
| S | 140 | 165–175% | 130% |

The attribute totals describe starting stat budgets, while the skill coefficients depend on the actual skill kit and target pattern. The table shows the current roster's Basic Attack ranges, not hard limits for future heroes. All coefficients are per hit, per target.

### Base secondary-stat reference

Individual heroes vary slightly around these rank baselines to support different roles, such as durable guardians, fast strikers and fragile support heroes.

| Starting Rank | Health | Defence | Typical Speed |
|---|---:|---:|---:|---:|
| C | 900 | 45 | 100 |
| B | 1,050 | 52 | 100 |
| A | 1,200 | 58 | 105 |
| S | 1,350 | 68 | 110 |

### Damage and status model

- Damage has no Physical or Elemental type; all damage uses the same calculation.
- Every skill declares its scaling stat. The base value is that stat multiplied by the skill coefficient.
- A skill may apply one of the five Aspect statuses or Bleed; status application is independent of damage calculation. Bleed is guaranteed whenever listed and has no application chance. Its tick deals ordinary damage equal to 10% of the affected unit's Max Health at the start of that unit's Turn. Bleed has no Aspect matchup, cannot critically hit, and bypasses shields but is still mitigated by Defence and other applicable non-Aspect modifiers. Bleed + Bleed creates 1-Turn Hemorrhage, dealing 10% of the affected unit's Max Health as fixed True Damage directly to Health; Hemorrhage cannot critically hit and ignores all mitigation and modifiers.
- The acting hero's Aspect determines the target matchup multiplier for damage.
- Defence mitigates ordinary damage using the selected formula `100 / (100 + Defence)`; ordinary Bleed uses Defence and other applicable non-Aspect modifiers but bypasses shields, while Hemorrhage bypasses Defence, shields and all other damage modifiers.
- Combined proposal: `Final Damage = (Scaling Stat × Coefficient / 100) × Aspect Multiplier × (100 / (100 + Target Defence)) × Critical Multiplier × Other Modifiers`.
- Effect Accuracy increases status application chance; Effect Resistance reduces it. Attacks do not miss.
- Every direct status application in this roster lasts **1 Turn**.

### Growth and skill-scaling assumptions

- **Normal levels:** The initial level cap is 100. Power, Magic, Focus, Health, Defence and Speed increase through fixed per-level growth; exact gains remain open.
- **10-level breakthroughs:** At levels 10, 20 and every subsequent 10-level milestone through 100, a separate resource-funded breakthrough multiplies current base stats by 1.10 and increases future per-level growth by another 10%, compounding multiplicatively. Exact stat scope, costs and final tuning are documented in the game design file.
- **Aspect level materials:** Each hero uses materials matching their Aspect. Five material tiers are planned, with the tier advancing every 20 levels.
- **Hero enhancement:** Each hero has one forced, linear path of eight upgrades. Odd-numbered upgrades provide numerical/stat improvements; even-numbered upgrades add a meaningful mechanical effect. Proposed level gates are 40, 60, 80 and 100, unlocking two upgrades at each gate.
- **Skill progression:** Basic Attack and Ultimate each have their own independent eight-node path using shared upgrade templates and level gates. Nodes 1/5 improve coefficients, 3/7 improve status chance or an effect-specific numerical fallback, and 2/4/6/8 adjust Ultimate gauge economy. Skill upgrades use manuals matching the skill's scaling attribute.
- **Hero enhancement:** Every hero uses the same eight-node template. Primary-attribute nodes resolve from the hero's Primary Attribute; all other nodes are shared across the roster. See `game-design.md` for the node table and effects.
- **Sprite prompts:** Use the multi-crop prompt workflow in [`prompting.txt`](prompting.txt) to generate one reusable image sheet per hero, from which the large full-body hero art, right-facing full-body side-profile combat sprite and face avatar can be cropped. The source sheet uses genuine PNG alpha transparency.
- **Promotion:** Every hero can eventually be promoted to S. Promotion is separate from levels and breakthroughs and uses Aether, rank materials and Hero Shards. Duplicate summons become Hero Shards but are not mandatory.
- **Scaling source:** Every skill explicitly names its scaling source and all coefficients use that stat directly. The hero's Primary Attribute is the default; a skill may deliberately choose another of Power, Magic or Focus. Health and Speed are possible special scaling sources for future skills, but are not used in this first batch.
- **Base calculation:** A skill dealing 200% Focus damage uses the hero's Focus × 2.00 as its starting value. There is no Attack conversion stat.
- **Coefficient caveat:** Percentages are explicit first-pass balance values. They should be tested against the attribute totals, upgrade effects and target Defence formula before final tuning.
- **Rank / kit direction:** Starting Rank describes a hero's initial progression state, not a permanent ceiling. Every hero can be promoted to S and should be capable of reaching equivalent final stat potential. Starting-rank skill kits may differ in complexity and coefficients, but no hero should remain permanently weaker solely because they started at C or B. Long-term differences are defined by skill patterns, effects, synergies and coefficients.

### Ultimate gauge — universal starting baseline

- Each hero has an individual gauge with a maximum of 100.
- A Basic Attack grants 25 gauge.
- Taking an enemy hit grants 10 gauge.
- When the gauge reaches the hero's current Ultimate activation threshold, the Ultimate automatically replaces the hero's next Basic Attack. The starting threshold is 100; Ultimate skill-upgrade nodes may lower an individual hero's threshold while the gauge maximum remains 100.
- The gauge is expected to reset after the Ultimate is used; confirm exact reset and overflow behaviour during the combat prototype.
- Future passives, Promotion effects or equipment may modify or improve gauge generation. The values above are the shared baseline for the first roster.

# 3. Hero roster

## Verdant

**Theme:** Growth, nature, vitality, roots, thorns and ancient living things.

### Tessa — Seedkeeper

- **Starting Rank:** C
- **Theme / role:** A young conservatory apprentice who learned to coax stubborn seeds into life. A gentle beginner with a little defensive utility.
- **Combat identity:** A gentle single-target control starter who introduces Rooted.
- **Primary Attribute:** Magic
- **Ideal workplace:** Conservatory — Seed Cultivator.
- **Base attributes:** Power 27 · Magic 38 · Focus 25 (**Total: 90**)
- **Base combat stats:** Health 920 · Defence 44 · Speed 98
- **Basic Attack — Seedshot [Targeting: single] [Scaling: Magic]:** Deals **110% Magic** damage to one enemy. Has a **40% chance** to apply Rooted for 1 Turn.
- **Ultimate — Briarburst [Targeting: single] [Scaling: Magic]:** Deals **175% Magic** damage to one enemy and applies Rooted for 1 Turn.
- **Noteworthy:** A deliberately simple entry-level Verdant hero; her value comes from reliable access to Rooted rather than complex combinations.

### Garrick — Thornrunner

- **Starting Rank:** B
- **Theme / role:** A woodland pathfinder who protects the overgrown trails around the sanctuary with a recurved bow.
- **Combat identity:** A straightforward single-target marksman with a guaranteed Bleed application.
- **Primary Attribute:** Power
- **Ideal workplace:** Harbour — Trail Forager.
- **Base attributes:** Power 48 · Magic 25 · Focus 32 (**Total: 105**)
- **Base combat stats:** Health 1,100 · Defence 56 · Speed 96
- **Basic Attack — Trail Arrow [Targeting: single] [Scaling: Power]:** Deals **130% Power** damage to one enemy and applies Bleed for 1 Turn.
- **Ultimate — Falling Branch [Targeting: single] [Scaling: Power]:** Fires a heavy shot for **220% Power** damage to one enemy.
- **Noteworthy:** Straightforward single-target damage without a conditional combo. A dependable early-game ranger.

### Elowen — The Briar Matron

- **Starting Rank:** A
- **Theme / role:** A thornweaver who cultivates defensive hedges and turns them into precise, living weapons.
- **Combat identity:** A single-target Rooted specialist whose Ultimate punishes controlled enemies.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Conservatory — Botanical Researcher; Grand Archive — Botanical Cataloguer.
- **Base attributes:** Power 28 · Magic 57 · Focus 35 (**Total: 120**)
- **Base combat stats:** Health 1,150 · Defence 54 · Speed 108
- **Basic Attack — Thornweave [Targeting: single] [Scaling: Magic]:** Deals **145% Magic** damage to one enemy and has a **60% chance** to apply Rooted for 1 Turn.
- **Ultimate — Briar Verdict [Targeting: single] [Scaling: Magic]:** Deals **235% Magic** damage to one enemy. Deals **25% more damage** if the target is already Rooted.
- **Noteworthy:** Her Basic Attack can set up her Ultimate, but the bonus depends on the target already being Rooted.

### Moss — Keeper of the Old Root

- **Starting Rank:** A
- **Theme / role:** A patient, ancient guardian formed from bark, moss and old roots. Protects allies by enduring attacks.
- **Combat identity:** A durable bruiser who gains personal protection against Rooted targets and shields the team with his Ultimate.
- **Primary Attribute:** Power
- **Ideal workplaces:** Conservatory — Grove Tender; Spirit Sanctuary — Ancient Companion Keeper.
- **Base attributes:** Power 56 · Magic 28 · Focus 36 (**Total: 120**)
- **Base combat stats:** Health 1,320 · Defence 68 · Speed 94
- **Basic Attack — Rootbound Fist [Targeting: single] [Ally Targeting: self] [Scaling: Power]:** Deals **140% Power** damage to one enemy. If that enemy is Rooted, Moss gains a self-shield equal to **25% Power**.
- **Ultimate — Old-Growth Bastion [Targeting: all-enemies] [Ally Targeting: all-allies] [Scaling: Power]:** Deals **100% Power** damage to all enemies and grants all allies a shield equal to **95% Power**.
- **Noteworthy:** A defensive A-rank hero whose Basic Attack has a situational connection to Verdant control.

### Vaela — Heart of the First Grove

- **Starting Rank:** S
- **Theme / role:** An ancient spirit embodying the first living grove; a battlefield controller who spreads Rooted across enemy groups.
- **Combat identity:** A high-rank area controller whose skills benefit from Aspect-status combinations.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Conservatory — Verdant Warden; Shrine — Life Ritualist.
- **Base attributes:** Power 35 · Magic 72 · Focus 33 (**Total: 140**)
- **Base combat stats:** Health 1,340 · Defence 67 · Speed 113
- **Basic Attack — Verdant Pulse [Targeting: single] [Scaling: Magic]:** Deals **165% Magic** damage to one enemy and applies Rooted for 1 Turn. If the target is Soaked when hit, this attack deals **20% more damage**.
- **Ultimate — Worldroot Awakening [Targeting: all-enemies] [Scaling: Magic]:** Deals **100% Magic** damage to all enemies. Rooted enemies take **35% more damage** from this attack.
- **Noteworthy:** Both skills interact directly with Rooted, making her Aspect identity and kit work together.

## Tidal

**Theme:** Water, flow, adaptation, tides, currents and the mysteries beneath the surface.

### Neri — Little Wave

- **Starting Rank:** C
- **Theme / role:** A cheerful dockside runner who knows every tide pool and carries messages between the harbour and the sanctuary.
- **Combat identity:** A simple early-game area-damage option with a chance to apply Soaked.
- **Primary Attribute:** Magic
- **Ideal workplace:** Harbour — Tidepool Gatherer.
- **Base attributes:** Power 24 · Magic 46 · Focus 20 (**Total: 90**)
- **Base combat stats:** Health 920 · Defence 44 · Speed 104
- **Basic Attack — Shell Flick [Targeting: single] [Scaling: Magic]:** Deals **125% Magic** damage to one enemy. Has a **50% chance** to apply Soaked for 1 Turn.
- **Ultimate — Pocket Tide [Targeting: all-enemies] [Scaling: Magic]:** Sends a sudden surge through the enemy line, dealing **110% Magic** damage to all enemies. Soaked enemies take 25% additional damage from this attack.
- **Noteworthy:** A simple, lightly supportive area-damage option at the lowest rank.

### Corin — Harbour Breaker

- **Starting Rank:** B
- **Theme / role:** A practical harbour escort who uses a long spear and weighted net to protect crews in cramped boats and rough water.
- **Combat identity:** A defensive spear-user who protects himself and the weakest ally with shields.
- **Primary Attribute:** Power
- **Ideal workplace:** Harbour — Fisher.
- **Base attributes:** Power 46 · Magic 30 · Focus 29 (**Total: 105**)
- **Base combat stats:** Health 1,020 · Defence 48 · Speed 105
- **Basic Attack — Spear Cast [Targeting: single] [Ally Targeting: self] [Scaling: Power]:** Deals **130% Power** damage to one enemy and grants Corin a self-shield equal to **10% of his Max Health**.
- **Ultimate — Breaker Throw [Targeting: single] [Ally Targeting: lowest-health-ally] [Scaling: Power]:** Deals **175% Power** damage to one enemy and grants the living ally with the lowest current Health a shield equal to **15% of that ally's Max Health**.
- **Noteworthy:** A direct damage dealer with no special setup requirement.

### Maelis — Voice of the Undertow

- **Starting Rank:** A
- **Theme / role:** A current-dancer who spreads Soaked through enemy formations and amplifies follow-up damage.
- **Combat identity:** An area-damage specialist who prepares enemies with Soaked.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Harbour — Current Cartographer; Grand Archive — Oceanic Archivist.
- **Base attributes:** Power 29 · Magic 59 · Focus 32 (**Total: 120**)
- **Base combat stats:** Health 1,140 · Defence 54 · Speed 110
- **Basic Attack — Current Lash [Targeting: random-one] [Scaling: Magic]:** Deals **145% Magic** damage to one randomly selected enemy and has a **60% chance** to apply Soaked for 1 Turn.
- **Ultimate — Undertow Waltz [Targeting: all-enemies] [Scaling: Magic]:** Deals **100% Magic** damage to all enemies. Soaked enemies take **20% more damage** from this attack.
- **Noteworthy:** A light setup-and-payoff area attacker.

### Rook — The Saltwind Duelist

- **Starting Rank:** A
- **Theme / role:** A fast coastal salvager and duelist who fights with a hooked blade, using sudden shifts in momentum to overwhelm a chain of opponents.
- **Combat identity:** A fast sequential-chain attacker whose opening strike is strongest and whose bounces spread damage across additional enemies.
- **Primary Attribute:** Focus
- **Ideal workplaces:** Harbour — Salvage Diver; Alchemical Laboratory — Reagent Finder.
- **Base attributes:** Power 31 · Magic 34 · Focus 55 (**Total: 120**)
- **Base combat stats:** Health 1,100 · Defence 52 · Speed 116
- **Basic Attack — Saltcut [Targeting: lowest-health-enemy] [Scaling: Focus]:** Deals **150% Focus** damage to the enemy with the lowest current Health and has a **50% chance** to apply Soaked for 1 Turn.
- **Ultimate — Saltwind Execution [Targeting: bounce-three] [Scaling: Focus]:** Strikes one selected enemy for **160% Focus** damage, then the attack bounces to up to two other living enemies, dealing **110% Focus** damage on the second hit and **75% Focus** damage on the third hit. Each bounce selects a different enemy; if no other enemy remains, the chain ends. Each hit deals **25% more damage** if its target is Soaked.
- **Noteworthy:** A fast sequential-chain attacker whose opening strike is strongest and whose bounces spread damage across additional enemies.

### Maren — Crown of the Deep

- **Starting Rank:** S
- **Theme / role:** A deep-sea oracle who carries the presence of a leviathan and commands crushing currents rather than ordinary waves.
- **Combat identity:** A multi-target Soaked applier whose broad Ultimate gains value against prepared enemies.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Harbour — Deep-Sea Navigator; Grand Archive — Oceanic Lorekeeper.
- **Base attributes:** Power 36 · Magic 70 · Focus 34 (**Total: 140**)
- **Base combat stats:** Health 1,300 · Defence 64 · Speed 116
- **Basic Attack — Deep Current [Targeting: random-two] [Scaling: Magic]:** Deals **130% Magic** damage to two randomly selected enemies and applies Soaked for 1 Turn. Enemies that are Rooted when hit take **15% more damage**.
- **Ultimate — Leviathan's Wake [Targeting: all-enemies] [Scaling: Magic]:** Deals **100% Magic** damage to all enemies. Soaked enemies take **30% more damage** from this attack.
- **Noteworthy:** Both attacks interact with Soaked; her multi-target Basic Attack helps prepare the entire enemy group for her Ultimate.

## Machine

**Theme:** Craft, machinery, precision, industry, invention and constructed guardians.

### Pip — Sparkspark

- **Starting Rank:** C
- **Theme / role:** An enthusiastic scrap tinkerer who builds small devices from discarded workshop parts. More inventive than careful.
- **Combat identity:** A low-rank precision attacker with reliable Bleed application and a strong single-target Ultimate.
- **Primary Attribute:** Focus
- **Ideal workplace:** Forge / Armory — Scrap Tinkerer.
- **Base attributes:** Power 27 · Magic 24 · Focus 39 (**Total: 90**)
- **Base combat stats:** Health 950 · Defence 48 · Speed 96
- **Basic Attack — Wrench Tap [Targeting: single] [Scaling: Focus]:** Deals **110% Focus** damage to one enemy and applies Bleed for 1 Turn.
- **Ultimate — Springloaded Strike [Targeting: three-hit-single] [Scaling: Focus]:** Releases an over-wound mechanism for **3 × 55% Focus** damage to one enemy in three hits.
- **Noteworthy:** A deliberately uncomplicated Machine starter who relies on straightforward attacks.

### Dax — Ironhand

- **Starting Rank:** B
- **Theme / role:** A broad-shouldered foundry worker who has turned heavy industrial tools into formidable weapons.
- **Combat identity:** A dependable frontline bruiser with straightforward single-target and area attacks.
- **Primary Attribute:** Power
- **Ideal workplace:** Forge / Armory — Foundry Smith.
- **Base attributes:** Power 50 · Magic 25 · Focus 30 (**Total: 105**)
- **Base combat stats:** Health 1,120 · Defence 56 · Speed 98
- **Basic Attack — Hammer Blow [Targeting: single] [Scaling: Power]:** Deals **135% Power** damage to one enemy.
- **Ultimate — Furnace Slam [Targeting: adjacent] [Scaling: Power]:** Slams the ground with a heated hammer, dealing **100% Power** damage to the primary target and **60% Power** damage to each enemy adjacent to it.
- **Noteworthy:** Simple, reliable area pressure without conditional effects.

### Vexa — The Copper Hound

- **Starting Rank:** A
- **Theme / role:** A sharp-eyed engineer whose targeting rig specializes in disrupting enemy Ultimate generation.
- **Combat identity:** A technical disruptor who applies Jammed and follows with guided area damage.
- **Primary Attribute:** Focus
- **Ideal workplaces:** Forge / Armory — Field Engineer; Harbour — Expedition Technician.
- **Base attributes:** Power 30 · Magic 36 · Focus 54 (**Total: 120**)
- **Base combat stats:** Health 1,120 · Defence 55 · Speed 106
- **Basic Attack — Lock-on Bolt [Targeting: lowest-health-enemy] [Scaling: Focus]:** Deals **150% Focus** damage to the enemy with the lowest current Health and has a **60% chance** to apply Jammed for 1 Turn.
- **Ultimate — Copper Hound Barrage [Targeting: all-enemies] [Scaling: Focus]:** Fires a spread of guided shots, dealing **105% Focus** damage to all enemies. Jammed enemies take **20% more damage**.
- **Noteworthy:** Her Basic Attack can set up a stronger multi-target Ultimate.

### Orla — The Brass Bastion

- **Starting Rank:** A
- **Theme / role:** A protective brass automaton built to guard the workshop and anyone working inside it. Slow, sturdy and dependable.
- **Combat identity:** A defensive team-shielder whose protection improves when enemies are Jammed.
- **Primary Attribute:** Power
- **Ideal workplaces:** Forge / Armory — Automaton Maintainer; Spirit Sanctuary — Guardian Keeper.
- **Base attributes:** Power 56 · Magic 29 · Focus 35 (**Total: 120**)
- **Base combat stats:** Health 1,310 · Defence 69 · Speed 96
- **Basic Attack — Brass Guard [Targeting: single] [Scaling: Power]:** Deals **140% Power** damage to one enemy.
- **Ultimate — Aegis Protocol [Targeting: all-allies] [Scaling: Power]:** Grants all allies a shield equal to **125% Power**. The shield amount is increased by **25%** while at least one enemy is Jammed.
- **Noteworthy:** A defensive Machine hero whose Ultimate gains a situational bonus from the team's ability to disrupt enemies.

### Axiom — The Everturning

- **Starting Rank:** S
- **Theme / role:** An ancient self-maintaining engine whose purpose has been forgotten, but whose mechanisms continue to adapt and execute flawless calculations.
- **Combat identity:** A high-rank disruptor who builds Jammed pressure and converts it into area damage.
- **Primary Attribute:** Focus
- **Ideal workplaces:** Forge / Armory — Arcane Mechanist; Grand Archive — Machine Historian.
- **Base attributes:** Power 36 · Magic 40 · Focus 64 (**Total: 140**)
- **Base combat stats:** Health 1,380 · Defence 72 · Speed 108
- **Basic Attack — Clockwork Verdict [Targeting: single] [Scaling: Focus]:** Deals **170% Focus** damage to one enemy and applies Jammed for 1 Turn. If the target is Unravelled when hit, this attack deals **20% more damage**.
- **Ultimate — Overclocked Judgment [Targeting: all-enemies] [Scaling: Focus]:** Deals **100% Focus** damage to all enemies. Jammed enemies take **30% more damage** from this attack.
- **Noteworthy:** A complete Jammed-based kit: the Basic Attack establishes disruption and the Ultimate exploits it across the enemy team.

## Hollow

**Theme:** The void, absence, silence, forgotten things, hidden names and the edges of reality.

### Nox — Gloamling

- **Starting Rank:** C
- **Theme / role:** A quiet lantern keeper who tends the paths that disappear into the mist beyond the sanctuary.
- **Combat identity:** A fragile single-target debuffer who introduces Unravelled.
- **Primary Attribute:** Magic
- **Ideal workplace:** Shrine — Lantern Keeper.
- **Base attributes:** Power 24 · Magic 42 · Focus 24 (**Total: 90**)
- **Base combat stats:** Health 850 · Defence 40 · Speed 107
- **Basic Attack — Gloam Spark [Targeting: single] [Scaling: Magic]:** Deals **110% Magic** damage to one enemy and has a **40% chance** to apply Unravelled for 1 Turn.
- **Ultimate — Lantern's End [Targeting: single] [Scaling: Magic]:** Releases a pulse of hollow light, dealing **175% Magic** damage to one enemy.
- **Noteworthy:** A fragile, quick starter with a small chance to weaken a target's resistance to effects.

### Sable — The Quiet Step

- **Starting Rank:** B
- **Theme / role:** A masked courier who moves through forgotten passages and can cross a crowded room without drawing attention.
- **Combat identity:** A focused executioner who consistently prioritizes the enemy with the lowest Health.
- **Primary Attribute:** Focus
- **Ideal workplace:** Harbour — Courier and Wayfinder.
- **Base attributes:** Power 29 · Magic 28 · Focus 48 (**Total: 105**)
- **Base combat stats:** Health 980 · Defence 46 · Speed 112
- **Basic Attack — Quiet Cut [Targeting: lowest-health-enemy] [Scaling: Focus]:** Deals **135% Focus** damage to the enemy with the lowest current Health and applies Bleed for 1 Turn.
- **Ultimate — Veil Crossing [Targeting: lowest-health-enemy] [Scaling: Focus]:** Strikes the enemy with the lowest current Health for **230% Focus** damage.
- **Noteworthy:** A straightforward finisher who prioritizes weakened enemies without adding a complicated conditional effect to the B-rank kit.

### Ilyra — The Unwritten

- **Starting Rank:** A
- **Theme / role:** An archivist who weakens enemy resistance to status effects, setting up the team's more specialized applications.
- **Combat identity:** An area debuffer who spreads Unravelled and punishes affected enemies.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Grand Archive — Occult Archivist; Alchemical Laboratory — Transmutation Specialist.
- **Base attributes:** Power 27 · Magic 58 · Focus 35 (**Total: 120**)
- **Base combat stats:** Health 1,120 · Defence 52 · Speed 109
- **Basic Attack — Margin of Erasure [Targeting: random-two] [Scaling: Magic]:** Deals **105% Magic** damage to two randomly selected enemies, with one hit each, and has a **60% chance** to apply Unravelled for 1 Turn.
- **Ultimate — Unwritten Sentence [Targeting: all-enemies] [Scaling: Magic]:** Deals **100% Magic** damage to all enemies. Unravelled enemies take **20% more damage**.
- **Noteworthy:** A status-oriented area attacker with a clear but situational damage payoff.

### Dorian — Keeper of the Empty Name

- **Starting Rank:** A
- **Theme / role:** A wandering medium who carries a collection of abandoned names and speaks with things that no longer have a place in the world.
- **Combat identity:** A damage-and-healing hybrid whose Ultimate converts offensive output into team recovery.
- **Primary Attribute:** Focus
- **Ideal workplaces:** Shrine — Spirit Medium; Grand Archive — Name Archivist.
- **Base attributes:** Power 32 · Magic 36 · Focus 52 (**Total: 120**)
- **Base combat stats:** Health 1,180 · Defence 57 · Speed 102
- **Basic Attack — Name Unspoken [Targeting: single] [Ally Targeting: lowest-health-ally] [Scaling: Focus]:** Deals **140% Focus** damage to one enemy and restores Health to the living ally with the lowest current Health equal to **25% Focus**.
- **Ultimate — Empty Communion [Targeting: single] [Ally Targeting: all-allies] [Scaling: Focus]:** Deals **220% Focus** damage to one enemy and restores Health to all allies equal to **20% of the damage dealt**. If the target is Unravelled, the healing increases to **30% of damage dealt**.
- **Noteworthy:** A hybrid damage-and-sustain hero whose support improves against weakened enemies.

### Veyra — The Last Silence

- **Starting Rank:** S
- **Theme / role:** A mysterious sovereign of the Hollow, associated with the silence that remains after the world forgets something ever existed.
- **Combat identity:** A fast, high-output Hollow caster who exploits Unravelled and Soulmarked combinations.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Shrine — Keeper of Forgotten Names; Spirit Sanctuary — Soul Tender.
- **Base attributes:** Power 32 · Magic 73 · Focus 35 (**Total: 140**)
- **Base combat stats:** Health 1,260 · Defence 60 · Speed 120
- **Basic Attack — Silence Thread [Targeting: single] [Scaling: Magic]:** Deals **175% Magic** damage to one enemy and applies Unravelled for 1 Turn. If the target is Soulmarked when hit, this attack deals **20% more damage**.
- **Ultimate — Last Silence [Targeting: all-enemies] [Scaling: Magic]:** Deals **100% Magic** damage to all enemies. Unravelled enemies take **35% more damage**, and their Unravelled duration is extended by **1 Turn**.
- **Noteworthy:** A fast, fragile S-rank damage dealer whose entire kit revolves around maintaining and exploiting Unravelled.

## Radiant

**Theme:** Light, spirit, restoration, warmth, revelation and protective purpose.

### Lumi — Little Dawn

- **Starting Rank:** C
- **Theme / role:** A young shrine attendant who tends lanterns and helps visitors find their way through the sanctuary at night.
- **Combat identity:** A simple dedicated healer with a small single-target heal and a team-wide healing Ultimate.
- **Primary Attribute:** Magic
- **Ideal workplace:** Shrine — Shrine Attendant.
- **Base attributes:** Power 26 · Magic 40 · Focus 24 (**Total: 90**)
- **Base combat stats:** Health 910 · Defence 46 · Speed 99
- **Basic Attack — Candleglow [Targeting: single] [Ally Targeting: lowest-health-ally] [Scaling: Magic]:** Deals **110% Magic** damage to one enemy and restores Health to the living ally with the lowest current Health equal to **25% Magic**.
- **Ultimate — Morning Bell [Targeting: all-allies] [Scaling: Magic]:** Calls a gentle wave of light that restores Health to all allies equal to **95% Magic**.
- **Noteworthy:** A low-rank support hero with modest but reliable team sustain.

### Aric — Dawnbound

- **Starting Rank:** B
- **Theme / role:** A watchful gate guardian whose sun-marked shield projects a protective ward over the whole formation.
- **Combat identity:** A protective guardian who reduces incoming damage for the entire team.
- **Primary Attribute:** Power
- **Ideal workplace:** Spirit Sanctuary — Gate Guardian.
- **Base attributes:** Power 47 · Magic 28 · Focus 30 (**Total: 105**)
- **Base combat stats:** Health 1,150 · Defence 58 · Speed 94
- **Basic Attack — Sunward Slash [Targeting: single] [Scaling: Power]:** Deals **125% Power** damage to one enemy and applies Bleed for 1 Turn.
- **Ultimate — Dawnwall [Targeting: all-allies] [Scaling: Power]:** Grants all allies **15% damage reduction for 1 Turn**.
- **Noteworthy:** A straightforward defensive B-rank hero with no conditional setup.

### Eira — The Golden Verse

- **Starting Rank:** A
- **Theme / role:** A scribe of radiant scripture who records old prayers and turns their meaning into focused beams of light.
- **Combat identity:** A Soulmarked setup specialist whose area Ultimate converts marked targets into team sustain.
- **Primary Attribute:** Focus
- **Ideal workplaces:** Grand Archive — Sacred Scribe; Shrine — Ritual Scholar.
- **Base attributes:** Power 30 · Magic 42 · Focus 48 (**Total: 120**)
- **Base combat stats:** Health 1,140 · Defence 53 · Speed 112
- **Basic Attack — Golden Script [Targeting: single] [Scaling: Focus]:** Deals **145% Focus** damage to one enemy and has a **60% chance** to apply Soulmarked for 1 Turn.
- **Ultimate — Solar Verse [Targeting: all-enemies] [Ally Targeting: all-allies] [Scaling: Focus]:** Deals **100% Focus** damage to all enemies. Soulmarked enemies take **20% more damage**, and all allies recover Health equal to **5% Focus** for every Soulmarked enemy hit by this skill.
- **Noteworthy:** A focused support-damage hybrid with a situational payoff against Soulmarked enemies.

### Serin — Hands of Morning

- **Starting Rank:** A
- **Theme / role:** A travelling healer who visits remote settlements and brings practical medicine alongside radiant restorative magic.
- **Combat identity:** A dedicated high-rank healer whose team recovery improves against Soulmarked enemies.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Conservatory — Medicinal Herb Cultivator; Alchemical Laboratory — Herbal Apothecary.
- **Base attributes:** Power 28 · Magic 62 · Focus 30 (**Total: 120**)
- **Base combat stats:** Health 1,240 · Defence 62 · Speed 104
- **Basic Attack — Gentle Dawn [Targeting: single] [Ally Targeting: lowest-health-ally] [Scaling: Magic]:** Deals **140% Magic** damage to one enemy and heals the living ally with the lowest current Health for **25% Magic**.
- **Ultimate — Hands of Morning [Targeting: all-allies] [Scaling: Magic]:** Restores Health to all allies equal to **150% Magic**. Healing is increased by **25%** while at least one enemy is Soulmarked.
- **Noteworthy:** A dedicated healer whose output benefits from Radiant status application elsewhere in the team.

### Solenne — The First Light

- **Starting Rank:** S
- **Theme / role:** A herald of the first sunrise who marks priority targets and converts their vulnerability into team-wide sustain.
- **Combat identity:** A high-rank damage-support hybrid who marks priority targets and sustains allies through damage.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Shrine — Dawn Healer; Spirit Sanctuary — Spirit Guide.
- **Base attributes:** Power 34 · Magic 72 · Focus 34 (**Total: 140**)
- **Base combat stats:** Health 1,400 · Defence 76 · Speed 110
- **Basic Attack — First Radiance [Targeting: single] [Ally Targeting: lowest-health-ally] [Scaling: Magic]:** Deals **165% Magic** damage to one enemy and applies Soulmarked for 1 Turn. If the target is Unravelled when hit, the living ally with the lowest current Health is healed for **25% Magic**.
- **Ultimate — Daybreak Ascendant [Targeting: all-enemies] [Ally Targeting: all-allies] [Scaling: Magic]:** Deals **100% Magic** damage to all enemies. Soulmarked enemies take **30% more damage**, and all allies recover Health equal to **10% of damage dealt to Soulmarked enemies**.
- **Noteworthy:** A durable S-rank support-damage hybrid whose Basic Attack and Ultimate both exploit Soulmarked.

---

# 4. Implementation notes and open decisions

- **Keep hero definitions data-driven.** Store names, titles, rank, Aspect, attributes, base stats, each skill's explicit scaling source, targeting pattern and effect definitions as data.
- **Keep combat resolution separate from React.** A pure JavaScript combat engine should process the continuous action queue, gauge changes, targeting, damage, healing, shields, status durations and reactions. React should display the battle state and optional enemy-target override, not own the battle rules. Ally support targeting is automatic.
- **Use shared effect types.** Single-target damage, multi-target damage, healing, shielding, status application and reactions should be reusable effect definitions. Remove the obsolete Physical/Elemental damage-type property.
- **Use the selected Defence curve.** Each skill directly multiplies its declared scaling stat by its coefficient. Apply Aspect matchups per target; reaction damage skips that multiplier but still uses Defence and other normal modifiers.
- **Tune the gauge with simulations.** Test the shared baseline of 100 maximum, +25 after a Basic Attack and +10 when hit against different Speed values, team roles and enemy damage. Later passives, Promotion effects and equipment may modify it.
- **Implement per-unit Turn durations.** Buffs, debuffs and control effects count down after the affected unit completes a Basic Attack or Ultimate. Bleed and Hemorrhage tick at the start of the affected unit's Turn, before its action. There are no global rounds.
- **Implement all 21 reactions.** Both triggering applications are consumed. Five same-Aspect reactions apply a self-buff or immediate benefit to the unit that applied the second status; Bleed + Bleed creates a 1-Turn Hemorrhage status on the affected target.
- **Build simple role-based enemy target priorities.** Keep skill target patterns separate from AI choice. A manual target override may be added for enemy-targeting skills during active play; ally effects must always resolve automatically as `all-allies`, `lowest-health-ally`, optional `random-ally` or `self`.
- **Model campaign content as data.** Chapters, Stages, Waves, enemy layouts and boss modifiers should be authored in structured data, not generated randomly.
- **Revisit passive skills later.** This first batch intentionally leaves every passive slot empty. Add passives only when a hero needs identity that cannot be expressed through their Basic Attack and Ultimate.
- **Keep the rank budgets visible during balance passes.** C = 90, B = 105, A = 120 and S = 140 primary-attribute points at level 1. These are a current baseline, not immutable final values.



## Design inspiration

This design uses familiar high-level idle-RPG conventions—automated turns and a charge gauge that enables an Ultimate—without copying specific heroes, names or kits. AFK Arena is one example of an idle RPG with automated battles and gauge-triggered Ultimates. The character concepts and skill combinations in this roster are original working proposals.