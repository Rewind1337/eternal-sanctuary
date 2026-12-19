# Eternal Sanctuary — Combat Balance Baseline

This is a repeatable comparison of five existing roster skills against different enemy formations and 1-, 3- and 5-unit team sizes.

## Method

The script scripts/combat-balance-simulation.js runs the real combat engine with five actual skills:

| Pattern being tested | Reference skill | Target definition |
|---|---|---|
| Single target | Sable — Veil Crossing (Ultimate) | Lowest-Health enemy |
| Two targets | Ilyra — Margin of Erasure (Basic) | Random two, one hit each |
| Adjacent | Dax — Furnace Slam (Ultimate) | Primary target plus all adjacent enemies |
| Bounce | Rook — [roster Ultimate] | Three distinct sequential targets at 160% / 110% / 75% Focus |
| All enemies | Neri — [roster Ultimate] | One hit against all living enemies |

The comparison uses normalized attacker attributes (100 Power, Magic and Focus), Neutral Aspect, 0% Critical Rate, and identical Neutral enemies with 1,000,000 Health and 50 Defence. A deterministic random value prevents critical hits and makes Ilyra's 60% status application fail, keeping the comparison focused on direct damage.

The enemy formations are:

- One Front: F1.
- Front Pair: F1, F2.
- One Front + 3 Back: F1, B1, B2, B3.
- Full Formation: F1, F2, B1, B2, B3.
- Back Row Only: B1, B2, B3.

For each pattern / formation combination, the script runs 1-, 3- and 5-unit test teams. Every identical test actor gets exactly one action. This isolates the number of skill applications from the still-undecided Speed curve and enemy AI. These duplicate test actors are a measurement fixture, not a claim that duplicate heroes can be fielded in a real team.

## Generated result table

Run npm run simulate:combat to produce the full Markdown comparison table. GitHub Actions also executes the script on pushes and pull requests.

## How to read the results

- Damage / action estimates the output of one skill use against the stated formation.
- Team total is the sum of one action from each test actor in that team-size fixture.
- Targets / action is the average number of enemy units affected by one skill use.
- Individual damage instances are rounded using the same final rounding step as the combat engine.

This is not a campaign balance result. Enemy base stats, enemy formations and skill kits, player stat growth, equipment, Aspects in actual stages, and final targeting AI are not yet authored. The comparison should be rerun when those inputs become available.
