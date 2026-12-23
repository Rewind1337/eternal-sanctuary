const initialItems = [
  {id:'building-supplies',resourceKey:'buildingSupplies',name:'Building Supplies',category:'materials',sprite:'resources:building-supplies',description:'Shared construction material for building upgrades.',sources:'Campaign first clears'},
  { id:'equipment-alloy',resourceKey:'equipmentAlloy',name:'Equipment Alloy',category:'equipment',sprite:'resources:equipment-alloy',description:'Crafting, item leveling and rarity upgrades for weapons and armour.',sources:'Campaign and dismantling' },
  { id:'enchanted-fibre',resourceKey:'enchantedFibre',name:'Enchanted Fibre',category:'equipment',sprite:'resources:enchanted-fibre',description:'Crafting, item leveling and rarity upgrades for accessories and relics.',sources:'Campaign and dismantling' },
  { id: 'aether', resourceKey: 'aether', name: 'Aether', category: 'currency', sprite: 'resources:aether', description: 'The sanctuary’s main general-purpose currency.' },
  { id: 'starseal', resourceKey: 'starseal', name: 'Starseals', category: 'currency', sprite: 'resources:starseal', description: 'Rare cosmic seals containing a bound eclipse; the sanctuary’s premium currency. Earned through gameplay; Trading Post spending is planned.', sources: 'Daily and weekly completion milestones; achievement tiers' },
  { id: 'experience-wisp', resourceKey: 'experienceWisp', name: 'Experience Wisps', category: 'growth', sprite: 'resources:experience-wisp', description: 'Small hero experience items.', xp: 100 },
  { id: 'experience-tome', resourceKey: 'experienceTome', name: 'Experience Tomes', category: 'growth', sprite: 'resources:experience-tome', description: 'Medium hero experience items.', xp: 2500 },
  { id: 'experience-codex', resourceKey: 'experienceCodex', name: 'Experience Codices', category: 'growth', sprite: 'resources:experience-codex', description: 'Large hero experience items.', xp: 62500 },
  { id: 'tempering-dust', resourceKey: 'temperingDust', name: 'Tempering Dust', category: 'equipment', sprite: 'resources:tempering-dust', description: 'A material used for equipment improvement.' },
  { id: 'remembrance-sigil', resourceKey: 'remembranceSigil', name: 'Remembrance Sigils', category: 'currency', sprite: 'resources:remembrance-sigil', description: 'Currency obtained by converting Hero Shards at the Shrine.' },
  { id: 'hero-shard', resourceKey: 'heroShard', name: 'Hero Shards', category: 'growth', sprite: 'resources:hero-shard', description: 'Hero-specific fragments used for Rank Promotion and investment.' },
  { id: 'companion-feed', resourceKey: 'companionFeed', name: 'Companion Feed', category: 'growth', sprite: 'resources:companion-feed', description: 'A resource used to develop companions.' },
  { id: 'expedition-energy', resourceKey: 'expeditionEnergy', name: 'Expedition Energy', category: 'activity', sprite: 'resources:expedition-energy', description: 'Energy used to launch expeditions from the Harbour.' },
  { id: 'summon-token', resourceKey: 'summonToken', name: 'Summoning Scrolls', category: 'summoning', sprite: 'resources:summon-token', description: 'Used for regular summoning banners.' },
  { id: 'verdant-essence', resourceKey: 'verdantEssence', name: 'Verdant Essence', category: 'aspects', sprite: 'aspects:Verdant', description: 'A sample material associated with the Verdant Aspect.' },
  { id: 'tidal-essence', resourceKey: 'tidalEssence', name: 'Tidal Essence', category: 'aspects', sprite: 'aspects:Tidal', description: 'A sample material associated with the Tidal Aspect.' },
]

const extraItems = [
  ...['verdant','tidal','machine','hollow','radiant'].flatMap(aspect =>
    ['faint-'+aspect+'-shard','greater-'+aspect+'-shard',aspect+'-orb','greater-'+aspect+'-orb',aspect+'-heart'].map((id,i)=>({id,category:'aspects',tier:i+1,description:'Aspect-attuned breakthrough material.'}))),
  ...['power','magic','focus'].flatMap(attribute=>Array.from({length:4},(_,i)=>({id:attribute+'-skill-manual-vol-'+(i+1),category:'manuals',tier:i+1,description:'Skill upgrade manual.'}))),
  ...[2,3,4].map(tier=>({id:'tempering-dust-'+tier,category:'equipment',tier,description:'Equipment improvement material.'})),
  {id:'special-summoning-scroll',category:'summoning',tier:4,description:'Used for special summoning banners.'},
].map(item=>({...item,name:item.id.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()),sprite:'resources:'+item.id,resourceKey:item.id.replace(/-([a-z0-9])/g,(_,c)=>c.toUpperCase())}))


const sourceById = {aether:'Campaign battles, campaign idle rewards, Hero Hall production, quests and mailbox gifts','experience-wisp':'Laboratory production and activity rewards','remembrance-sigil':'Shrine conversion','hero-shard':'Duplicate summons, Shrine production and exchange','tempering-dust':'Forge production','summon-token':'Campaign first clears, Summoning Hall production and mailbox gifts', 'expedition-energy':'Automatic regeneration; Lighthouse workforce improves rate', 'companion-feed':'Spirit Sanctuary production', 'experience-tome':'Activity rewards and Laboratory production', 'experience-codex':'Activity rewards', 'special-summoning-scroll':'Special banner rewards; acquisition schedule pending'}
const useById={aether:'Hero development, equipment crafting and upgrades, building upgrades.',starseal:'Planned Trading Post purchases; prices and stock limits pending.', 'building-supplies':'Upgrade sanctuary buildings.', 'experience-wisp':'Grants 100 hero XP.', 'experience-tome':'Grants 2,500 hero XP.', 'experience-codex':'Grants 62,500 hero XP.', 'expedition-energy':'Dispatch Harbour expeditions.', 'summon-token':'Summon heroes on the regular banner.', 'tempering-dust':'Equipment enhancement and improvement.'}
export const resources = [...initialItems, ...extraItems].map(item=>({...item,sources:item.sources ?? sourceById[item.id] ?? (item.category === 'aspects' && item.tier ? 'Aspect material rewards; exact tables pending' : undefined),uses:useById[item.id] ?? (item.category==='manuals'?'Upgrade matching attribute hero skills; volume determines upgrade tier.':item.category==='aspects'&&item.tier?'Hero breakthroughs and progression requiring the matching Aspect and tier.':item.description)}))
export const getResource = key => resources.find(item => item.id === key || item.resourceKey === key)
export const resourceTier = item => item.tier ?? ({'experience-tome':2,'experience-codex':3,'summon-token':3,'remembrance-sigil':3}[item.id] ?? 1)
