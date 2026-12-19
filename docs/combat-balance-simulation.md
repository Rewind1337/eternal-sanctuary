# First-Pass Combat Damage Simulation

> **Purpose:** Compare enemy-targeting patterns and first-pass coefficients across enemy team sizes and formations. This is a controlled balance model, not final tuning. Patterns without current hero examples are included as probes so the supported vocabulary is exercised before the combat engine is built.

Reproducible helper: [`scripts/combat-balance-simulation.mjs`](../scripts/combat-balance-simulation.mjs). Run it from the repository root:

```bash
node scripts/combat-balance-simulation.mjs
```

## 1. Baseline assumptions

Every sample uses the same normalized combat conditions:

- Acting hero's scaling stat: **100**.
- Enemy Defence: **50** for every target.
- Aspect matchup: **Neutral (100%)**.
- Critical hits: disabled.
- Status bonuses, reactions, shields, damage reduction, target deaths and overkill: excluded.
- All enemies have enough Health to receive the full simulated damage.
- Damage after Defence is calculated using the currently selected formula:

`Damage = Scaling Stat × Coefficient / 100 × (100 / (100 + 50))`

The Defence multiplier is **0.6667**. Values below are normalized damage after Defence, not literal final hero damage. The normalization makes coefficient and target-count relationships directly comparable. A real battle will vary with scaling stats, Defence, Aspects, critical hits and status conditions.

**Frontline rule used:** ordinary enemy patterns select from the living Front Row while at least one Front Row enemy remains. A skill can explicitly set `bypassFrontline` to include the Back Row. Adjacent attacks require an eligible primary target but may hit adjacent enemies in either row. Bounce attacks require an eligible first target; subsequent bounces may reach any other living enemy.

## 2. Skill samples and unused pattern probes

| Pattern | Sample | Coefficients / assumptions |
|---|---|---|
| `single` | Tessa — Seedshot | 110% |
| `lowest-health` | Sable — Quiet Cut | 135% |
| `random-one` | Maelis — Current Lash | 145% |
| `random-two` | Maren — Deep Current | 130% per target |
| `random-two` | Ilyra — Margin of Erasure | 105% per target |
| `random-three` | Unused-pattern probe | 100% per target; `bypassFrontline=true` |
| `random-four` | Unused-pattern probe | 90% per target; `bypassFrontline=true` |
| `adjacent` | Dax — Furnace Slam | 100% primary, 60% per adjacent target |
| `bounce-one` | Unused-pattern probe | 160% to one target |
| `bounce-two` | Unused-pattern probe | 160% → 110% to up to two targets |
| `bounce-three` | Rook — Saltwind Execution | 160% → 110% → 75% |
| `two-hit-single` | Unused-pattern probe | 2 × 82.5% (165% total) |
| `three-hit-single` | Pip — Springloaded Strike | 3 × 55% (165% total) |
| `all-enemies` | Neri — Pocket Tide | 85% per enemy |
| `all-enemies` | S-rank AoE reference | 100% per enemy |
| `all-enemies` | Vexa — Copper Hound Barrage | 105% per enemy |
| `two-hit-all-enemies` | Unused-pattern probe | 2 × 50% per enemy (100% total) |
| `three-hit-all-enemies` | Unused-pattern probe | 3 × 33⅓% per enemy (100% total) |

The unused-pattern coefficients are deliberately illustrative, not recommendations for future heroes. The random-three and random-four probes bypass the Front Row specifically to demonstrate what those patterns can reach when a skill is configured to pierce the frontline. The pattern itself does not automatically bypass protection.

The ally-side patterns `all-allies`, `random-ally` and `self` are not damaging enemy patterns, so they are excluded from this damage table. They are defined in the shared pattern catalogue and resolve ally support automatically.

## 3. Team-size comparison

Compact formations fill positions in this order:

| Enemy count | Occupied positions |
|---:|---|
| 1 | F1 |
| 2 | F1, F2 |
| 3 | F1, F2, B2 |
| 4 | F1, F2, B1, B2 |
| 5 | F1, F2, B1, B2, B3 |

**Total normalized damage after Defence:**

| Skill / pattern | 1 enemy | 2 enemies | 3 enemies | 4 enemies | 5 enemies |
|---|---:|---:|---:|---:|---:|
| Tessa — single (110%) | 73.3 | 73.3 | 73.3 | 73.3 | 73.3 |
| Sable — lowest-health (135%) | 90.0 | 90.0 | 90.0 | 90.0 | 90.0 |
| Solenne — single (165%) | 110.0 | 110.0 | 110.0 | 110.0 | 110.0 |
| Maelis — random-one (145%) | 96.7 | 96.7 | 96.7 | 96.7 | 96.7 |
| Maren — random-two (130%) | 86.7 | 173.3 | 173.3 | 173.3 | 173.3 |
| Ilyra — random-two (105%) | 70.0 | 140.0 | 140.0 | 140.0 | 140.0 |
| Probe — random-three (100%, bypass) | 66.7 | 133.3 | 200.0 | 200.0 | 200.0 |
| Probe — random-four (90%, bypass) | 60.0 | 120.0 | 180.0 | 240.0 | 240.0 |
| Dax — adjacent (100% + 60%) | 66.7 | 106.7 | 146.7 | 186.7 | 186.7 |
| Probe — bounce-one (160%) | 106.7 | 106.7 | 106.7 | 106.7 | 106.7 |
| Probe — bounce-two (160% + 110%) | 106.7 | 180.0 | 180.0 | 180.0 | 180.0 |
| Rook — bounce-three (160% + 110% + 75%) | 106.7 | 180.0 | 230.0 | 230.0 | 230.0 |
| Pip — three-hit-single (3 × 55%) | 110.0 | 110.0 | 110.0 | 110.0 | 110.0 |
| Probe — two-hit-single (2 × 82.5%) | 110.0 | 110.0 | 110.0 | 110.0 | 110.0 |
| Neri — all-enemies (85%) | 56.7 | 113.3 | 170.0 | 226.7 | 283.3 |
| S-rank AoE baseline (100%) | 66.7 | 133.3 | 200.0 | 266.7 | 333.3 |
| Vexa — all-enemies (105%) | 70.0 | 140.0 | 210.0 | 280.0 | 350.0 |
| Probe — two-hit-all-enemies (2 × 50%) | 66.7 | 133.3 | 200.0 | 266.7 | 333.3 |
| Probe — three-hit-all-enemies (3 × 33⅓%) | 66.7 | 133.3 | 200.0 | 266.7 | 333.3 |

These are aggregate totals. Per-target results are useful too: Tessa deals 73.3 to one enemy; Solenne deals 110.0; Maren deals 86.7 to each of up to two selected enemies; Dax deals 66.7 to the primary and 40.0 to each adjacent enemy; and Rook deals 106.7, 73.3 and 50.0 to her first, second and third targets.

## 4. Same team size, different formation

Two formations with the same enemy count can produce different results because the Front Row determines eligibility and the adjacency graph determines secondary targets.

| Formation | Occupied positions |
|---|---|
| 3 enemies — compact | F1, F2, B2 |
| 3 enemies — spread | F1, B1, B3 |
| 4 enemies — compact | F1, F2, B1, B2 |
| 4 enemies — spread | F1, F2, B1, B3 |

**Total normalized damage after Defence:**

| Skill / pattern | 3 compact | 3 spread | 4 compact | 4 spread |
|---|---:|---:|---:|---:|
| Maren — random-two (130%) | 173.3 | 86.7 | 173.3 | 173.3 |
| Ilyra — random-two (105%) | 140.0 | 70.0 | 140.0 | 140.0 |
| Probe — random-three (100%, bypass) | 200.0 | 200.0 | 200.0 | 200.0 |
| Probe — random-four (90%, bypass) | 180.0 | 180.0 | 240.0 | 240.0 |
| Dax — adjacent (100% + 60%) | 146.7 | 106.7 | 186.7 | 146.7 |
| Rook — bounce-three | 230.0 | 230.0 | 230.0 | 230.0 |
| S-rank AoE baseline (100%) | 200.0 | 200.0 | 266.7 | 266.7 |

### Findings

1. **Random target count is constrained by frontline protection.** In the three-enemy spread formation, only F1 is in the Front Row. Maren and Ilyra therefore hit one enemy rather than two. Random-three and random-four can reach the requested number only when `bypassFrontline=true` or enough eligible Front Row enemies exist. Keep frontline bypass as an explicit per-skill rule; do not make it automatic for every random skill.
2. **Adjacent attacks reward clustering.** Dax hits two enemies in the two-enemy formation, three in the compact three-enemy formation but only two in the spread formation. With four enemies, he hits four in the compact layout and three in the spread layout. His autoplay must choose the legal primary target that maximizes aggregate value.
3. **Bounce has capped group scaling.** Rook's chain reaches 345% total coefficient across at most three enemies. It is effective against groups of two or three, but its total stops growing after the third target.
4. **AoE scales with the whole enemy team.** At the 100% baseline, AoE reaches 200 normalized damage against three enemies, 266.7 against four and 333.3 against five. It overtakes Rook's 345% coefficient chain once four enemies are present, after Defence.
5. **Hit count alone does not increase damage.** A 165% single-target action deals the same normalized total whether expressed as 2 × 82.5% or 3 × 55% when every hit receives identical conditions and no shields, deaths, reactions or per-hit effects intervene. Likewise, 2 × 50% AoE and 3 × 33⅓% AoE match one 100% hit per enemy. Multi-hit patterns become mechanically distinct when shields, per-hit triggers, reactions, damage caps, target deaths or overkill are modelled.

## 5. Interpretation and next balance pass

The baseline supports distinct niches: single-target attacks concentrate damage; random groups spread it to a controlled number of enemies; adjacent attacks punish clustered formations; bounce attacks distribute a declining sequence across a few enemies; and AoE grows with the full enemy count. No pattern wins in every encounter.

**Recommendation:** Keep the existing roster coefficients unchanged for now. This first-pass model does not reveal an immediate coefficient that requires a nerf or buff. Preserve the explicit `bypassFrontline` flag and test Maren/Ilyra with and without it before deciding whether their random-two skills should reach the Back Row.

The next simulation pass should add enemy-specific Health, Defence and Aspects, real hero stats, overkill, shields, critical hits, status bonuses and reactions. That is where the multi-hit and per-target patterns can begin to diverge beyond simple coefficient totals.
