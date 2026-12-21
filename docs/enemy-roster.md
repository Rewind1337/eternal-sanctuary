# First Enemy Roster

> **Version 0.2 — Test-approved roster: 25 non-hero enemies**
>
> This is the test-approved gameplay roster for the 25 visual designs in [prompting.txt](prompting.txt), entries 32–56. The 21 questionnaire decisions are confirmed. **Individual kits and passive concepts are approved for testing, while numerical stats, coefficients and effect chances remain provisional.** All 25 definitions and five passives are implemented in the shared resolver and Combat Lab; final encounters and loot tables are not implemented.
>
> See [hero-roster.md](hero-roster.md) for the canonical hero roster and shared stat reference, [game-design.md](game-design.md) for combat rules, and [enemy-roster-questionnaire.md](enemy-roster-questionnaire.md) for confirmed questionnaire answers and remaining numerical decisions.

## Current roster status

- Five enemy families, one for each Aspect, each containing two Regular, two Elite and one Boss enemy.
- All 25 established visual concepts are represented; sprite sheets and individual cropped animation poses are awaiting integration.
- 25 Basic Attacks, 15 Ultimates and five Boss passives are approved for testing: **45 individual abilities** in total.
- Regular and Elite enemies are intended as authored encounters alongside or instead of opposing heroes. The five unique Bosses belong to rotating Aspect challenges, initially separate from ordinary campaign chapters.
- Stable enemy IDs are separate from hero IDs. Enemies are not collectible heroes, have no hero ranks, workplace assignments, promotions or player-owned enhancement tracks.

## 1. Roster rules

| Classification | Per Aspect | Total | Basic Attack | Ultimate | Passive |
|---|---:|---:|---:|---:|---:|
| Regular | 2 | 10 | 1 | — | — |
| Elite | 2 | 10 | 1 | 1 | — |
| Boss | 1 | 5 | 1 | 1 | 1 |
| **Total** | **5** | **25** | **25** | **15** | **5** |

- **Automation:** Enemies use the same continuous Speed-based action queue and automatic targeting framework as heroes. No additional active skills, selectable abilities or bespoke ability rotations are proposed.
- **Ultimate gauge (confirmed):** Elite and Boss enemies initially use the hero baseline: 100 capacity/threshold, +25 after a Basic Attack and +10 when hit; Jammed modifies gauge gain as usual. Regular enemies have no Ultimate, do not gain/spend gauge and do not display a gauge. Gauge-only effects have no gauge to modify on Regular enemies; shared statuses and reactions still resolve.
- **Aspects:** Verdant, Tidal, Machine, Hollow and Radiant represent the same fundamental affinities as on heroes. Chapter affinity determines the region and is independent of the enemies placed there.
- **Targeting:** Enemy skills use the same patterns from the hero roster, interpreted relative to the acting enemy's team. Ordinary single/lowest-health/random attacks respect Front Row eligibility; AoE, secondary adjacency and later bounce targets follow the existing rules. No enemy-specific bypass flags are introduced.
- **Status and reactions:** The current game design permits enemy-applied statuses to trigger the same 21 reactions against the player's team. The proposed kits use existing statuses and 1-Turn durations, not new enemy-exclusive status systems. Status application is once per target per skill, not per hit. Bleed is guaranteed when explicitly listed; chance-based effects use Effect Accuracy and Resistance.
- **Boss passives:** Each Boss has exactly one passive, with a specific trigger or condition. Passives are not extra turns or selectable skills; they do not consume Ultimate gauge. Direct-damage modifiers do not affect fixed True Damage or the prescribed Bleed tick calculation.
- **Visual identity:** Regular foes should be compact and straightforward; Elites more imposing; Bosses distinctly monumental. Sprite appearance is not a mechanical targeting or hitbox rule. Visual effect family is independent from mechanical damage calculation and scaling attribute.

### Campaign Boss Stages versus unique Boss enemies

Every fifth campaign Stage remains a milestone with extra authored rewards. A **Campaign Boss Stage** is an encounter designation, not another enemy classification. Confirmed: designate a strengthened Elite on the final Wave, with authored encounter modifiers. Early stages introduce Regular enemies first, then Elites gradually. Authored waves may mix Aspects, contain duplicates of the same creature and include opposing heroes. The five named Boss-class creatures are reserved for the dedicated encounters below.

### Dedicated Boss challenges

- Rotating Aspect challenges, each centered on one large standalone Boss initially (optional escorts later).
- Defeating a Boss unlocks higher fixed, authored difficulty tiers. Bosses use the ordinary Speed queue, Basic and Ultimate gauge rules, and exactly one distinct passive; no additional phases, actions or status immunities are assumed.
- Rewards: Aspect-specific progression materials and general resources. Rotation cadence, access requirements, tier count, exact level/stat tables, claim rules, attempt limits and amounts still require tuning.
- Dedicated Health and Ultimate HUD with the larger Boss sprite and shared status indicators. Elite and Boss Ultimates reuse attack poses initially; dedicated artwork can be added later.
- Grand Archive includes a separate Bestiary, revealing creatures when encountered. This is a design decision, not an implemented unlock system.

## 2. First-pass stat framework

### Primary attribute budget and secondary-stat reference

The numbers are **level-1 comparison fixtures**, on the same broad scale as the canonical hero roster. They are intended to make relative roles testable, not to determine starting campaign difficulty or final boss difficulty. Confirmed progression uses authored enemy levels and encounter modifiers rather than scaling to player power. For current Lab tests, the provisional linear curve is base × (1 + 0.03 × (level − 1)) for Health, Power, Magic, Focus and Defence, rounded to integers. Speed and critical/status rates retain their baselines unless explicitly authored. Level 1–100 is a Lab input range, not a confirmed enemy cap. Final curves, modifiers and solo-Boss balancing remain open.

| Classification | Suggested Power + Magic + Focus total | Health | Defence | Speed |
|---|---:|---:|---:|---:|
| Regular | 60–80 | 550–850 | 28–48 | 80–110 |
| Elite | 105–130 | 1,100–1,650 | 48–75 | 85–112 |
| Boss | 175–200 | 4,200–6,000 | 68–85 | 85–105 |

For context, the hero starting-rank budgets are C 90, B 105, A 120 and S 140. Enemy classification is **not** hero rarity. Boss values assume an isolated five-hero-team benchmark, not an already balanced fight. Boss action economy, encounter modifiers, scaling and health bars may need a separate tuning pass.

### Damage, statuses and targeting

- Use Power, Magic and Focus; every skill explicitly selects its scaling attribute, with coefficients per hit/per target.
- Use the existing unified damage calculation and per-target Aspect matchup, Defence, Critical Rate and modifier rules. Physical and Aspect effect families are visual metadata, not distinct mechanical damage types.
- Shared hero baseline: 10% Critical Rate, 150% Critical Damage, 0% Effect Accuracy and 0% Effect Resistance for every enemy unless its passive specifies a temporary modifier. No automatic boss control immunity, extra turns, resistance bonuses or unavoidable damage are assumed.
- Regular enemies introduce readable attacks and occasional statuses; Elite enemies employ more distinctive patterns, support and setup/payoff; Boss enemies have a unique passive and an identifiable challenge pattern. Higher difficulty should come primarily from authored encounter composition and measured stat tuning, not arbitrary rule exceptions.
- Chance-based status application values below are suggested 35–60%; listed Bleed applications are guaranteed. All primary statuses last 1 Turn unless explicitly stated.
- The enemy's skill targets and status duration refer to opposing or allied units relative to that enemy. Support values are explicitly tied to a scaling attribute or Max Health.

### Readability / artwork integration

Each entry includes a sprite ID, original prompt number and delivery family. Use the existing enemy artwork for full art, idle side profile and head/core portrait, plus any supplied attack and hurt poses. Use the existing combat-effects library where possible. Elite and Boss Ultimates reuse their attack pose initially; dedicated Ultimate artwork can be added after visual review. Bosses use a larger sprite and dedicated Health/Ultimate HUD in the planned challenge mode.

# 3. Enemy roster

## Verdant

### Mossmunch

- **Classification:** Regular
- **Asset ID / source:** `mossmunch` · prompt #32
- **Theme / role:** Squat leaf-armored forest insect with ochre mandibles and six short legs.
- **Combat identity:** A small attrition pest that introduces Rooted.
- **Suggested formation position:** Front
- **Primary Attribute:** Power
- **Base attributes (draft):** Power 27 · Magic 16 · Focus 17 (**Total: 60**)
- **Base combat stats (draft):** Health 640 · Defence 34 · Speed 96
- **Basic Attack — Moss Gnaw [Targeting: single] [Scaling: Power]:** Deals **100% Power** damage to one enemy. Has a **35% chance** to apply Rooted for 1 Turn.
  - **Presentation:** Melee · Verdant impact.
- **Noteworthy:** A readable early control enemy; its short attack pose can be paired with a Verdant impact.

### Thornsnout

- **Classification:** Regular
- **Asset ID / source:** `thornsnout` · prompt #33
- **Theme / role:** Compact forest boar with ivory tusks and a crest of thorny twigs.
- **Combat identity:** Straightforward physical charger with stronger single-target damage and no status.
- **Suggested formation position:** Front
- **Primary Attribute:** Power
- **Base attributes (draft):** Power 36 · Magic 15 · Focus 19 (**Total: 70**)
- **Base combat stats (draft):** Health 780 · Defence 42 · Speed 100
- **Basic Attack — Bristle Charge [Targeting: single] [Scaling: Power]:** Deals **120% Power** damage to one enemy.
  - **Presentation:** Melee · Physical impact.
- **Noteworthy:** A simple damage benchmark alongside the more disruptive Mossmunch.

### Briar Maw

- **Classification:** Elite
- **Asset ID / source:** `briar-maw` · prompt #34
- **Theme / role:** Asymmetrical walking carnivorous pitcher plant with thorn-lined jaws and hanging pitchers.
- **Combat identity:** Sustaining single-target predator that threatens weakened enemies.
- **Suggested formation position:** Front
- **Primary Attribute:** Magic
- **Base attributes (draft):** Power 31 · Magic 55 · Focus 29 (**Total: 115**)
- **Base combat stats (draft):** Health 1,300 · Defence 56 · Speed 95
- **Basic Attack — Thornbite [Targeting: single] [Scaling: Magic]:** Deals **130% Magic** damage to one enemy. Has a **50% chance** to apply Rooted for 1 Turn.
  - **Presentation:** Melee · Verdant impact.
- **Ultimate — Pitcher Devour [Targeting: lowest-health-enemy] [Ally Targeting: self] [Scaling: Magic]:** Deals **190% Magic** damage to the eligible enemy with the lowest current Health, and restores its own Health equal to **65% Magic**.
  - **Presentation:** Melee · Verdant impact + Heal.
- **Noteworthy:** A self-sustaining Elite; Devour cannot select protected rear-row units by default.

### Rootcoil

- **Classification:** Elite
- **Asset ID / source:** `rootcoil` · prompt #35
- **Theme / role:** Sinuous vine serpent with bark segments, leaf fins and a tapering thorny tail.
- **Combat identity:** Mobile formation disruptor with an adjacent-target sweeping Ultimate.
- **Suggested formation position:** Front
- **Primary Attribute:** Power
- **Base attributes (draft):** Power 57 · Magic 29 · Focus 39 (**Total: 125**)
- **Base combat stats (draft):** Health 1,450 · Defence 62 · Speed 107
- **Basic Attack — Vine Lash [Targeting: single] [Scaling: Power]:** Deals **130% Power** damage to one enemy. Has a **50% chance** to apply Rooted for 1 Turn.
  - **Presentation:** Melee · Verdant impact.
- **Ultimate — Coiling Sweep [Targeting: adjacent] [Scaling: Power]:** Deals **150% Power** damage to the primary target and **75% Power** damage to each adjacent enemy. Each hit deals **25% more damage** if that target was already Rooted.
  - **Presentation:** Cast · Verdant area.
- **Noteworthy:** The primary target is eligible under normal Front Row rules; the secondary sweep rewards attention to formation.

### The Elder Wildwood

- **Classification:** Boss
- **Asset ID / source:** `elder-wildwood` · prompt #36
- **Theme / role:** An immense six-legged living woodland hill with antler-like roots, dense canopy and crystal buds.
- **Combat identity:** Durable guardian Boss with an expanding growth theme and one defensive threshold passive.
- **Suggested formation position:** Dedicated Boss
- **Primary Attribute:** Power
- **Base attributes (draft):** Power 80 · Magic 66 · Focus 34 (**Total: 180**)
- **Base combat stats (draft):** Health 5,800 · Defence 82 · Speed 89
- **Basic Attack — Ancient Rootstrike [Targeting: adjacent] [Scaling: Power]:** Deals **115% Power** damage to the primary target and **60% Power** damage to each adjacent enemy. Each affected target has a **50% chance** to receive Rooted for 1 Turn.
  - **Presentation:** Melee · Verdant area.
- **Ultimate — The Forest Reclaims [Targeting: all-enemies] [Scaling: Magic]:** Deals **105% Magic** damage to all enemies. Each hit deals **25% more damage** if its target was already Rooted.
  - **Presentation:** Cast · Verdant area.
- **Passive — Ancient Canopy [Trigger: First time Health falls to or below 50% while still alive (once per battle)]:** Gains a shield equal to **15% Max Health** immediately after the triggering damage instance. Does not revive or grant an extra action.
- **Noteworthy:** A clear defensive breakpoint rather than an invulnerability phase; shield can be broken normally.

## Tidal

### Foamclaw

- **Classification:** Regular
- **Asset ID / source:** `foamclaw` · prompt #37
- **Theme / role:** Compact teal crab with unequal pincers, wave-patterned shell and coral-red tips.
- **Combat identity:** Small defensive foe that braces after a close-range attack.
- **Suggested formation position:** Front
- **Primary Attribute:** Power
- **Base attributes (draft):** Power 28 · Magic 16 · Focus 20 (**Total: 64**)
- **Base combat stats (draft):** Health 730 · Defence 45 · Speed 91
- **Basic Attack — Shell Pinch [Targeting: single] [Ally Targeting: self] [Scaling: Power]:** Deals **105% Power** damage to one enemy and grants itself a shield equal to **30% Power**.
  - **Presentation:** Melee · Physical impact + Shield.
- **Noteworthy:** A simple introduction to enemy shields, without a separate support skill.

### Riptide Skimmer

- **Classification:** Regular
- **Asset ID / source:** `riptide-skimmer` · prompt #38
- **Theme / role:** Small gliding turquoise manta-like creature with an open wing silhouette and ribbon tail.
- **Combat identity:** Fast ranged status applicator.
- **Suggested formation position:** Back
- **Primary Attribute:** Magic
- **Base attributes (draft):** Power 15 · Magic 32 · Focus 23 (**Total: 70**)
- **Base combat stats (draft):** Health 580 · Defence 29 · Speed 110
- **Basic Attack — Foam Dart [Targeting: random-one] [Scaling: Magic]:** Deals **100% Magic** damage to one randomly selected eligible enemy. Has a **40% chance** to apply Soaked for 1 Turn.
  - **Presentation:** Projectile · Tidal impact.
- **Noteworthy:** The random target is selected from the eligible row, not an unrestricted backline attack.

### Reefbreaker

- **Classification:** Elite
- **Asset ID / source:** `reefbreaker` · prompt #39
- **Theme / role:** Huge sea turtle with reef-stone armor, jagged ivory coral and stout flippers.
- **Combat identity:** Armored bruiser with a personal shield and powerful adjacent pressure.
- **Suggested formation position:** Front
- **Primary Attribute:** Power
- **Base attributes (draft):** Power 58 · Magic 26 · Focus 31 (**Total: 115**)
- **Base combat stats (draft):** Health 1,580 · Defence 72 · Speed 86
- **Basic Attack — Coral Crush [Targeting: single] [Ally Targeting: self] [Scaling: Power]:** Deals **130% Power** damage to one enemy and grants itself a shield equal to **40% Power**.
  - **Presentation:** Melee · Physical impact + Shield.
- **Ultimate — Reef Shatter [Targeting: adjacent] [Scaling: Power]:** Deals **150% Power** damage to the primary target and **75% Power** damage to each adjacent enemy. Each affected target has a **50% chance** to receive Soaked for 1 Turn.
  - **Presentation:** Cast · Tidal area.
- **Noteworthy:** A slow, heavy Elite whose shell protection lasts only as long as the ordinary shield.

### Abyssfang

- **Classification:** Elite
- **Asset ID / source:** `abyssfang` · prompt #40
- **Theme / role:** Long dark-blue eel with a luminous lure, hooked jaws and angular teeth.
- **Combat identity:** Fast precision predator; its Ultimate arcs between distinct targets.
- **Suggested formation position:** Back
- **Primary Attribute:** Focus
- **Base attributes (draft):** Power 28 · Magic 36 · Focus 61 (**Total: 125**)
- **Base combat stats (draft):** Health 1,180 · Defence 51 · Speed 112
- **Basic Attack — Lure Snap [Targeting: lowest-health-enemy] [Scaling: Focus]:** Deals **135% Focus** damage to the eligible enemy with the lowest current Health. Has a **50% chance** to apply Soaked for 1 Turn.
  - **Presentation:** Melee · Tidal impact.
- **Ultimate — Abyssal Current [Targeting: bounce-three] [Scaling: Focus]:** Deals **155% Focus** damage to the primary target, then bounces to up to two distinct living enemies for **105% Focus** and **70% Focus** damage respectively.
  - **Presentation:** Projectile · Tidal impact.
- **Noteworthy:** Bounce damage uses actual sequential targets, never hitting the same target twice to fill the bounce count.

### The Tidevault Kraken

- **Classification:** Boss
- **Asset ID / source:** `tidevault-kraken` · prompt #41
- **Theme / role:** Gigantic mother-of-pearl armored cephalopod with eight clearly separated tentacles.
- **Combat identity:** Multi-target pressure Boss that punishes existing Soaked targets.
- **Suggested formation position:** Dedicated Boss
- **Primary Attribute:** Magic
- **Base attributes (draft):** Power 65 · Magic 82 · Focus 38 (**Total: 185**)
- **Base combat stats (draft):** Health 5,400 · Defence 72 · Speed 98
- **Basic Attack — Twin Tentacle Lash [Targeting: random-two] [Scaling: Power]:** Deals **110% Power** damage to two distinct randomly selected eligible enemies. Each affected target has a **50% chance** to receive Soaked for 1 Turn.
  - **Presentation:** Melee · Tidal impact.
- **Ultimate — Tidevault Deluge [Targeting: all-enemies] [Scaling: Magic]:** Deals **115% Magic** damage to all enemies.
  - **Presentation:** Cast · Tidal area.
- **Passive — Deepwater Pressure [Trigger: While resolving its own direct skill damage]:** Deals **20% more direct skill damage** to a target that was already Soaked before the skill hit. Does not change status chances, reaction damage, Bleed or True Damage.
- **Noteworthy:** Threat comes from maintaining the existing status and pressuring multiple targets, not from forced movement.

## Machine

### Rivet Skitter

- **Classification:** Regular
- **Asset ID / source:** `rivet-skitter` · prompt #42
- **Theme / role:** Small triangular brass automaton with three spring-loaded feet and amber viewing lens.
- **Combat identity:** Straightforward quick mechanical striker.
- **Suggested formation position:** Front
- **Primary Attribute:** Focus
- **Base attributes (draft):** Power 20 · Magic 14 · Focus 30 (**Total: 64**)
- **Base combat stats (draft):** Health 640 · Defence 38 · Speed 105
- **Basic Attack — Rivet Jab [Targeting: single] [Scaling: Focus]:** Deals **110% Focus** damage to one enemy.
  - **Presentation:** Melee · Physical impact.
- **Noteworthy:** A plain damage foe; no gauge disruption, extra hit or passive.

### Gyro Sentry

- **Classification:** Regular
- **Asset ID / source:** `gyro-sentry` · prompt #43
- **Theme / role:** Floating surveillance core surrounded by two open brass gyroscopic rings.
- **Combat identity:** Ranged disruption unit that introduces Jammed.
- **Suggested formation position:** Back
- **Primary Attribute:** Focus
- **Base attributes (draft):** Power 16 · Magic 22 · Focus 34 (**Total: 72**)
- **Base combat stats (draft):** Health 620 · Defence 35 · Speed 102
- **Basic Attack — Gyro Bolt [Targeting: random-one] [Scaling: Focus]:** Deals **100% Focus** damage to one randomly selected eligible enemy. Has a **35% chance** to apply Jammed for 1 Turn.
  - **Presentation:** Projectile · Machine impact.
- **Noteworthy:** Controlled access to gauge disruption without an Ultimate of its own.

### Piston Ram

- **Classification:** Elite
- **Asset ID / source:** `piston-ram` · prompt #44
- **Theme / role:** Low four-legged demolition machine with hydraulic cylinders and a heavy steel wedge.
- **Combat identity:** High-Defence front-line breaker with an adjacent smash.
- **Suggested formation position:** Front
- **Primary Attribute:** Power
- **Base attributes (draft):** Power 63 · Magic 23 · Focus 29 (**Total: 115**)
- **Base combat stats (draft):** Health 1,600 · Defence 73 · Speed 88
- **Basic Attack — Hydraulic Ram [Targeting: single] [Scaling: Power]:** Deals **145% Power** damage to one enemy.
  - **Presentation:** Melee · Physical impact.
- **Ultimate — Pressure Crash [Targeting: adjacent] [Scaling: Power]:** Deals **155% Power** damage to the primary target and **75% Power** damage to each adjacent enemy. Each affected target has a **50% chance** to receive Jammed for 1 Turn.
  - **Presentation:** Cast · Machine area.
- **Noteworthy:** A slow threat whose Ultimate can reach adjacent rear units under the normal adjacency rule.

### Crucible Strider

- **Classification:** Elite
- **Asset ID / source:** `crucible-strider` · prompt #45
- **Theme / role:** Four-legged mobile copper furnace with open steel legs and orange-glowing slits.
- **Combat identity:** Ranged furnace that applies Jammed and gains protection in a wide attack.
- **Suggested formation position:** Back
- **Primary Attribute:** Magic
- **Base attributes (draft):** Power 28 · Magic 58 · Focus 39 (**Total: 125**)
- **Base combat stats (draft):** Health 1,270 · Defence 56 · Speed 100
- **Basic Attack — Furnace Bolt [Targeting: single] [Scaling: Magic]:** Deals **125% Magic** damage to one enemy. Has a **50% chance** to apply Jammed for 1 Turn.
  - **Presentation:** Projectile · Machine impact.
- **Ultimate — Crucible Vent [Targeting: all-enemies] [Ally Targeting: self] [Scaling: Magic]:** Deals **90% Magic** damage to all enemies and grants itself a shield equal to **70% Magic**.
  - **Presentation:** Cast · Machine area + Shield.
- **Noteworthy:** Lower per-target damage and personal protection make it different from Piston Ram.

### The Iron Foundry

- **Classification:** Boss
- **Asset ID / source:** `iron-foundry` · prompt #46
- **Theme / role:** A monumental treaded industrial fortress with dark-steel plates, pipework and pressure chamber.
- **Combat identity:** Heavily armored Boss with a dangerous opening phase and wide pressure vent.
- **Suggested formation position:** Dedicated Boss
- **Primary Attribute:** Power
- **Base attributes (draft):** Power 86 · Magic 65 · Focus 39 (**Total: 190**)
- **Base combat stats (draft):** Health 6,000 · Defence 85 · Speed 87
- **Basic Attack — Foundry Ram [Targeting: single] [Scaling: Power]:** Deals **155% Power** damage to one enemy. Has a **50% chance** to apply Jammed for 1 Turn.
  - **Presentation:** Melee · Machine impact.
- **Ultimate — Pressure Vent [Targeting: all-enemies] [Scaling: Magic]:** Deals **110% Magic** damage to all enemies. Each affected target has a **50% chance** to receive Jammed for 1 Turn.
  - **Presentation:** Cast · Machine area.
- **Passive — Heavy Plating [Trigger: While its Health is above 50% Max Health]:** Receives **15% less incoming direct skill damage**. The mitigation is evaluated before each hit and ends once its Health is at or below 50%; does not modify reaction, Bleed or True Damage.
- **Noteworthy:** A damage-reduction phase with a visible Health breakpoint, not a hard immunity.

## Hollow

### Gloam Creep

- **Classification:** Regular
- **Asset ID / source:** `gloam-creep` · prompt #47
- **Theme / role:** Low many-legged black chitin creature with violet cracks and a small eyeless slit.
- **Combat identity:** Pressure on injured targets via a guaranteed Bleed.
- **Suggested formation position:** Front
- **Primary Attribute:** Focus
- **Base attributes (draft):** Power 19 · Magic 16 · Focus 31 (**Total: 66**)
- **Base combat stats (draft):** Health 600 · Defence 31 · Speed 106
- **Basic Attack — Hooked Rake [Targeting: lowest-health-enemy] [Scaling: Focus]:** Deals **105% Focus** damage to the eligible enemy with the lowest current Health and applies Bleed for 1 Turn.
  - **Presentation:** Melee · Physical slash.
- **Noteworthy:** The one guaranteed Bleed Basic among Regular enemies in this draft; monitor its impact on very early encounters.

### Null Shard

- **Classification:** Regular
- **Asset ID / source:** `null-shard` · prompt #48
- **Theme / role:** Hovering asymmetrical obsidian plates around an empty violet fissure.
- **Combat identity:** Fragile ranged status applicator that prepares Hollow reactions.
- **Suggested formation position:** Back
- **Primary Attribute:** Magic
- **Base attributes (draft):** Power 14 · Magic 34 · Focus 20 (**Total: 68**)
- **Base combat stats (draft):** Health 570 · Defence 30 · Speed 98
- **Basic Attack — Fissure Pulse [Targeting: single] [Scaling: Magic]:** Deals **105% Magic** damage to one enemy. Has a **40% chance** to apply Unravelled for 1 Turn.
  - **Presentation:** Projectile · Hollow impact.
- **Noteworthy:** Useful alone or alongside another enemy; no independent reaction trigger is added.

### Veilweaver

- **Classification:** Elite
- **Asset ID / source:** `veilweaver` · prompt #49
- **Theme / role:** Shadow spider with long scythe-shaped legs, shorter limbs and a faceless violet shell.
- **Combat identity:** Fast multi-target setup and focused multi-hit finisher.
- **Suggested formation position:** Front
- **Primary Attribute:** Focus
- **Base attributes (draft):** Power 30 · Magic 33 · Focus 57 (**Total: 120**)
- **Base combat stats (draft):** Health 1,220 · Defence 52 · Speed 111
- **Basic Attack — Veil Threads [Targeting: random-two] [Scaling: Focus]:** Deals **105% Focus** damage to two distinct randomly selected eligible enemies. Each affected target has a **50% chance** to receive Unravelled for 1 Turn.
  - **Presentation:** Cast · Hollow impact.
- **Ultimate — Scythe Tangle [Targeting: three-hit-single] [Scaling: Focus]:** Deals **3 × 65% Focus** damage to one enemy in three separate hits. Applies Bleed for 1 Turn once after the hits if the target survives.
  - **Presentation:** Melee · Physical slash.
- **Noteworthy:** A potentially strong status combination with Hollow allies; its multi-hit attack must not apply Bleed three times.

### The Hushbell

- **Classification:** Elite
- **Asset ID / source:** `hushbell` · prompt #50
- **Theme / role:** Floating inverted cracked obsidian bell with an empty interior and pointed shadow tendrils.
- **Combat identity:** Broad status-area controller with no additional enemy-exclusive control effect.
- **Suggested formation position:** Back
- **Primary Attribute:** Magic
- **Base attributes (draft):** Power 25 · Magic 61 · Focus 34 (**Total: 120**)
- **Base combat stats (draft):** Health 1,400 · Defence 62 · Speed 90
- **Basic Attack — Hollow Chime [Targeting: single] [Scaling: Magic]:** Deals **130% Magic** damage to one enemy. Has a **50% chance** to apply Unravelled for 1 Turn.
  - **Presentation:** Cast · Hollow impact.
- **Ultimate — Hushwave [Targeting: all-enemies] [Scaling: Magic]:** Deals **95% Magic** damage to all enemies. Each affected target has a **50% chance** to receive Unravelled for 1 Turn.
  - **Presentation:** Cast · Hollow area.
- **Noteworthy:** Reactions use the shared rules; the bell does not introduce Silence or prevent an entire team from taking turns.

### The Unbound Gate

- **Classification:** Boss
- **Asset ID / source:** `unbound-gate` · prompt #51
- **Theme / role:** Monumental broken obsidian arch with an empty aperture, floating violet pupil and shadow anchors.
- **Combat identity:** Reactive Hollow Boss with conditional late-fight resistance.
- **Suggested formation position:** Dedicated Boss
- **Primary Attribute:** Magic
- **Base attributes (draft):** Power 40 · Magic 85 · Focus 65 (**Total: 190**)
- **Base combat stats (draft):** Health 5,100 · Defence 68 · Speed 103
- **Basic Attack — Void Lance [Targeting: single] [Scaling: Magic]:** Deals **155% Magic** damage to one enemy. Has a **60% chance** to apply Unravelled for 1 Turn.
  - **Presentation:** Projectile · Hollow impact.
- **Ultimate — Aperture Collapse [Targeting: all-enemies] [Scaling: Magic]:** Deals **105% Magic** damage to all enemies. Each hit deals **25% more damage** if its target was already Unravelled.
  - **Presentation:** Cast · Hollow area.
- **Passive — Threshold of Nothing [Trigger: While Health is at or below 50% Max Health]:** Gains **+15 percentage points Effect Resistance**. Bleed remains guaranteed; other status applications follow standard Effect Accuracy and Resistance rules. This is not a blanket immunity.
- **Noteworthy:** The resistance bonus affects chance-based applications only; status access remains meaningful.

## Radiant

### Suncap Snail

- **Classification:** Regular
- **Asset ID / source:** `suncap-snail` · prompt #52
- **Theme / role:** Ivory snail-like creature with a layered golden sunburst spiral shell.
- **Combat identity:** Slow self-sustaining foe with a modest heal.
- **Suggested formation position:** Front
- **Primary Attribute:** Magic
- **Base attributes (draft):** Power 16 · Magic 31 · Focus 17 (**Total: 64**)
- **Base combat stats (draft):** Health 760 · Defence 43 · Speed 82
- **Basic Attack — Sunspire Glimmer [Targeting: single] [Ally Targeting: self] [Scaling: Magic]:** Deals **100% Magic** damage to one enemy and restores its own Health equal to **25% Magic**.
  - **Presentation:** Cast · Radiant impact + Heal.
- **Noteworthy:** A straightforward sustain target whose healing is deliberately small.

### Gleamwing

- **Classification:** Regular
- **Asset ID / source:** `gleamwing` · prompt #53
- **Theme / role:** Slender gliding ivory-and-gold crystal bird with angular wings and forked tail.
- **Combat identity:** Quick ranged attacker that introduces Soulmarked.
- **Suggested formation position:** Back
- **Primary Attribute:** Focus
- **Base attributes (draft):** Power 17 · Magic 22 · Focus 31 (**Total: 70**)
- **Base combat stats (draft):** Health 570 · Defence 28 · Speed 110
- **Basic Attack — Gleam Feather [Targeting: random-one] [Scaling: Focus]:** Deals **100% Focus** damage to one randomly selected eligible enemy. Has a **40% chance** to apply Soulmarked for 1 Turn.
  - **Presentation:** Projectile · Radiant impact.
- **Noteworthy:** Soulmarked uses the existing damage-to-Health rule; no special Radiant immunity or passive.

### Prism Stag

- **Classification:** Elite
- **Asset ID / source:** `prism-stag` · prompt #54
- **Theme / role:** Celestial four-legged stag with gilded crystal antlers and ivory plates.
- **Combat identity:** Fast front-line striker that converts marked targets into higher damage.
- **Suggested formation position:** Front
- **Primary Attribute:** Power
- **Base attributes (draft):** Power 59 · Magic 35 · Focus 31 (**Total: 125**)
- **Base combat stats (draft):** Health 1,390 · Defence 57 · Speed 110
- **Basic Attack — Antler Flare [Targeting: single] [Scaling: Power]:** Deals **140% Power** damage to one enemy. Has a **50% chance** to apply Soulmarked for 1 Turn.
  - **Presentation:** Melee · Radiant impact.
- **Ultimate — Prismatic Cleave [Targeting: adjacent] [Scaling: Power]:** Deals **150% Power** damage to the primary target and **75% Power** damage to each adjacent enemy. Each hit deals **25% more damage** if its target was already Soulmarked.
  - **Presentation:** Melee · Radiant area.
- **Noteworthy:** An Elite striker with setup/payoff; adjacent hits resolve individual Aspect matchups.

### Heliolith

- **Classification:** Elite
- **Asset ID / source:** `heliolith` · prompt #55
- **Theme / role:** Hovering golden prism enclosed by ivory stone plates and angular facets.
- **Combat identity:** Dedicated support Elite whose main threat is prolonging an encounter.
- **Suggested formation position:** Back
- **Primary Attribute:** Magic
- **Base attributes (draft):** Power 24 · Magic 61 · Focus 35 (**Total: 120**)
- **Base combat stats (draft):** Health 1,260 · Defence 58 · Speed 94
- **Basic Attack — Solar Shard [Targeting: single] [Ally Targeting: lowest-health-ally] [Scaling: Magic]:** Deals **115% Magic** damage to one enemy and restores Health to the living ally with the lowest current Health equal to **30% Magic**.
  - **Presentation:** Projectile · Radiant impact + Heal.
- **Ultimate — Heliostat Renewal [Targeting: all-allies] [Scaling: Magic]:** Restores Health to all living allies equal to **110% Magic** each. No enemy damage.
  - **Presentation:** Support · Heal.
- **Noteworthy:** Its Ultimate remains a support-only action; no resurrection or additional targeting rule.

### The Zenith Oculus

- **Classification:** Boss
- **Asset ID / source:** `zenith-oculus` · prompt #56
- **Theme / role:** Enormous golden eye-like sun core framed by ivory corona and six crystal-feather wings.
- **Combat identity:** Broad light pressure Boss with a controlled self-sustain passive.
- **Suggested formation position:** Dedicated Boss
- **Primary Attribute:** Focus
- **Base attributes (draft):** Power 35 · Magic 72 · Focus 88 (**Total: 195**)
- **Base combat stats (draft):** Health 5,300 · Defence 73 · Speed 101
- **Basic Attack — Zenith Ray [Targeting: single] [Scaling: Focus]:** Deals **150% Focus** damage to one enemy. Has a **60% chance** to apply Soulmarked for 1 Turn.
  - **Presentation:** Projectile · Radiant impact.
- **Ultimate — Crown of Daybreak [Targeting: all-enemies] [Scaling: Magic]:** Deals **115% Magic** damage to all enemies.
  - **Presentation:** Cast · Radiant area.
- **Passive — Radiant Reconstitution [Trigger: After completing its Ultimate (once per Ultimate)]:** Restores its own Health equal to **5% Max Health** while still alive. Cannot revive or trigger an additional action.
- **Noteworthy:** The heal occurs once regardless of how many targets were hit; avoid indefinite sustain through tuning.

# 4. Implementation notes and open decisions

- There are exactly 25 distinct enemies and five each per Aspect. Each Regular has one Basic Attack, each Elite has a Basic Attack and Ultimate, and each Boss has a Basic Attack, Ultimate and exactly one passive.
- All numerical values are approved only as test fixtures until Combat Lab results are reviewed. The Boss stats and passives are especially provisional. No final spawn rates, chapter enemy compositions, progression curves, reward tables or unlock rules are specified.
- Boss passives now use explicit conditions and event triggers in the shared resolver. They do not consume actions or gauge. Regression tests cover one-time triggers, per-hit mitigation, fixed True Damage, no revival on lethal hits, Ultimate recovery, and deterministic outcomes.
- The documented hero roster remains canonical and untouched; use shared combat skills, scaling, targeting and status definitions rather than duplicating the resolver or altering the 25 hero kits.
- Implementation status: the structured test definitions in src/game/data/enemyRoster.js, shared resolver and Combat Lab selection are connected. Remaining: import supplied sprites via the existing Asset Catalogue, balance stats and passives, author campaign waves and implement rotating Boss challenges, dedicated HUDs and Bestiary using existing components.
- [Enemy roster questionnaire](enemy-roster-questionnaire.md) records all 21 confirmed answers. Numerical and content-authoring choices remain open as noted.


## 5. Initial Combat Lab baseline

50 deterministic battles per Boss (seed 42 through 91, maximum 500 actions), at level 1 with all team modifiers at 100%. The fixed player lineup is Tessa, Neri, Pip, Nox and Lumi (one C-rank hero from each Aspect in formation order). These are isolated matchups with no upgrades, equipment, companions or escorts; they are not final difficulty tiers.

| Standalone Boss | Player victories | Player defeats | Mean actions |
|---|---:|---:|---:|
| The Elder Wildwood | 50/50 | 0/50 | 149.1 |
| The Tidevault Kraken | 23/50 | 27/50 | 155.5 |
| The Iron Foundry | 50/50 | 0/50 | 138.0 |
| The Unbound Gate | 50/50 | 0/50 | 116.3 |
| The Zenith Oculus | 3/50 | 47/50 | 169.0 |

No draws or action limits. The same test lineup clears three Bosses consistently, but struggles particularly against Zenith Oculus. This highlights the need for tuning across multiple player Aspects, formation compositions and levels; it does not establish a universal difficulty ranking. Keep kit values unchanged until broader balancing.
