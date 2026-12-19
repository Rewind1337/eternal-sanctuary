# Eternal Sanctuary — UI Playground Roadmap

The UI Playground is a visual development area for reusable React components and game screens.

## Current implementation

### Sanctuary Town View

- 2,500px-wide town world with fixed building marker coordinates.
- Viewport wider than or equal to 2,500px: the whole town is visible, centered and cannot pan.
- Viewport narrower than 2,500px: the town keeps its full world width and can pan horizontally.
- Edge panning begins within 100px of either viewport edge. Speed increases toward the edge and is capped at 520px per second.
- The nine buildings are represented by coloured CSS-gradient circles with labels below them.
- Locked buildings remain visible and show their broad unlock phase.
- The Mission Board is a smaller orb marker near the central plaza, using the same visual language as the building markers.
- A separate Missions HUD widget sits directly below the player profile and opens a placeholder Missions destination. Daily, weekly and achievement functionality remains unimplemented.
- Profile, currency, mailbox, events and settings widgets are layout placeholders.
- The landscape is currently one CSS-gradient background layer with simple CSS scenery. Replace that background layer with a single panorama image when artwork is available.

## Planned component areas

- Shared UI and foundations: typography, Aspect tokens, buttons, tabs, badges, cards, tooltips, modals, confirmations, notifications, reusable cards, and loading/empty/locked/error states.
- Sanctuary town: building focus, building modal shell, final background artwork and the responsive town HUD.
- Hero Hall: roster, filters, hero details, Overview / Skills / Training / Equipment tabs, levelling, breakthroughs, promotion, team formation, presets and showcase selection.
- Summoning Hall: banners, rates, guarantees, summon controls, results, first-copy acquisition and duplicate shard results.
- Forge / Armory: equipment inventory, slots, crafting, enhancement, refinement and dismantling.
- Conservatory: garden plots, plant selection, growth, harvesting, stock and hourly market prices.
- Harbour / Lighthouse: expeditions, assignments, campaign chapter map, stage details, The Endless Descent and Aspect Towers.
- Grand Archive: catalogue categories, entries, filters and future collection milestones.
- Alchemical Laboratory: recipes, conversion and selected passive resource production.
- Spirit Sanctuary: companion collection, discovery, hatching, details, levelling and abilities.
- Shrine: manual shard conversion, conversion preview and selected-hero shard shop.
- Mission Board: daily quests, weekly quests, achievements, progress and rewards.
- Combat: battlefield, formations, units, health, Ultimate gauges, status effects, speed controls, results and combat statistics.
- Account and meta progression: guided tutorial, Account Level, offline rewards, resource summaries and settings.
- Future online features: public profiles, friends, energy gifts, asynchronous Arena and leaderboards.

Only the Sanctuary Town View is being implemented in the current Playground pass. All other areas are roadmap entries, not functional screens.
