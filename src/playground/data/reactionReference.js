import { REACTION_NAMES } from '../../game/combat/combatEngine.js'
import { demoArchiveEntries } from './demoArchiveEntries.js'

// Reference-only descriptions of the existing combat resolver. The trigger
// pairs and names are sourced from the resolver, not from a separate table.
const effectDescriptions = {
  Mirebloom: 'Deals additional 100% damage using the triggering skill’s scaling attribute.',
  Rootbreaker: 'Removes shield equal to up to 25% of the target’s Max Health.',
  Nightbloom: 'Reduces the target’s Critical Rate by 15 percentage points for 1 Turn.',
  Soulbloom: 'Cleanses one negative status from the triggering unit.',
  Corrosion: 'Reduces the target’s damage dealt by 20% for 1 Turn.',
  'Black Tide': 'Removes one positive buff from the target.',
  Soultide: 'For 1 Turn, damage dealt by the triggering unit to this target grants a shield equal to 10% of damage dealt.',
  Overdrive: 'Grants the triggering unit 25 Ultimate gauge.',
  Soulforge: 'Increases the triggering unit’s Defence by 20% for 1 Turn.',
  Eclipse: 'Copies one positive buff from the target to the triggering unit.',
  Splinterburst: 'Deals additional 125% damage using the triggering skill’s scaling attribute, ignoring 25% of Defence.',
  'Breaker Wave': 'Deals 60% damage to all living enemies using the triggering skill’s scaling attribute.',
  Shatterpoint: 'Removes up to 30 Ultimate gauge from the target, if it has a gauge.',
  Nullstrike: 'Prevents the target from receiving buffs for 1 Turn.',
  'Last Rite': 'Heals the living ally with the lowest current Health by 20% of the triggering skill’s scaling attribute.',
  'Verdant Renewal': 'Restores 10% of the triggering unit’s Max Health.',
  'Rising Tide': 'Increases the triggering unit’s Speed by 25% for 1 Turn.',
  'Reinforced Circuit': 'Grants the triggering unit a shield equal to 10% of its Max Health.',
  'Veil Alignment': 'Increases the triggering unit’s Effect Accuracy by 10 percentage points for 1 Turn.',
  "Dawn's Favor": 'Grants a 10 percentage point life-leech bonus for 1 Turn; currently applied when damaging Soulmarked targets.',
  Hemorrhage: demoArchiveEntries.statuses.find(entry => entry.name === 'Hemorrhage').description,
}
export const reactionReference = Object.entries(REACTION_NAMES).map(([pair, name]) => ({
  id: 'reaction-' + pair.toLowerCase().replace('+', '-'),
  name,
  metadata: pair.split('+').join(' + '),
  description: effectDescriptions[name],
  sprite: 'status-icons:' + name,
  discovered: true,
}))
