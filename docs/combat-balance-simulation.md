# First-Pass Combat Damage Simulation

> **Purpose:** Compare the current roster's targeting patterns and first-pass coefficients before implementing the combat engine. This is a controlled balance model, not final tuning.

Reproducible helper: [`scripts/combat-balance-simulation.mjs`](../scripts/combat-balance-simulation.mjs). Run it from the repository root with:

```bash
node scripts/combat-balance-simulation.mjs
```

## 1. Baseline assumptions

To isolate targeting and coefficients, every skill is evaluated under the same conditions:

- Scaling stat: **100** for the acting hero, regardless of whether the skill scales with Power, Magic or Focus.
- Enemy Defence: **50** for every target.
- Aspect matchup: **Neutral (100%)**.
- Critical hits: disabled.
- Status bonuses, reactions, shields, damage reduction, enemy deaths and overkill: excluded.
- All enemies have enough Health to receive the full simulated damage.

The selected Defence formula gives:

`Damage = Coefficient Total × (100 / (100 + 50)) = Coefficient Total × 0.6667`

Values below are therefore normalized damage after Defence, not literal final hero damage. The normalization makes the coefficient relationships directly comparable. A real battle will vary with scaling stats, Defence, Aspect matchups, critical hits and status conditions.

## 2. Current skill samples

The simulation uses actual first-pass roster values:

| Pattern | Skill sample | Coefficients |
|---|---|---:|
| Single target | Tessa — Seedshot | 110% |
| Single target, higher-rank comparison | Solenne — First Radiance | 165% |
| Random one | Maelis — Current Lash | 145% |
| Two random | Maren — Deep Current | 130% per target |
| Two random | Ilyra — Margin of Erasure | 105% per target |
| Adjacent | Dax — Furnace Slam | 100% primary, 60% per adjacent target |
| Sequential bounce | Rook — Saltwind Execution | 160% → 110% → 75% |
| All enemies | Neri — Pocket Tide | 85% per enemy |
| All enemies | S-rank reference | 100% per enemy |
| All enemies | Vexa — Copper Hound Barrage | 105% per enemy |

Rook's Soaked bonus (+25% per affected target), Maren's Rooted bonus (+15%), and the conditional bonuses on other AoE Ultimates are intentionally not included in the baseline.

## 3. Compact formations: one to five enemies

The compact formations fill positions in this order:

| Enemy count | Occupied positions |
|---:|---|
| 1 | F1 |
| 2 | F1, F2 |
| 3 | F1, F2, B2 |
| 4 | F1, F2, B1, B2 |
| 5 | F1, F2, B1, B2, B3 |

The ordinary frontline rule is applied: while F1 or F2 has a living unit, ordinary, random and lowest-Health targeting can select only from living Front Row units, unless the skill has an explicit bypass. For Dax, the primary target must be eligible, but the adjacent units hit can be in either row. Dax's autoplay is assumed to choose the legal primary target with the highest total coefficient. Rook's first target must be eligible; the skill text's later bounces may hit any other living enemy.

**Total normalized damage after Defence:**

| Skill | 1 enemy | 2 enemies | 3 enemies | 4 enemies | 5 enemies |
|---|---:|---:|---:|---:|---:|
| Tessa — single (110%) | 73.3 | 73.3 | 73.3 | 73.3 | 73.3 |
| Solenne — single (165%) | 110.0 | 110.0 | 110.0 | 110.0 | 110.0 |
| Maelis — random one (145%) | 96.7 | 96.7 | 96.7 | 96.7 | 96.7 |
| Maren — two random (130%) | 86.7 | 173.3 | 173.3 | 173.3 | 173.3 |
| Ilyra — two random (105%) | 70.0 | 140.0 | 140.0 | 140.0 | 140.0 |
| Dax — adjacent (100% + 60%) | 66.7 | 106.7 | 146.7 | 186.7 | 186.7 |
| Rook — bounce (160/110/75%) | 106.7 | 180.0 | 230.0 | 230.0 | 230.0 |
| Neri — AoE (85%) | 56.7 | 113.3 | 170.0 | 226.7 | 283.3 |
| S-rank AoE baseline (100%) | 66.7 | 133.3 | 200.0 | 266.7 | 333.3 |
| Vexa — AoE (105%) | 70.0 | 140.0 | 210.0 | 280.0 | 350.0 |

### Per-target output

The aggregate table can obscure how much damage each individual enemy receives:

- Tessa's 110% single-target hit deals **73.3** to one enemy.
- Solenne's 165% single-target hit deals **110.0** to one enemy. The current S-rank single-target Basic Attack range of 165–175% therefore produces **110.0–116.7**.
- Maren deals **86.7 per selected enemy**; Ilyra deals **70.0 per selected enemy**.
- Dax deals **66.7** to the primary target and **40.0** to each adjacent target.
- Rook deals **106.7**, **73.3** and **50.0** to the first, second and third targets respectively.
- The 100% AoE reference deals **66.7 to every enemy**. Neri's 85% version deals 56.7 each; Vexa's 105% version deals 70.0 each.

## 4. Formation matters

Two formations with the same number of enemies can produce different results because the Front Row determines target eligibility and the adjacency graph determines Dax's secondary targets.

| Formation | Occupied positions |
|---|---|
| 3 enemies — compact | F1, F2, B2 |
| 3 enemies — spread | F1, B1, B3 |
| 4 enemies — compact | F1, F2, B1, B2 |
| 4 enemies — spread | F1, F2, B1, B3 |

**Total normalized damage after Defence:**

| Skill | 3 compact | 3 spread | 4 compact | 4 spread |
|---|---:|---:|---:|---:|
| Maren — two random | 173.3 | 86.7 | 173.3 | 173.3 |
| Ilyra — two random | 140.0 | 70.0 | 140.0 | 140.0 |
| Dax — adjacent | 146.7 | 106.7 | 186.7 | 146.7 |
| Rook — bounce | 230.0 | 230.0 | 230.0 | 230.0 |
| S-rank AoE baseline | 200.0 | 200.0 | 266.7 | 266.7 |

### Key finding: two-random is strongly affected by frontline eligibility

In the compact three-enemy formation, two Front Row units are alive, so Maren and Ilyra can hit two enemies. In the spread three-enemy formation, only F1 is occupied in the Front Row. Under the current default rule, their skills can select only that one eligible enemy, even though two other enemies are alive in the Back Row. Their total damage is therefore halved.

That may be intentional protection for the Back Row, but it makes a "two random enemies" attack function like a one-target attack in some formations. The target pattern and the frontline bypass rule should remain separate concepts. Consider giving Maren and/or Ilyra an explicit back-row-piercing target-rule flag if their fantasy is to strike across the enemy formation.

The same eligibility question applies to Maelis's random-one and the roster's lowest-Health skills: without an explicit bypass, they cannot reach a vulnerable Back Row enemy while a Front Row unit remains.

### Adjacent attacks reward formation clustering

Dax can hit:

- 1 enemy in a one-enemy formation.
- 2 enemies with two Front Row units.
- 3 enemies in the compact three-enemy formation, but only 2 in the spread three-enemy formation.
- 4 enemies in the compact four-enemy formation, but 3 in the spread four-enemy formation.
- 4 enemies in a full five-enemy formation. The current adjacency graph does not let either Front Row primary reach all five at once.

His best-case four-target result assumes the AI chooses F1 as the primary target in the compact four-enemy formation. Choosing F2 instead would hit only three enemies. The autoplay target-selection rule should therefore account for the number and value of adjacent enemies, rather than picking a primary target arbitrarily.

## 5. Interpretation

The first-pass results show a useful niche for each pattern:

1. **Single target:** steady concentrated damage. Higher-rank single-target attacks keep a meaningful per-target advantage.
2. **Two random:** strong against two eligible enemies, but currently sensitive to frontline placement. Its intended Back Row access needs an explicit decision.
3. **Adjacent:** a formation-punishing attack. Its output increases when enemies are positioned close together.
4. **Bounce:** strongest against small groups. It reaches 345% total coefficient across three targets, then stops scaling.
5. **AoE:** grows linearly with enemy count. At the 100% baseline it overtakes Rook's 345% bounce once there are four or more enemies.

No one pattern wins in every situation. That is the intended outcome: a single-target specialist, a two-target striker, a formation punisher, a bounce attacker and an AoE attacker should each have encounters where their kit is especially useful.

## 6. Recommended next adjustments

- **Keep the current baseline coefficients for now.** The comparison does not reveal an obvious coefficient that needs an immediate numerical nerf or buff.
- **Decide Back Row access per skill.** Add an explicit target-rule flag such as `bypassFrontline`; do not make all random or lowest-Health attacks bypass protection automatically. Maren and Ilyra are the clearest candidates to test with this flag enabled.
- **Make adjacent target selection formation-aware.** Dax's AI should choose the legal primary target that maximizes expected damage, accounting for target Defence and Aspect matchups once those are part of the simulation.
- **Run a second pass with conditions.** Add Aspect advantages/disadvantages, the Rooted/Soaked/Unravelled bonuses, Rook's Soaked damage bonus, status reactions, crits and shields. Those mechanics can materially change the relative results.
- **Then test realistic stats and enemy durability.** Replace the normalized scaling stat and identical enemies with actual hero stats, varied enemy Defence/Aspect/Health, and overkill handling.

The baseline simulation is a coefficient and targeting check only. It does not yet establish final combat balance.
