# Eternal Sanctuary — Combat Engine Implementation

## Scope

The combat engine is a pure JavaScript system under `src/game/combat/`. It is deliberately separate from React and from the current `BattlePreview` presentation. Its first purpose is to make the documented combat rules executable and testable before the campaign UI is connected to real battles.

The current implementation contains:

- `heroSkillData.js`: structured Basic Attack and Ultimate effect definitions for all 25 roster heroes. It uses the existing roster data for names, scaling attributes and base target patterns, and keeps effect rules out of JSX.
- `combatEngine.js`: battle-state creation, continuous action scheduling, targeting, damage / healing / shields, gauge changes, status application, status reactions, turn-duration handling and battle-end detection.
- `tests/combat-engine.test.js`: regression coverage for roster coverage, damage and Aspect math, frontline targeting, sequential bounce targeting, all 21 reaction pairings, DoT timing, gauge effects, Soulmarked / Soultide interactions, support effects and battle completion.
- `scripts/combat-balance-simulation.js`: deterministic comparison of five real roster skill patterns against five controlled enemy formations and 1-, 3- and 5-unit teams. Run it with `npm run simulate:combat`.

## Public API

`createBattleState({ allies, enemies, baseActionInterval? })` creates a new battle. Both sides must contain at least one unit. Each unit can be supplied as a hero definition or as an object containing `hero`, `position`, optional current `health` / `shield` / `gauge`, optional `statuses`, and optional explicit `stats` or `skills`.

A hero object from the existing roster is enough for the player side:

```js
import { demoHeroes } from '../../playground/data/demoHeroes.js'
import { createBattleState, advanceBattle, simulateBattle } from './combatEngine.js'

const state = createBattleState({
  allies: [
    { hero: demoHeroes[0], position: 'F1' },
    { hero: demoHeroes[1], position: 'F2' },
  ],
  enemies: [
    {
      id: 'training-dummy',
      name: 'Training Dummy',
      position: 'F1',
      aspect: 'Tidal',
      stats: { power: 30, magic: 30, focus: 30, health: 1200, defence: 60, speed: 90 },
      skills: {
        basic: {
          name: 'Practice Strike',
          targetPattern: 'single',
          scaling: 'Power',
          damageCoefficients: [100],
        },
      },
    },
  ],
})

const nextState = advanceBattle(state)
const simulation = simulateBattle(state, { maximumActions: 500 })
```

Enemy units must be supplied with structured skills to act. A unit without a configured skill waits and reschedules; enemy skills and campaign enemy templates are not authored by this first implementation.

`advanceBattle(state, { rng? })` returns the next state after one unit action. Injecting `rng` makes random target selection, critical hits and status chances reproducible in tests. `simulateBattle(state, { rng?, maximumActions? })` advances until the battle ends or the action limit is reached.

The engine also exports `resolveEnemyTargets`, `getEffectiveStats`, the formation graph, Aspect matchup table and default action-interval constant for focused tests and later UI integration.

## Implemented combat behaviour

### Continuous action queue

Every living unit has its own `nextActionAt`. The engine repeatedly selects the unit with the earliest scheduled action, resolves that unit's turn and schedules its next action. There are no global rounds.

The Speed-to-delay formula is still open in the game design. The prototype therefore uses a configurable default interval:

`action delay = baseActionInterval ÷ effective Speed`

The default `baseActionInterval` is 10,000 virtual time units. Higher Speed therefore creates shorter delays and earlier first actions. When a Speed modifier is applied partway through a pending interval, the prototype rescales the remaining interval by the ratio of old to new effective Speed. This is a working simulation curve, not a final balance decision. Equal-time actions use stable unit insertion order as the tie-break.

Rooted reduces effective Speed by 10%; Rising Tide multiplies it by 1.25. A unit's status durations are counted in that unit's own actions, not global time.

### Target selection

The engine supports `single`, `lowest-health-enemy`, `random-one`, `random-two`, `random-three`, `random-four`, `adjacent`, `bounce-one`, `bounce-two`, `bounce-three`, `two-hit-single`, `three-hit-single`, `two-hit-all-enemies`, `three-hit-all-enemies` and `all-enemies`.

- Ordinary single / lowest-health / random enemy targeting is restricted to living Front Row units while any Front Row enemy remains.
- A skill can set `bypassFrontline` to opt out.
- `all-enemies` patterns hit every living enemy in either row.
- Adjacent skills choose an eligible primary target, then hit every living enemy in the documented adjacency graph, including adjacent Back Row units.
- Bounce skills choose their first target from the eligible set, then select distinct living enemies from the opposing team.
- Random target groups are chosen once at the beginning of the skill and never repeat a unit to fill missing slots.
- Ally effects resolve automatically as `all-allies`, `lowest-health-ally`, `random-ally` or `self`.

The exact role-based enemy priority rules remain open. The prototype's deterministic fallback for `single` is the first living eligible position in F1, F2, B1, B2, B3 order. `lowest-health-enemy` compares current absolute Health; ties use stable unit order.

### Damage, healing and shields

Direct damage uses:

`Base Damage = Scaling Stat × Coefficient ÷ 100`

`Final Damage = Base Damage × Aspect Multiplier × (100 ÷ (100 + Defence)) × Critical Multiplier × Other Modifiers`

Aspect multipliers are 1.50 for advantage, 1.00 for neutral and 0.75 for disadvantage. Defence is evaluated per target. The acting hero's Aspect is used against each target. Final damage is rounded to a whole number and applied to shield before Health.

Critical Rate and Critical Damage use each unit's configured values, defaulting to 10% and 150%. Healing and shields scale from their configured stat or Max Health and do not critically hit or use enemy Defence / Aspect multipliers.

The first 25 hero kits have explicit structured data for their current damage coefficients, hit patterns, status applications, conditional damage, healing, shields and support effects. Damage modifiers currently stack multiplicatively; exact stacking behaviour remains open for later balance work.

### Gauge and status effects

- Maximum Ultimate gauge: 100.
- Basic Attack: +25 gauge to its user.
- Receiving an enemy skill action: +10 gauge to each living unit hit, once per target per skill action.
- Jammed halves gauge gained from every source and does not remove existing gauge.
- An Ultimate fires automatically when the actor reaches its individual threshold and resets the gauge before the skill resolves.

The engine implements Rooted, Soaked, Jammed, Unravelled, Soulmarked and Bleed, plus the reaction-generated effects and Hemorrhage:

- Rooted: -10% effective Speed.
- Soaked: -10% effective Defence.
- Jammed: -50% gauge gain.
- Unravelled: -20 percentage points Effect Resistance.
- Soulmarked: attackers recover 10% of damage dealt to that target as Health.
- Bleed: at the start of the affected unit's turn, deals 10% Max Health as ordinary damage, bypassing shields and Aspect matchup / critical calculations but still using Defence and applicable damage-taken modifiers.
- Hemorrhage: at the start of the affected unit's turn, deals 10% Max Health directly to Health as True Damage, ignoring Defence, shields and other modifiers.

Chance-based status applications use `clamp(Base Chance + attacker Effect Accuracy − target Effect Resistance, 0, 100)`. Bleed applies whenever specified and never rolls. Existing statuses are snapshotted before skill damage; direct statuses are applied after all hits against a target, and reactions resolve immediately after successful application.

### Reactions

All 21 documented pairings are represented:

- Different Aspects: Mirebloom, Rootbreaker, Nightbloom, Soulbloom, Corrosion, Black Tide, Soultide, Overdrive, Soulforge and Eclipse.
- Aspect + Bleed: Splinterburst, Breaker Wave, Shatterpoint, Nullstrike and Last Rite.
- Same-Aspect repeats: Verdant Renewal, Rising Tide, Reinforced Circuit, Veil Alignment and Dawn's Favor.
- Bleed + Bleed: Hemorrhage.

Both triggering statuses are consumed. Reaction damage does not use Aspect matchup multipliers; it still uses Defence and applicable normal damage modifiers. Hemorrhage is the True Damage exception. Reaction-generated statuses are added without chaining into another reaction during the same status application.

## Explicit prototype assumptions

These choices make the engine runnable while preserving open design decisions:

1. The default action interval is 10,000 divided by effective Speed, configurable at battle creation. The final curve and time scale are not decided.
2. The default `single` target priority is formation order. More nuanced role / Aspect / threat priorities are not decided.
3. When a target already has multiple primary statuses, the first matching reaction in its status insertion order is selected for the incoming application. The intended selection rule for this edge case is not yet decided.
4. A status applied during an action does not lose a duration immediately at the end of that same action. It remains through the affected unit's next action and then decrements.
5. The prototype treats actual damage as the sum absorbed by shield and Health when calculating damage-based follow-up healing / leech.
6. Damage modifiers stack multiplicatively. Final stacking and ordering rules remain open.
7. Equal-time queue ties follow stable unit insertion order.
8. The engine is offline-only and does not yet include companion actions, team resonance, equipment-derived stats, promotion / skill upgrades, player target override or enemy-specific AI rules.

## Playable prototype integration

`battleSession.js` wraps the existing resolver without depending on React. It creates deterministic seeded action streams and advances a series of waves. It exposes the latest events and aggregates actual damage (Health plus shield damage, capped at what was absorbed), healing, shielding and reaction counts for the initial ally roster. It terminates a stalled wave after 500 actions without granting victory.

Harbour launches known stage formations with distinct temporary roster opponents and the player's saved owned formation, preserving empty formation slots. The five-opponent sandbox uses a single wave and never clears a campaign stage. Only confirming victory after all campaign waves saves a stage clear. BattlePreview plays resolver events with 1× / 2×, pause and single-phase step controls. Visual damage/critical/healing/shield numbers, status durations and the real contribution summary replace mock values. Sprite lookup uses imported attack and hurt poses for all 25 heroes, falling back to idle art when missing. Future side_ultimate art is optional and automatically selected when present. The presentation-only skill map assigns delivery and effect family to all 50 skills; per-hit animation beats consume actual logged events. The resolver is invoked once per action and the result is committed after final impact playback. The visual state starts from pre-action Health/shield, applies emitted deltas at impact and reconciles implicit status expiry/consumption and all values with the authoritative result on the final beat. Individual AoE impacts share a beat; multi-hits receive separate beats and bounces travel from the previous resolved target. Melee moves only the art while the HUD stays anchored. Turn-start damage is shown before the cast. Speed, pause, and reduced motion affect visual time, never RNG or action order.

Provisional transition: surviving heroes carry Health and Ultimate gauge; shields, statuses and action timing reset, and defeated allies stay defeated. All participants use canonical roster baseline stats, not level/equipment adjustments. Enemy encounters rotate through other heroes; boss slots do not yet have authored boss mechanics. The fixed seed makes test runs reproducible. Timing controls affect playback rather than mechanics.

## Not connected yet

- Final enemy encounters, Basic Attack-only regular monsters, boss kits, campaign balance, role-based targeting and any manual target override.
- Final Speed curve and wave shield / status carryover rules.
- Hero progression, companions, equipment and purchased enhancement / skill node effects.
- Fixed stage rewards, boss bonuses, hero experience and persistent battle history.
- Browser visual testing of travel, lunge, per-hit timing, positioning, pause and reduced-motion behavior; per-hero motion/visual tuning, dedicated Ultimate poses and all 21 reaction effects remain future artwork work.

`hero-roster.md` remains the canonical hero roster; this integration does not modify it.

## Balance comparison

The repeatable formation comparison and current measured results are documented in [Combat Balance Baseline](combat-balance-baseline.md). It uses the real coefficient and targeting definitions for Sable, Ilyra, Dax, Rook and Neri while normalizing their relevant scaling stats. Neutral, high-Health enemies with 50 Defence isolate targeting patterns and coefficients; this is not intended to represent campaign enemy balance.

## Combat lab

Open **Combat lab** in the Playground header. The lab uses the same headless session and roster data as the live campaign, with five independent positional slots per side (including empty slots). The same hero may appear on opposing teams, but not twice on one side. Independent 25–400% modifiers affect Health, the three scaling attributes together, Defence and Speed for testing only.

Run 1, 10, 50, 100 or 250 trials with a configurable unsigned seed and 1–1000 action cap. Each trial uses the next 32-bit seed; settings and seed determine reproducible results. A dedicated browser worker runs the simulation, reports progress, and can be terminated without modifying saved game data. Each trial is a single wave with base hero kits. Outcome counts distinguish wins, losses, draws and action-limit timeouts.

The results display mean actions and internal queue time (not real-world seconds), per-side damage, per-hero applied Health/shield damage, damage received, actual healing, shielding, action counts, critical-hit rate, reaction count and survival. Unattributed turn-start damage is reported separately rather than credited to an arbitrary hero. The first trial retains the complete event trace, filterable by action and event type; direct skill and calculated reaction damage events expose raw amount and actual multipliers before absorption/overkill. Other damage events still show applied damage. Pin a report to compare allied win-rate percentage points against a new setup; export JSON to retain the configuration, aggregated metrics and first trace.

These tools measure the prototype rules, not final balance. Role priorities, progression stats, companions, actual campaign enemy kits, and final wave rules remain open. No changes were made to the canonical hero roster or skill coefficients.
