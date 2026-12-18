# First Hero Roster

> **Version 0.1 — Working roster, 25 heroes**  
> This is the first implementation batch: one C, one B, two A and one S hero for each Aspect. Numbers and skills are first-pass balance values, not final tuning.
> See [`game-design.md`](game-design.md) for the full combat rules, status effects, 15 core mixed-status reactions, five proposed same-Aspect reactions, sanctuary systems and thematic direction.

## 1. Roster rules

- **Starting Rank:** C, B, A or S. Use *Rank* rather than *Rarity* in the design data, because heroes are intended to be promotable later. Promotion rules are deliberately not designed here.
- **Title:** Every hero has a title from the beginning. It is hidden while the hero is C or B, and displayed once the hero reaches A or S.
- **Aspects:** Verdant, Tidal, Machine, Hollow and Radiant are affinities, not factions or cultures. Different cultures and character archetypes can share an Aspect.
- **Hero skills:** Every hero in this batch has exactly two skills: one Basic Attack and one Ultimate. No additional active skills and no passives are included in this first batch.
- **Automation:** Combat is fully idle-able. On a hero's turn, the game automatically uses their Ultimate if their gauge is full; otherwise, it uses their Basic Attack.
- **Turn order:** Continuous action queue. Speed determines how long a unit waits before acting again; there are no global rounds.
- **Targeting:** Skills define target patterns; autoplay chooses eligible targets using simple role-based priorities. Some skills deliberately target random units or groups. Manual target override during active play is a possible convenience, not a requirement.
- **Status duration:** Every status application in this first roster lasts **1 Turn** of the affected unit. The duration is reduced after that unit completes its next action.
- **Workplace specialty:** Every C/B hero has one ideal workplace; every A/S hero has two. The suggested stationing bonus is +50% assignment effectiveness at each ideal workplace.
- **Team size:** Five regular heroes. A possible companion sixth slot is a future concept, not part of this initial roster.
- **Workplace specialties:** Every hero has one ideal workplace at C/B rank and two at A/S rank. These are places where that hero's profession makes them especially effective.
- **Assignment bonus proposal:** A hero stationed at an ideal workplace receives **+50% assignment effectiveness** there. The exact output affected (production, research, expedition preparation, spiritual tending, etc.) is a working proposal and may be tuned.
- **Critical stats:** All heroes begin with 10% Critical Rate and 150% Critical Damage. Other secondary stats can use shared defaults until needed.

## 2. First-pass stat framework

All listed values are **level 1 base stats**, before equipment, buffs or other bonuses.

### Primary attribute budget

The three primary attributes are **Power**, **Magic** and **Focus**. Each hero has a designated Primary Attribute, normally the highest of their three values.

| Starting Rank | Power + Magic + Focus total | Basic Attack coefficient range |
|---|---:|---:|
| C | 90 | 80% Primary Attribute |
| B | 105 | 90–110% Primary Attribute |
| A | 120 | 100–120% Primary Attribute |
| S | 140 | 100–150% Primary Attribute |

The individual values are distributed to give heroes different profiles while preserving the total budget for their starting rank.

### Base secondary-stat reference

Individual heroes vary slightly around these rank baselines to support different roles, such as durable guardians, fast strikers and fragile support heroes.

| Starting Rank | Health | Attack | Defence | Typical Speed |
|---|---:|---:|---:|---:|
| C | 900 | 90 | 45 | 100 |
| B | 1,050 | 105 | 52 | 100 |
| A | 1,200 | 120 | 58 | 105 |
| S | 1,350 | 140 | 68 | 110 |

### Growth and skill-scaling assumptions

- **Normal levels:** Stats are intended to increase by fixed, linear amounts per level.
- **10-level milestones:** Every 10 levels unlocks a separate upgrade requiring resources. A multiplicative stat improvement remains the intended direction, but its exact effect and cost are open. This does not change the hero's Rank or reveal their title by itself.
- **Upgrade resources:** Potential sources include Expeditions, combat rewards and sanctuary production such as the Conservatory / Greenhouse.
- **Promotion:** C/B heroes may eventually be promoted toward S. Promotion is separate from level growth and the 10-level upgrade; its process, costs and stat changes are out of scope for this first roster.
- **Scaling source:** Every skill explicitly names its scaling source in its skill label and uses that attribute in every percentage coefficient. The hero's Primary Attribute is the default; a skill may deliberately choose another of Power, Magic or Focus. Health and Speed are possible special scaling sources for later consideration, but are not used in this first batch.
- **Coefficient caveat:** The percentages now reference Power, Magic or Focus rather than Attack. The coefficients are fully written out for readability but remain first-pass balance values until the final attribute-to-effect formula is tested.
- **Attack stat:** Attack remains in the base-stat reference for now, but the first roster's skill coefficients do not use it. Its purpose in the final combat formula remains open.
- **Rank / kit direction:** C-rank heroes have simple, lower-coefficient kits; B-rank heroes have little conditional synergy; A-rank heroes introduce situational synergies; S-rank heroes have synergies throughout their kits. The current rank coefficient bands are guidelines, not hard limits for every skill.

### Ultimate gauge — universal starting baseline

- Each hero has an individual gauge with a maximum of 100.
- A Basic Attack grants 25 gauge.
- Taking an enemy hit grants 10 gauge.
- When the gauge reaches 100, the Ultimate automatically replaces the hero's next Basic Attack.
- The gauge is expected to reset after the Ultimate is used; confirm exact reset and overflow behaviour during the combat prototype.
- Future passives, Promotion effects or equipment may modify or improve gauge generation. The values above are the shared baseline for the first roster.

# 3. Hero roster

## Verdant

**Theme:** Growth, nature, vitality, roots, thorns and ancient living things.

### Tessa — Seedkeeper

- **Starting Rank:** C (title hidden until A)
- **Theme / role:** A young conservatory apprentice who learned to coax stubborn seeds into life. A gentle beginner with a little defensive utility.
- **Primary Attribute:** Magic
- **Ideal workplace:** Conservatory — Seed Cultivator.
- **Base attributes:** Power 27 · Magic 38 · Focus 25 (**Total: 90**)
- **Base combat stats:** Health 920 · Attack 86 · Defence 44 · Speed 98
- **Basic Attack — Seedshot [Elemental · Verdant · Scaling: Magic]:** Deals **80% Magic** damage to one enemy. Has a **20% chance** to apply Rooted for 1 Turn.
- **Ultimate — Briarburst [Elemental · Verdant · Scaling: Magic]:** Deals **165% Magic** damage to one enemy and applies Rooted for 1 Turn.
- **Noteworthy:** A deliberately simple entry-level Verdant hero; her value comes from reliable access to Rooted rather than complex combinations.

### Garrick — Thornrunner

- **Starting Rank:** B (title hidden until A)
- **Theme / role:** A woodland pathfinder who protects the overgrown trails around the sanctuary with a recurved bow.
- **Primary Attribute:** Power
- **Ideal workplace:** Harbour / Lighthouse — Trail Forager.
- **Base attributes:** Power 48 · Magic 25 · Focus 32 (**Total: 105**)
- **Base combat stats:** Health 1,100 · Attack 108 · Defence 56 · Speed 96
- **Basic Attack — Trail Arrow [Physical · Scaling: Power]:** Deals **100% Power** damage to one enemy and has a **20% chance** to apply Bleed for 1 Turn.
- **Ultimate — Falling Branch [Physical · Scaling: Power]:** Fires a heavy shot for **210% Power** damage to one enemy.
- **Noteworthy:** Straightforward single-target damage without a conditional combo. A dependable early-game ranger.

### Elowen — The Briar Matron

- **Starting Rank:** A
- **Theme / role:** A thornweaver who cultivates defensive hedges and turns them into precise, living weapons.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Conservatory — Botanical Researcher; Grand Archive — Botanical Scholar.
- **Base attributes:** Power 28 · Magic 57 · Focus 35 (**Total: 120**)
- **Base combat stats:** Health 1,150 · Attack 122 · Defence 54 · Speed 108
- **Basic Attack — Thornweave [Elemental · Verdant · Scaling: Magic]:** Deals **110% Magic** damage to one enemy and has a **30% chance** to apply Rooted for 1 Turn.
- **Ultimate — Briar Verdict [Elemental · Verdant · Scaling: Magic]:** Deals **235% Magic** damage to one enemy. Deals **25% more damage** if the target is already Rooted.
- **Noteworthy:** Her Basic Attack can set up her Ultimate, but the bonus depends on the target already being Rooted.

### Moss — Keeper of the Old Root

- **Starting Rank:** A
- **Theme / role:** A patient, ancient guardian formed from bark, moss and old roots. Protects allies by enduring attacks.
- **Primary Attribute:** Power
- **Ideal workplaces:** Conservatory — Grove Tender; Spirit Sanctuary — Ancient Companion Keeper.
- **Base attributes:** Power 56 · Magic 28 · Focus 36 (**Total: 120**)
- **Base combat stats:** Health 1,320 · Attack 116 · Defence 68 · Speed 94
- **Basic Attack — Rootbound Fist [Physical · Scaling: Power]:** Deals **105% Power** damage to one enemy. If that enemy is Rooted, Moss gains a shield equal to **25% Power**.
- **Ultimate — Old-Growth Bastion [Elemental · Verdant · Scaling: Power]:** Deals **160% Power** damage to all enemies and grants all allies a shield equal to **95% Power**.
- **Noteworthy:** A defensive A-rank hero whose Basic Attack has a situational connection to Verdant control.

### Vaela — Heart of the First Grove

- **Starting Rank:** S
- **Theme / role:** An ancient spirit embodying the first living grove; calm and immense, with power that feels more natural than magical.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Conservatory — Verdant Warden; Spirit Inn / Shrine — Life Ritualist.
- **Base attributes:** Power 35 · Magic 72 · Focus 33 (**Total: 140**)
- **Base combat stats:** Health 1,340 · Attack 145 · Defence 67 · Speed 113
- **Basic Attack — Verdant Pulse [Elemental · Verdant · Scaling: Magic]:** Deals **135% Magic** damage to one enemy and applies Rooted for 1 Turn. If the target is already Rooted, the attack deals **20% more damage**.
- **Ultimate — Worldroot Awakening [Elemental · Verdant · Scaling: Magic]:** Deals **205% Magic** damage to all enemies. Rooted enemies take **35% more damage** from this attack.
- **Noteworthy:** Both skills interact directly with Rooted, making her Aspect identity and kit work together.

## Tidal

**Theme:** Water, flow, adaptation, tides, currents and the mysteries beneath the surface.

### Neri — Little Wave

- **Starting Rank:** C (title hidden until A)
- **Theme / role:** A cheerful dockside runner who knows every tide pool and carries messages between the harbour and the sanctuary.
- **Primary Attribute:** Magic
- **Ideal workplace:** Harbour / Lighthouse — Tidepool Gatherer.
- **Base attributes:** Power 28 · Magic 40 · Focus 22 (**Total: 90**)
- **Base combat stats:** Health 880 · Attack 88 · Defence 42 · Speed 104
- **Basic Attack — Shell Flick [Elemental · Tidal · Scaling: Magic]:** Deals **80% Magic** damage to one enemy. Has a **20% chance** to apply Soaked for 1 Turn.
- **Ultimate — Pocket Tide [Elemental · Tidal · Scaling: Magic]:** Sends a sudden surge through the enemy line, dealing **120% Magic** damage to all enemies.
- **Noteworthy:** A simple, lightly supportive area-damage option at the lowest rank.

### Corin — Harbour Breaker

- **Starting Rank:** B (title hidden until A)
- **Theme / role:** A practical harbour fisher who uses a long spear and knows how to fight in cramped boats and slippery terrain.
- **Primary Attribute:** Power
- **Ideal workplace:** Harbour / Lighthouse — Fisher.
- **Base attributes:** Power 46 · Magic 30 · Focus 29 (**Total: 105**)
- **Base combat stats:** Health 1,020 · Attack 108 · Defence 48 · Speed 105
- **Basic Attack — Spear Cast [Physical · Scaling: Power]:** Deals **100% Power** damage to one enemy and has a **20% chance** to apply Bleed for 1 Turn.
- **Ultimate — Breaker Throw [Physical · Scaling: Power]:** Hurls the spear through the enemy formation, dealing **200% Power** damage to one enemy.
- **Noteworthy:** A direct damage dealer with no special setup requirement.

### Maelis — Voice of the Undertow

- **Starting Rank:** A
- **Theme / role:** A current-dancer who reads the movement of water like music and turns flowing gestures into magic.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Harbour / Lighthouse — Current Cartographer; Grand Archive — Tidal Researcher.
- **Base attributes:** Power 29 · Magic 59 · Focus 32 (**Total: 120**)
- **Base combat stats:** Health 1,140 · Attack 120 · Defence 54 · Speed 110
- **Basic Attack — Current Lash [Elemental · Tidal · Scaling: Magic]:** Deals **110% Magic** damage to one enemy and has a **30% chance** to apply Soaked for 1 Turn.
- **Ultimate — Undertow Waltz [Elemental · Tidal · Scaling: Magic]:** Deals **165% Magic** damage to all enemies. Soaked enemies take **20% more damage** from this attack.
- **Noteworthy:** A light setup-and-payoff area attacker.

### Rook — The Saltwind Duelist

- **Starting Rank:** A
- **Theme / role:** A fast coastal salvager and duelist who fights with a hooked blade, using sudden shifts in momentum to overwhelm one target.
- **Primary Attribute:** Focus
- **Ideal workplaces:** Harbour / Lighthouse — Salvage Diver; Alchemical Laboratory — Reagent Finder.
- **Base attributes:** Power 31 · Magic 34 · Focus 55 (**Total: 120**)
- **Base combat stats:** Health 1,100 · Attack 126 · Defence 52 · Speed 116
- **Basic Attack — Saltcut [Elemental · Tidal · Scaling: Focus]:** Deals **115% Focus** damage to one enemy and has a **25% chance** to apply Soaked for 1 Turn.
- **Ultimate — Saltwind Execution [Elemental · Tidal · Scaling: Focus]:** Deals **245% Focus** damage to one enemy. Deals **25% more damage** if the target is Soaked.
- **Noteworthy:** A fast single-target specialist with a simple status-based damage bonus.

### Maren — Crown of the Deep

- **Starting Rank:** S
- **Theme / role:** A deep-sea oracle who carries the presence of a leviathan and commands crushing currents rather than ordinary waves.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Harbour / Lighthouse — Deep-Sea Navigator; Grand Archive — Oceanic Lorekeeper.
- **Base attributes:** Power 36 · Magic 70 · Focus 34 (**Total: 140**)
- **Base combat stats:** Health 1,300 · Attack 145 · Defence 64 · Speed 116
- **Basic Attack — Deep Current [Elemental · Tidal · Scaling: Magic]:** Deals **130% Magic** damage to two enemies and applies Soaked for 1 Turn. Enemies already Soaked take **15% more damage**.
- **Ultimate — Leviathan's Wake [Elemental · Tidal · Scaling: Magic]:** Deals **215% Magic** damage to all enemies. Soaked enemies take **30% more damage** from this attack.
- **Noteworthy:** Both attacks interact with Soaked; her multi-target Basic Attack helps prepare the entire enemy group for her Ultimate.

## Machine

**Theme:** Craft, machinery, precision, industry, invention and constructed guardians.

### Pip — Sparkspark

- **Starting Rank:** C (title hidden until A)
- **Theme / role:** An enthusiastic scrap tinkerer who builds small devices from discarded workshop parts. More inventive than careful.
- **Primary Attribute:** Focus
- **Ideal workplace:** Forge / Armory — Scrap Tinkerer.
- **Base attributes:** Power 27 · Magic 24 · Focus 39 (**Total: 90**)
- **Base combat stats:** Health 950 · Attack 92 · Defence 48 · Speed 96
- **Basic Attack — Wrench Tap [Physical · Scaling: Focus]:** Deals **80% Focus** damage to one enemy and has a **15% chance** to apply Bleed for 1 Turn.
- **Ultimate — Springloaded Strike [Physical · Scaling: Focus]:** Releases an over-wound mechanism for **170% Focus** damage to one enemy.
- **Noteworthy:** A deliberately uncomplicated Machine starter who relies on straightforward attacks.

### Dax — Ironhand

- **Starting Rank:** B (title hidden until A)
- **Theme / role:** A broad-shouldered foundry worker who has turned heavy industrial tools into formidable weapons.
- **Primary Attribute:** Power
- **Ideal workplace:** Forge / Armory — Foundry Smith.
- **Base attributes:** Power 50 · Magic 25 · Focus 30 (**Total: 105**)
- **Base combat stats:** Health 1,120 · Attack 110 · Defence 56 · Speed 98
- **Basic Attack — Hammer Blow [Physical · Scaling: Power]:** Deals **105% Power** damage to one enemy.
- **Ultimate — Furnace Slam [Physical · Scaling: Power]:** Slams the ground with a heated hammer, dealing **140% Power** damage to all enemies.
- **Noteworthy:** Simple, reliable area pressure without conditional effects.

### Vexa — The Copper Hound

- **Starting Rank:** A
- **Theme / role:** A sharp-eyed engineer and precision weapons tester who built a compact targeting rig for hunting dangerous creatures.
- **Primary Attribute:** Focus
- **Ideal workplaces:** Forge / Armory — Field Engineer; Harbour / Lighthouse — Expedition Technician.
- **Base attributes:** Power 30 · Magic 36 · Focus 54 (**Total: 120**)
- **Base combat stats:** Health 1,120 · Attack 128 · Defence 55 · Speed 106
- **Basic Attack — Lock-on Bolt [Elemental · Machine · Scaling: Focus]:** Deals **115% Focus** damage to one enemy and has a **30% chance** to apply Jammed for 1 Turn.
- **Ultimate — Copper Hound Barrage [Elemental · Machine · Scaling: Focus]:** Fires a spread of guided shots, dealing **175% Focus** damage to all enemies. Jammed enemies take **20% more damage**.
- **Noteworthy:** Her Basic Attack can set up a stronger multi-target Ultimate.

### Orla — The Brass Bastion

- **Starting Rank:** A
- **Theme / role:** A protective brass automaton built to guard the workshop and anyone working inside it. Slow, sturdy and dependable.
- **Primary Attribute:** Power
- **Ideal workplaces:** Forge / Armory — Automaton Maintainer; Spirit Sanctuary — Guardian Keeper.
- **Base attributes:** Power 56 · Magic 29 · Focus 35 (**Total: 120**)
- **Base combat stats:** Health 1,310 · Attack 118 · Defence 69 · Speed 96
- **Basic Attack — Brass Guard [Physical · Scaling: Power]:** Deals **105% Power** damage to one enemy.
- **Ultimate — Aegis Protocol [No damage · Shield · Scaling: Power]:** Grants all allies a shield equal to **125% Power**. The shield amount is increased by **25%** while at least one enemy is Jammed.
- **Noteworthy:** A defensive Machine hero whose Ultimate gains a situational bonus from the team's ability to disrupt enemies.

### Axiom — The Everturning

- **Starting Rank:** S
- **Theme / role:** An ancient self-maintaining engine whose purpose has been forgotten, but whose mechanisms continue to adapt and execute flawless calculations.
- **Primary Attribute:** Focus
- **Ideal workplaces:** Forge / Armory — Arcane Mechanist; Grand Archive — Ancient-Machine Researcher.
- **Base attributes:** Power 36 · Magic 40 · Focus 64 (**Total: 140**)
- **Base combat stats:** Health 1,380 · Attack 142 · Defence 72 · Speed 108
- **Basic Attack — Clockwork Verdict [Elemental · Machine · Scaling: Focus]:** Deals **135% Focus** damage to one enemy and applies Jammed for 1 Turn. If the target is already Jammed, the attack deals **20% more damage**.
- **Ultimate — Overclocked Judgment [Elemental · Machine · Scaling: Focus]:** Deals **205% Focus** damage to all enemies. Jammed enemies take **30% more damage** from this attack.
- **Noteworthy:** A complete Jammed-based kit: the Basic Attack establishes disruption and the Ultimate exploits it across the enemy team.

## Hollow

**Theme:** The void, absence, silence, forgotten things, hidden names and the edges of reality.

### Nox — Gloamling

- **Starting Rank:** C (title hidden until A)
- **Theme / role:** A quiet lantern keeper who tends the paths that disappear into the mist beyond the sanctuary.
- **Primary Attribute:** Magic
- **Ideal workplace:** Spirit Inn / Shrine — Lantern Keeper.
- **Base attributes:** Power 24 · Magic 42 · Focus 24 (**Total: 90**)
- **Base combat stats:** Health 850 · Attack 90 · Defence 40 · Speed 107
- **Basic Attack — Gloam Spark [Elemental · Hollow · Scaling: Magic]:** Deals **80% Magic** damage to one enemy and has a **20% chance** to apply Unravelled for 1 Turn.
- **Ultimate — Lantern's End [Elemental · Hollow · Scaling: Magic]:** Releases a pulse of hollow light, dealing **165% Magic** damage to one enemy.
- **Noteworthy:** A fragile, quick starter with a small chance to weaken a target's resistance to effects.

### Sable — The Quiet Step

- **Starting Rank:** B (title hidden until A)
- **Theme / role:** A masked courier who moves through forgotten passages and can cross a crowded room without drawing attention.
- **Primary Attribute:** Focus
- **Ideal workplace:** Harbour / Lighthouse — Courier and Wayfinder.
- **Base attributes:** Power 29 · Magic 28 · Focus 48 (**Total: 105**)
- **Base combat stats:** Health 980 · Attack 108 · Defence 46 · Speed 112
- **Basic Attack — Quiet Cut [Physical · Scaling: Focus]:** Deals **105% Focus** damage to the enemy with the lowest current Health and has a **20% chance** to apply Bleed for 1 Turn.
- **Ultimate — Veil Crossing [Physical · Scaling: Focus]:** Strikes the enemy with the lowest current Health for **210% Focus** damage.
- **Noteworthy:** A straightforward finisher who prioritizes weakened enemies without adding a complicated conditional effect to the B-rank kit.

### Ilyra — The Unwritten

- **Starting Rank:** A
- **Theme / role:** An archivist who studies erased histories and writes spells in the spaces where words have been removed.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Grand Archive — Occult Archivist; Alchemical Laboratory — Transmutation Researcher.
- **Base attributes:** Power 27 · Magic 58 · Focus 35 (**Total: 120**)
- **Base combat stats:** Health 1,120 · Attack 126 · Defence 52 · Speed 109
- **Basic Attack — Margin of Erasure [Elemental · Hollow · Scaling: Magic]:** Deals **110% Magic** damage to one enemy and has a **30% chance** to apply Unravelled for 1 Turn.
- **Ultimate — Unwritten Sentence [Elemental · Hollow · Scaling: Magic]:** Deals **170% Magic** damage to all enemies. Unravelled enemies take **20% more damage**.
- **Noteworthy:** A status-oriented area attacker with a clear but situational damage payoff.

### Dorian — Keeper of the Empty Name

- **Starting Rank:** A
- **Theme / role:** A wandering medium who carries a collection of abandoned names and speaks with things that no longer have a place in the world.
- **Primary Attribute:** Focus
- **Ideal workplaces:** Spirit Inn / Shrine — Spirit Medium; Grand Archive — Name Archivist.
- **Base attributes:** Power 32 · Magic 36 · Focus 52 (**Total: 120**)
- **Base combat stats:** Health 1,180 · Attack 118 · Defence 57 · Speed 102
- **Basic Attack — Name Unspoken [Elemental · Hollow · Scaling: Focus]:** Deals **105% Focus** damage to one enemy and restores Health to the ally with the lowest Health equal to **25% Focus**.
- **Ultimate — Empty Communion [Elemental · Hollow · Scaling: Focus]:** Deals **220% Focus** damage to one enemy and restores Health to all allies equal to **20% of the damage dealt**. If the target is Unravelled, the healing increases to **30% of damage dealt**.
- **Noteworthy:** A hybrid damage-and-sustain hero whose support improves against weakened enemies.

### Veyra — The Last Silence

- **Starting Rank:** S
- **Theme / role:** A mysterious sovereign of the Hollow, associated with the silence that remains after the world forgets something ever existed.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Spirit Inn / Shrine — Keeper of Forgotten Names; Spirit Sanctuary — Soul Tender.
- **Base attributes:** Power 32 · Magic 73 · Focus 35 (**Total: 140**)
- **Base combat stats:** Health 1,260 · Attack 150 · Defence 60 · Speed 120
- **Basic Attack — Silence Thread [Elemental · Hollow · Scaling: Magic]:** Deals **140% Magic** damage to one enemy and applies Unravelled for 1 Turn. If the target is already Unravelled, the attack deals **20% more damage**.
- **Ultimate — Last Silence [Elemental · Hollow · Scaling: Magic]:** Deals **215% Magic** damage to all enemies. Unravelled enemies take **35% more damage**, and their Unravelled duration is extended.
- **Noteworthy:** A fast, fragile S-rank damage dealer whose entire kit revolves around maintaining and exploiting Unravelled.

## Radiant

**Theme:** Light, spirit, restoration, warmth, revelation and protective purpose.

### Lumi — Little Dawn

- **Starting Rank:** C (title hidden until A)
- **Theme / role:** A young shrine attendant who tends lanterns and helps visitors find their way through the sanctuary at night.
- **Primary Attribute:** Magic
- **Ideal workplace:** Spirit Inn / Shrine — Shrine Attendant.
- **Base attributes:** Power 26 · Magic 40 · Focus 24 (**Total: 90**)
- **Base combat stats:** Health 910 · Attack 84 · Defence 46 · Speed 99
- **Basic Attack — Candleglow [Elemental · Radiant · Scaling: Magic]:** Deals **80% Magic** damage to one enemy and restores Health to the ally with the lowest Health equal to **25% Magic**.
- **Ultimate — Morning Bell [No damage · Healing · Scaling: Magic]:** Calls a gentle wave of light that restores Health to all allies equal to **95% Magic**.
- **Noteworthy:** A low-rank support hero with modest but reliable team sustain.

### Aric — Dawnbound

- **Starting Rank:** B (title hidden until A)
- **Theme / role:** A watchful guardian who patrols the sanctuary gates at sunrise and carries a simple shield marked with a sunburst.
- **Primary Attribute:** Power
- **Ideal workplace:** Spirit Sanctuary — Gate Guardian.
- **Base attributes:** Power 47 · Magic 28 · Focus 30 (**Total: 105**)
- **Base combat stats:** Health 1,150 · Attack 102 · Defence 58 · Speed 94
- **Basic Attack — Sunward Slash [Physical · Scaling: Power]:** Deals **95% Power** damage to one enemy and has a **20% chance** to apply Bleed for 1 Turn.
- **Ultimate — Dawnwall [No damage · Shield · Scaling: Power]:** Grants all allies a shield equal to **105% Power**.
- **Noteworthy:** A straightforward defensive B-rank hero with no conditional setup.

### Eira — The Golden Verse

- **Starting Rank:** A
- **Theme / role:** A scribe of radiant scripture who records old prayers and turns their meaning into focused beams of light.
- **Primary Attribute:** Focus
- **Ideal workplaces:** Grand Archive — Sacred Scribe; Spirit Inn / Shrine — Ritual Scholar.
- **Base attributes:** Power 30 · Magic 42 · Focus 48 (**Total: 120**)
- **Base combat stats:** Health 1,140 · Attack 120 · Defence 53 · Speed 112
- **Basic Attack — Golden Script [Elemental · Radiant · Scaling: Focus]:** Deals **110% Focus** damage to one enemy and has a **30% chance** to apply Soulmarked for 1 Turn.
- **Ultimate — Solar Verse [Elemental · Radiant · Scaling: Focus]:** Deals **170% Focus** damage to all enemies. Soulmarked enemies take **20% more damage**, and each ally recovers Health equal to **5% Focus** for every Soulmarked enemy hit by this skill.
- **Noteworthy:** A focused support-damage hybrid with a situational payoff against Soulmarked enemies.

### Serin — Hands of Morning

- **Starting Rank:** A
- **Theme / role:** A travelling healer who visits remote settlements and brings practical medicine alongside radiant restorative magic.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Conservatory — Medicinal Herb Cultivator; Alchemical Laboratory — Herbal Apothecary.
- **Base attributes:** Power 28 · Magic 62 · Focus 30 (**Total: 120**)
- **Base combat stats:** Health 1,240 · Attack 114 · Defence 62 · Speed 104
- **Basic Attack — Gentle Dawn [Elemental · Radiant · Scaling: Magic]:** Deals **105% Magic** damage to one enemy and heals the ally with the lowest Health equal to **25% Magic**.
- **Ultimate — Hands of Morning [No damage · Healing · Scaling: Magic]:** Restores Health to all allies equal to **150% Magic**. Healing is increased by **25%** while at least one enemy is Soulmarked.
- **Noteworthy:** A dedicated healer whose output benefits from Radiant status application elsewhere in the team.

### Solenne — The First Light

- **Starting Rank:** S
- **Theme / role:** A herald of the first sunrise, embodying revelation, renewal and the promise that darkness will eventually give way.
- **Primary Attribute:** Magic
- **Ideal workplaces:** Spirit Inn / Shrine — Dawn Healer; Spirit Sanctuary — Spirit Guide.
- **Base attributes:** Power 34 · Magic 72 · Focus 34 (**Total: 140**)
- **Base combat stats:** Health 1,400 · Attack 138 · Defence 76 · Speed 110
- **Basic Attack — First Radiance [Elemental · Radiant · Scaling: Magic]:** Deals **130% Magic** damage to one enemy and applies Soulmarked for 1 Turn. If the target is already Soulmarked, the ally with the lowest Health is healed for **25% Magic**.
- **Ultimate — Daybreak Ascendant [Elemental · Radiant · Scaling: Magic]:** Deals **200% Magic** damage to all enemies. Soulmarked enemies take **30% more damage**, and all allies recover Health equal to **10% of damage dealt to Soulmarked enemies**.
- **Noteworthy:** A durable S-rank support-damage hybrid whose Basic Attack and Ultimate both exploit Soulmarked.

---

# 4. Implementation notes and open decisions

- **Keep hero definitions data-driven.** Store names, titles, rank, Aspect, attributes, base stats, each skill's explicit scaling source, targeting pattern and effect definitions as data.
- **Keep combat resolution separate from React.** A pure JavaScript combat engine should process the continuous action queue, gauge changes, targeting, damage, healing, shields, status durations and reactions. React should display the battle state and optional target override, not own the battle rules.
- **Use shared effect types.** Single-target damage, multi-target damage, healing, shielding, status application and reactions should be reusable effect definitions.
- **Finalize attribute scaling before balancing.** Existing Attack percentages are placeholders. Each skill should store an explicit scaling source, with the hero's Primary Attribute as the default. Health and Speed scaling remain possible future additions.
- **Tune the gauge with simulations.** Test the shared baseline of 100 maximum, +25 after a Basic Attack and +10 when hit against different Speed values, team roles and enemy damage. Later passives, Promotion effects and equipment may modify it.
- **Implement per-unit Turn durations.** Buffs, debuffs and control effects count down after the affected unit completes a Basic Attack or Ultimate. There are no global rounds.
- **Implement all 15 reactions.** Both triggering statuses are consumed. A small subset of reactions may explicitly reapply a primary status; define reaction chaining rules carefully.
- **Build simple role-based target priorities.** Keep skill target patterns separate from AI choice. Add a manual target override only for active play and only when a skill supports selection.
- **Model campaign content as data.** Chapters, Stages, Waves, enemy layouts and boss modifiers should be authored in structured data, not generated randomly.
- **Revisit passive skills later.** This first batch intentionally leaves every passive slot empty. Add passives only when a hero needs identity that cannot be expressed through their Basic Attack and Ultimate.
- **Keep the rank budgets visible during balance passes.** C = 90, B = 105, A = 120 and S = 140 primary-attribute points at level 1. These are a current baseline, not immutable final values.



## Design inspiration

This design uses familiar high-level idle-RPG conventions—automated turns and a charge gauge that enables an Ultimate—without copying specific heroes, names or kits. AFK Arena is one example of an idle RPG with automated battles and gauge-triggered Ultimates. The character concepts and skill combinations in this roster are original working proposals.