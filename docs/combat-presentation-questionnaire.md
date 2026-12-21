# Combat presentation and remaining integration questions

The questionnaire was answered on 2026-12-21. The original questions are retained for context; see the approved answers below. The existing headless resolver and canonical hero roster remain independent from visual timing. Existing generated sprites should be reused.

## Skill-specific animation
1. Melee attacks: short lunge toward target, travel fully to the target, or stay in formation (slash only)?
2. Ranged attacks: show the existing projectile moving from source to target, show only impact, or choose per skill?
3. Spell and area attacks: centered on each affected target, one area effect over the affected formation, or per skill?
4. Multi-target attacks: simultaneous projectile / impact, staggered in targeting order, or alternating by skill pattern? Bounces should be visually distinct from random-two targeting.
5. Multi-hit attacks: a separate small impact / actual damage number per hit, or one summed number?
6. Ultimate presentation: use the same pose with a more prominent effect, brief cinematic highlight, or skill-specific additional assets later?
7. Effect selection: choose physical vs Aspect visuals from skill damage type, with presentation-only overrides for individual skills? Or always use the source's Aspect?
8. When should damage numbers, Health and hurt poses update: at visual impact (recommended), instantly at action start, or when the entire skill finishes? Engine and RNG order must not depend on visual playback.
9. Reaction and status visuals: use existing themed impact / buff / debuff art first, or design a dedicated effect per reaction after rules are settled?
10. Speed and reduced motion: scale all timings for 2× and remove travel / flashes in reduced-motion mode while retaining readable feedback?

## Remaining assets / rules
11. Companions: sixth battlefield slot, passive off-field support, or no combat participation until the full system is designed? If active, use independent Speed queue, hero-triggered actions or periodic abilities? No new companion stat/ability rules are currently approved.
12. Hero fragments: keep composed Aspect layers + hero portraits as the final visual, or replace with individual hero-specific art later? Existing layers cover all 25.
13. Expedition bonuses: chance per expedition or per individual material, fixed bonus quantity or range? Which rewards are guaranteed vs bonus? Collection popup should show each obtained resource.
14. Dupe summon fragment quantities: a fixed number for all heroes, by original rarity, or by current promoted rank? Provide exact quantities when ready.
15. Confirm current companion artwork labels in game-design.md, or supply the already-approved proper names if they exist outside the document. Do not invent replacements.

No new artwork or roster changes are needed to begin implementation of the presentation sequencing. All options can be changed independently of the deterministic combat resolver.

## Approved answers — 2026-12-21

1. Short melee lunge towards the target.
2. Ranged projectile travels from attacker to target.
3. Individual AoE effects on each affected target.
4. Simultaneous AoE impacts, sequential bounces.
5. Separate hit effects and damage numbers per hit.
6. Dedicated Ultimate pose artwork later.
7. Choose the visual effect family by the skill's physical / Aspect / support presentation, with individual skill overrides. This is presentation metadata: the approved damage calculation has no Physical/Elemental type.
8. Health, damage numbers and hurt pose update on impact.
9. Dedicated effects for every reaction later.
10. Scale timings with battle speed; simplify reduced-motion playback.
11. Defer companion combat until its rules are designed.
12. Keep existing Aspect borders, backgrounds and hero portraits for fragments.
13. One bonus roll per expedition.
14. Duplicate fragment counts based on original hero rank.

No other decisions were supplied. Companion proper names beyond the documented art labels, exact reward amounts, expedition bonus chances/package contents, and per-rank shard quantities remain open.
