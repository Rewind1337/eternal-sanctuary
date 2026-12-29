export const artworkFeedback = Object.freeze([
 {id:'town-trading-post',label:'Trading Post exterior',building:'trading-post',town:true},
 {id:'trading-post',label:'Trading Post interior',building:'trading-post',tab:'Daily'},
 {id:'expeditions',label:'Harbour expedition artwork',building:'harbour',tab:'Expeditions'},
 {id:'training',label:'Hero training and enhancement',building:'hero-hall',tab:'Roster',detailTab:'Training'},
 {id:'ritual',label:'Summoning ritual',ritual:true},
 {id:'boss',label:'Verdant boss battlefield',boss:'Verdant'},
])
const heroStep=(id,label,detailTab,fixture={})=>({id,label,building:'hero-hall',tab:'Roster',detailTab,...fixture})
export const progressionFeedback=Object.freeze([
 artworkFeedback[1],artworkFeedback[2],heroStep('overview','Hero overview','Overview'),artworkFeedback[3],
 heroStep('mid-training','Mid-level training','Training',{level:60,breakthroughs:5,enhancements:[0,1]}),
 heroStep('promotion','Eligible promotion','Training',{funded:true}),
 heroStep('skills','Partially upgraded skills','Skills',{level:60,breakthroughs:5,basicSkillUpgrades:[0,1],ultimateSkillUpgrades:[0]}),
 heroStep('equipment','Equipment replacement','Equipment',{equipment:true}),artworkFeedback[4],artworkFeedback[5],
])
export const combatFeedback=Object.freeze([
 progressionFeedback[1],progressionFeedback[7],progressionFeedback[4],
 ...['Verdant','Tidal','Machine','Hollow','Radiant'].map(boss=>({id:'boss-'+boss.toLowerCase(),label:boss+' boss arena',boss})),
 ...[['formation','Normal 5v5 combat'],['targeting','Manual targeting'],['melee','Melee attack'],['ranged','Ranged attack'],['ultimate','Ultimate presentation'],['reaction','Aspect reaction'],['victory','Victory results'],['defeat','Defeat results']].map(([id,label])=>({id,label,combat:id}))
])
export const latestVisualFeedback=Object.freeze([
 progressionFeedback[1],progressionFeedback[7],progressionFeedback[4],progressionFeedback[5],progressionFeedback[6],progressionFeedback[0],artworkFeedback[4],
 combatFeedback[8],{id:'hollow-supports',label:'Hollow boss with supports',boss:'Hollow',bossSupports:true},combatFeedback[9],combatFeedback[10],
 combatFeedback[14],combatFeedback[15]
])
const shopStep=(id,label,tab,extra={})=>({id,label,building:'trading-post',tab,...extra})
export const tradingPostFeedback=Object.freeze([
 shopStep('shop-daily','Daily stock and locked offer','Daily'),
 shopStep('shop-weekly','Weekly materials','Weekly',{shopLevel:4,funded:true}),
 shopStep('shop-monthly','Monthly fragments','Monthly',{shopLevel:4,funded:true}),
 shopStep('shop-hero-selector','Monthly hero selector','Monthly',{shopLevel:4,funded:true,shopSelector:'shards-c'}),
 shopStep('shop-unaffordable','Unaffordable offers','Daily',{shopPoor:true}),
 shopStep('shop-sold-out','Sold-out daily offer','Daily',{shopSoldOut:true}),
 shopStep('shop-workspaces','Trading Post workspaces','Workspaces'),
 shopStep('shop-upgrade','Trading Post upgrade','Trading Post Upgrade'),
 shopStep('shop-breakthrough-selector','Weekly breakthrough selector','Weekly',{shopLevel:4,funded:true,shopSelector:'breakthrough'}),
 shopStep('shop-manual-selector','Weekly manual selector','Weekly',{shopLevel:4,funded:true,shopSelector:'manuals'}),
])
export const buildingLayoutFeedback=Object.freeze([
 ...[['hero-hall','Hero Hall','Roster'],['summoning-hall','Summoning Hall','Banners'],['forge','Forge',undefined],['conservatory','Conservatory','Garden'],['harbour','Harbour','Expeditions'],['lighthouse','Lighthouse',undefined],['grand-archive','Grand Archive','Catalogue'],['alchemical-laboratory','Alchemical Lab',undefined],['spirit-sanctuary','Companion House',undefined],['shrine','Shrine',undefined],['trading-post','Trading Post','Daily']].map(([building,label,tab])=>({id:'layout-'+building,label,building,tab}))
])
// Completed VT06.1: retained for regression checks, excluded from active review menu.
export const archivedHeroHallSuite=Object.freeze({
    "id": "vt06-1",
    "label": "VT06.1 — Hero Hall",
    "steps": [
      {
        "id": "vt06-1-1",
        "label": "Roster",
        "building": "hero-hall",
        "tab": "Roster"
      },
      {
        "id": "vt06-1-2",
        "label": "Teams (full roster)",
        "building": "hero-hall",
        "tab": "Teams",
        "allHeroes": true
      },
      {
        "id": "vt06-1-3",
        "label": "Workspaces (staffed, vacant and locked)",
        "building": "hero-hall",
        "tab": "Workspaces",
        "workspaceReview": true
      },
      {
        "id": "vt06-1-4",
        "label": "Hero Hall Upgrade",
        "building": "hero-hall",
        "tab": "Hero Hall Upgrade"
      },
      {
        "id": "vt06-1-overview",
        "label": "Hero Overview",
        "building": "hero-hall",
        "tab": "Roster",
        "detailTab": "Overview"
      },
      {
        "id": "vt06-1-skills",
        "label": "Hero Skills (mixed node states)",
        "building": "hero-hall",
        "tab": "Roster",
        "detailTab": "Skills",
        "level": 60,
        "breakthroughs": 5,
        "basicSkillUpgrades": [0],
        "ultimateSkillUpgrades": [0,1]
      },
      {
        "id": "vt06-1-training",
        "label": "Hero Training",
        "building": "hero-hall",
        "tab": "Roster",
        "detailTab": "Training"
      },
      {
        "id": "vt06-1-equipment",
        "label": "Hero Equipment (mixed slots)",
        "building": "hero-hall",
        "tab": "Roster",
        "detailTab": "Equipment",
        "equipped": true
      },
      {
        "id": "vt06-1-mailbox",
        "label": "Mailbox backdrop and gift",
        "mailbox": true
      }
    ]
  })
const buildingVisualSuites=Object.freeze([
  {
    "id": "vt06-2",
    "label": "VT06.2 — Summoning Hall",
    "steps": [
      {
        "id": "vt06-2-1",
        "label": "Banners",
        "building": "summoning-hall",
        "tab": "Banners",
        "summonReview": true
      },
      {
        "id": "vt06-2-2",
        "label": "History",
        "building": "summoning-hall",
        "tab": "History",
        "summonReview": true
      },
      {
        "id": "vt06-2-3",
        "label": "Rates",
        "building": "summoning-hall",
        "tab": "Rates",
        "summonReview": true
      },
      {
        "id": "vt06-2-4",
        "label": "Workspaces",
        "building": "summoning-hall",
        "tab": "Workspaces"
      },
      {
        "id": "vt06-2-5",
        "label": "Summoning Hall Upgrade",
        "building": "summoning-hall",
        "tab": "Summoning Hall Upgrade"
      },
      {
        "id": "vt06-2-final-batch",
        "label": "Banners (four introductory pulls remaining)",
        "building": "summoning-hall",
        "tab": "Banners",
        "summonReview": true,
        "summonCount": 21
      },
      {
        "id": "vt06-2-permanent",
        "label": "Banners (permanent, S pity 100)",
        "building": "summoning-hall",
        "tab": "Banners",
        "summonReview": true,
        "summonCount": 25
      }
    ]
  },
  {
    "id": "vt06-3",
    "label": "VT06.3 — Forge / Armory",
    "steps": [
      {
        "id": "vt06-3-1",
        "label": "Inventory",
        "building": "forge",
        "tab": "Inventory",
        "forgeReview": true
      },
      {
        "id": "vt06-3-2",
        "label": "Crafting",
        "building": "forge",
        "tab": "Crafting",
        "forgeReview": true
      },
      {
        "id": "vt06-3-3",
        "label": "Enhancement",
        "building": "forge",
        "tab": "Enhancement",
        "forgeReview": true
      },
      {
        "id": "vt06-3-4",
        "label": "Rarity Upgrade",
        "building": "forge",
        "tab": "Rarity Upgrade",
        "forgeReview": true
      },
      {
        "id": "vt06-3-5",
        "label": "Salvage",
        "building": "forge",
        "tab": "Salvage",
        "forgeReview": true
      },
      {
        "id": "vt06-3-6",
        "label": "Workspaces",
        "building": "forge",
        "tab": "Workspaces",
        "forgeReview": true,
        "forgeWorkspaceReview": true
      },
      {
        "id": "vt06-3-7",
        "label": "Forge / Armory Upgrade",
        "building": "forge",
        "tab": "Forge / Armory Upgrade",
        "forgeReview": true
      }
    ]
  },
  {
    "id": "vt06-4",
    "label": "VT06.4 — Conservatory",
    "steps": [
      {
        "id": "vt06-4-1",
        "label": "Garden",
        "building": "conservatory",
        "tab": "Garden",
        "conservatoryReview": true
      },
      {
        "id": "vt06-4-2",
        "label": "Market",
        "building": "conservatory",
        "tab": "Market",
        "conservatoryReview": true
      },
      {
        "id": "vt06-4-3",
        "label": "Stock",
        "building": "conservatory",
        "tab": "Stock",
        "conservatoryReview": true
      },
      {
        "id": "vt06-4-4",
        "label": "Workspaces",
        "building": "conservatory",
        "tab": "Workspaces",
        "conservatoryReview": true
      },
      {
        "id": "vt06-4-5",
        "label": "Conservatory Upgrade",
        "building": "conservatory",
        "tab": "Conservatory Upgrade",
        "conservatoryReview": true,
        "conservatoryUpgradeReview": true
      }
    ]
  },
  {
    "id": "vt06-5",
    "label": "VT06.5 — Harbour",
    "steps": [
      {
        "id": "vt06-5-1",
        "label": "Campaign",
        "building": "harbour",
        "tab": "Campaign",
        "harbourReview": true
      },
      {
        "id": "vt06-5-2",
        "label": "Expeditions",
        "building": "harbour",
        "tab": "Expeditions",
        "harbourReview": true
      },
      {
        "id": "vt06-5-3",
        "label": "Boss Challenges",
        "building": "harbour",
        "tab": "Boss Challenges",
        "harbourReview": true
      },
      {
        "id": "vt06-5-4",
        "label": "Endless Descent",
        "building": "harbour",
        "tab": "Endless Descent",
        "harbourReview": true
      },
      {
        "id": "vt06-5-5",
        "label": "Aspect Towers",
        "building": "harbour",
        "tab": "Aspect Towers",
        "harbourReview": true
      },
      {
        "id": "vt06-5-6",
        "label": "Events",
        "building": "harbour",
        "tab": "Events",
        "harbourReview": true
      },
      {
        "id": "vt06-5-7",
        "label": "Workspaces",
        "building": "harbour",
        "tab": "Workspaces",
        "harbourReview": true
      },
      {
        "id": "vt06-5-8",
        "label": "Harbour Upgrade",
        "building": "harbour",
        "tab": "Harbour Upgrade",
        "harbourReview": true
      }
    ]
  },
  {
    "id": "vt06-6",
    "label": "VT06.6 — Lighthouse",
    "steps": [
      {
        "id": "vt06-6-1",
        "label": "Beacon",
        "building": "lighthouse",
        "tab": "Beacon",
        "lighthouseReview": true
      },
      {
        "id": "vt06-6-2",
        "label": "Records",
        "building": "lighthouse",
        "tab": "Records",
        "lighthouseReview": true
      },
      {
        "id": "vt06-6-3",
        "label": "Workspaces",
        "building": "lighthouse",
        "tab": "Workspaces",
        "lighthouseReview": true
      },
      {
        "id": "vt06-6-4",
        "label": "Lighthouse Upgrade",
        "building": "lighthouse",
        "tab": "Lighthouse Upgrade",
        "lighthouseReview": true
      }
    ]
  },
  {
    "id": "vt06-7",
    "label": "VT06.7 — Grand Archive",
    "steps": [
      {
        "id": "vt06-7-1",
        "label": "Catalogue · Heroes",
        "building": "grand-archive",
        "tab": "Catalogue",
        "archiveCategory": "Heroes",
        "archiveReview": true
      },
      {
        "id": "vt06-7-7",
        "label": "Catalogue · Enemies",
        "building": "grand-archive",
        "tab": "Catalogue",
        "archiveCategory": "Enemies",
        "archiveReview": true
      },
      {
        "id": "vt06-7-8",
        "label": "Catalogue · Equipment",
        "building": "grand-archive",
        "tab": "Catalogue",
        "archiveCategory": "Equipment",
        "archiveReview": true
      },
      {
        "id": "vt06-7-9",
        "label": "Catalogue · Companions",
        "building": "grand-archive",
        "tab": "Catalogue",
        "archiveCategory": "Companions",
        "archiveReview": true
      },
      {
        "id": "vt06-7-10",
        "label": "Catalogue · Aspects",
        "building": "grand-archive",
        "tab": "Catalogue",
        "archiveCategory": "Aspects",
        "archiveReview": true
      },
      {
        "id": "vt06-7-11",
        "label": "Catalogue · Buildings",
        "building": "grand-archive",
        "tab": "Catalogue",
        "archiveCategory": "Buildings",
        "archiveReview": true
      },
      {
        "id": "vt06-7-12",
        "label": "Catalogue · Materials",
        "building": "grand-archive",
        "tab": "Catalogue",
        "archiveCategory": "Materials",
        "archiveReview": true
      },
      {
        "id": "vt06-7-13",
        "label": "Catalogue · Statuses",
        "building": "grand-archive",
        "tab": "Catalogue",
        "archiveCategory": "Statuses",
        "archiveReview": true
      },
      {
        "id": "vt06-7-2",
        "label": "Bestiary",
        "building": "grand-archive",
        "tab": "Bestiary",
        "archiveReview": true
      },
      {
        "id": "vt06-7-3",
        "label": "Discoveries",
        "building": "grand-archive",
        "tab": "Discoveries",
        "archiveReview": true
      },
      {
        "id": "vt06-7-4",
        "label": "Reference",
        "building": "grand-archive",
        "tab": "Reference",
        "archiveReview": true
      },
      {
        "id": "vt06-7-5",
        "label": "Workspaces",
        "building": "grand-archive",
        "tab": "Workspaces",
        "archiveReview": true
      },
      {
        "id": "vt06-7-6",
        "label": "Grand Archive Upgrade",
        "building": "grand-archive",
        "tab": "Grand Archive Upgrade",
        "archiveReview": true
      },
      {
        "id": "vt06-7-14",
        "label": "Reference · Reactions",
        "building": "grand-archive",
        "tab": "Reference",
        "archiveCategory": "Reactions",
        "archiveReview": true
      }
    ]
  },
  {
    "id": "vt06-8",
    "label": "VT06.8 — Alchemical Laboratory",
    "steps": [
      {
        "id": "vt06-8-1",
        "label": "Conversion",
        "building": "alchemical-laboratory",
        "tab": "Conversion",
        "labReview": true
      },
      {
        "id": "vt06-8-2",
        "label": "Production",
        "building": "alchemical-laboratory",
        "tab": "Production",
        "labReview": true
      },
      {
        "id": "vt06-8-3",
        "label": "Workspaces",
        "building": "alchemical-laboratory",
        "tab": "Workspaces",
        "labReview": true
      },
      {
        "id": "vt06-8-4",
        "label": "Alchemical Laboratory Upgrade",
        "building": "alchemical-laboratory",
        "tab": "Alchemical Laboratory Upgrade",
        "labReview": true
      }
    ]
  },
  {
    "id": "vt06-9",
    "label": "VT06.9 — Spirit Sanctuary",
    "steps": [
      {
        "id": "vt06-9-1",
        "label": "Companions",
        "building": "spirit-sanctuary",
        "tab": "Companions",
        "spiritReview": true
      },
      {
        "id": "vt06-9-2",
        "label": "Development",
        "building": "spirit-sanctuary",
        "tab": "Development",
        "spiritReview": true
      },
      {
        "id": "vt06-9-3",
        "label": "Workspaces",
        "building": "spirit-sanctuary",
        "tab": "Workspaces",
        "spiritReview": true
      },
      {
        "id": "vt06-9-4",
        "label": "Spirit Sanctuary Upgrade",
        "building": "spirit-sanctuary",
        "tab": "Spirit Sanctuary Upgrade",
        "spiritReview": true
      }
    ]
  },
  {
    "id": "vt06-10",
    "label": "VT06.10 — Shrine",
    "steps": [
      {
        "id": "vt06-10-1",
        "label": "Exchange",
        "building": "shrine",
        "tab": "Exchange",
        "shrineReview": true
      },
      {
        "id": "vt06-10-2",
        "label": "Shard Shop",
        "building": "shrine",
        "tab": "Shard Shop",
        "shrineReview": true
      },
      {
        "id": "vt06-10-3",
        "label": "Workspaces",
        "building": "shrine",
        "tab": "Workspaces",
        "shrineReview": true
      },
      {
        "id": "vt06-10-4",
        "label": "Shrine Upgrade",
        "building": "shrine",
        "tab": "Shrine Upgrade",
        "shrineReview": true
      }
    ]
  },
  {
    "id": "vt06-11",
    "label": "VT06.11 — Trading Post",
    "steps": [
      {
        "id": "vt06-11-1",
        "label": "Daily",
        "building": "trading-post",
        "tab": "Daily",
        "shopLevel": 2,
        "shopReview": true
      },
      {
        "id": "vt06-11-2",
        "label": "Weekly",
        "building": "trading-post",
        "tab": "Weekly",
        "shopLevel": 4,
        "shopReview": true
      },
      {
        "id": "vt06-11-3",
        "label": "Monthly",
        "building": "trading-post",
        "tab": "Monthly",
        "shopLevel": 4,
        "shopReview": true
      },
      {
        "id": "vt06-11-4",
        "label": "Workspaces",
        "building": "trading-post",
        "tab": "Workspaces",
        "shopLevel": 7,
        "shopReview": true
      },
      {
        "id": "vt06-11-5",
        "label": "Trading Post Upgrade",
        "building": "trading-post",
        "tab": "Trading Post Upgrade",
        "shopLevel": 2,
        "shopReview": true
      }
    ]
  }
])
// Completed reviews remain reproducible through their archived fixture definitions.
export const archivedSummoningHallSuite=buildingVisualSuites[0]
export const archivedForgeSuite=buildingVisualSuites[1]
export const archivedConservatorySuite=buildingVisualSuites[2]
export const archivedHarbourSuite=buildingVisualSuites[3]
export const archivedLighthouseSuite=buildingVisualSuites[4]
const globalVisualSuites=[
 {id:'vt06-12',label:'VT06.12 — Profile, inventory, mailbox and settings',steps:[
  {id:'vt06-12-profile',label:'Keeper Profile',globalPanel:'profile'},
  {id:'vt06-12-inventory',label:'Inventory · grid',globalPanel:'inventory'},
  {id:'vt06-12-shards',label:'Inventory · hero shards',globalPanel:'inventory',globalTab:'hero-shards',inventoryItem:'hero-shard:tessa'},
  {id:'vt06-12-equipment',label:'Inventory · equipment list',globalPanel:'inventory',globalTab:'equipment',inventoryView:'list',inventoryGear:'militia-greatsword'},
  {id:'vt06-12-mailbox',label:'Mailbox · unclaimed welcome gift',globalPanel:'mailbox',mailbox:true},
  {id:'vt06-12-mailbox-claimed',label:'Mailbox · claimed gift',globalPanel:'mailbox',mailbox:true,mailClaimed:true},
  ...['General','Audio','Gameplay','Data'].map(tab=>({id:'vt06-12-settings-'+tab.toLowerCase(),label:'Settings · '+tab,globalPanel:'settings',globalTab:tab}))
 ]},
 {id:'vt06-13',label:'VT06.13 — Sanctuary, quests and events',steps:[
  {id:'vt06-13-town',label:'Town HUD and navigation',globalPanel:'town'},
  {id:'vt06-13-sanctuary',label:'Sanctuary · workforce overview',globalPanel:'sanctuary',globalTab:'overview'},
  {id:'vt06-13-sanctuary-shrine',label:'Sanctuary · targeted production',globalPanel:'sanctuary',globalTab:'shrine'},
  ...['daily','weekly','achievements'].map(tab=>({id:'vt06-13-quests-'+tab,label:'Quests · '+tab,globalPanel:'quests',globalTab:tab})),
  {id:'vt06-13-events',label:'Events · planned features',globalPanel:'events'}
 ]}
]
// Targeted follow-up to the approved desktop treatment. Existing 88 fixtures
// are retained verbatim; these steps use isolated data and the real renderers.
export const ornamentVisualSuite=Object.freeze({
 id:'vt02-ornaments',label:'VT02.1 — Ornament, texture and gloss review',status:'review',
 steps:[
  {id:'ornament-roster-idle',label:'Roster · ordinary cards, large corners and header divider (hover any hero to check motion)',building:'hero-hall',tab:'Roster',allHeroes:true},
  {id:'ornament-gloss-start',label:'Roster · Corin gloss, first static phase',building:'hero-hall',tab:'Roster',allHeroes:true,glossHero:'corin',glossPreview:'start'},
  {id:'ornament-gloss-end',label:'Roster · Corin gloss, opposite static phase',building:'hero-hall',tab:'Roster',allHeroes:true,glossHero:'corin',glossPreview:'end'},
  heroStep('ornament-training','Training · gold and silver links, wide header divider','Training',{level:60,breakthroughs:5,enhancements:[0,1]}),
  heroStep('ornament-skills','Skills · completed, available and locked connectors','Skills',{level:60,breakthroughs:5,basicSkillUpgrades:[0,1],ultimateSkillUpgrades:[0]}),
  {id:'ornament-forge-pending',label:'Forge · all silver links and pending milestones',building:'forge',tab:'Enhancement',forgeReview:true,forgeEnhancementCount:0},
  {id:'ornament-forge-mixed',label:'Forge · completed vertical link, pending row turn and milestones',building:'forge',tab:'Enhancement',forgeReview:true,forgeEnhancementCount:8},
  {id:'ornament-profile',label:'Keeper Profile · compact divider and mixed orb links',globalPanel:'profile',profileHero:'tessa',level:60,breakthroughs:5,enhancements:[0,1],basicSkillUpgrades:[0,1],ultimateSkillUpgrades:[0]},
  {id:'ornament-archive',label:'Archive · discovered and locked hero cards',building:'grand-archive',tab:'Catalogue',archiveReview:true,archiveCategory:'Heroes'},
  {id:'ornament-building-upgrade',label:'Spirit Sanctuary · accent-color frame and textured upgrade panel',building:'spirit-sanctuary',tab:'Spirit Sanctuary Upgrade',spiritReview:true},
  {id:'ornament-sanctuary',label:'Sanctuary · prominent textured production panel',globalPanel:'sanctuary',globalTab:'overview'},
  {id:'ornament-mailbox-unclaimed',label:'Mailbox · drawer divider, unclaimed rewards',globalPanel:'mailbox',mailbox:true},
  {id:'ornament-mailbox-claimed',label:'Mailbox · drawer divider, claimed rewards',globalPanel:'mailbox',mailbox:true,mailClaimed:true},
  {id:'ornament-quests-daily',label:'Daily quests · reward milestone texture and divider',globalPanel:'quests',globalTab:'daily'},
  {id:'ornament-quests-weekly',label:'Weekly quests · waiting rewards and divider',globalPanel:'quests',globalTab:'weekly'},
  {id:'ornament-summon-single',label:'Summoning · single S-rank result, textured stage and large divider',summonReview:true,summonCount:25,summonResultCount:1},
  {id:'ornament-summon-batch',label:'Summoning · ten mixed results, hover gloss on any result',summonReview:true,summonCount:10,summonResultCount:10},
  {id:'ornament-victory',label:'Battle victory · ceremonial result frame and compact divider',combat:'victory'},
  {id:'ornament-defeat',label:'Battle defeat · quieter result frame and divider',combat:'defeat'}
 ]
})
const desktopVisualSuites=[archivedHeroHallSuite,...buildingVisualSuites,...globalVisualSuites]
const portraitSourceSteps=[...desktopVisualSuites.flatMap(suite=>suite.steps),...ornamentVisualSuite.steps,...combatFeedback.filter(step=>step.combat==='targeting')]
// A first-pass portrait review of distinct layout patterns on a real phone.
// Keep the original desktop and ornament fixtures intact for deeper regression.
export const mobilePortraitSuite=Object.freeze({
 id:'vt06-mobile-portrait',label:'VT06 — Mobile portrait review',status:'review',
 steps:[
  ['vt06-13-town','Town · HUD and navigation'],
  ['ornament-roster-idle','Hero Hall · full roster'],
  ['vt06-1-2','Hero Hall · teams'],
  ['vt06-1-overview','Hero · overview'],
  ['ornament-training','Hero · training and progression'],
  ['ornament-skills','Hero · skills and upgrade tracks'],
  ['vt06-1-equipment','Hero · equipment'],
  ['vt06-2-permanent','Summoning Hall · permanent banner'],
  ['vt06-2-2','Summoning Hall · history'],
  ['ornament-summon-batch','Summoning · ten-pull results'],
  ['vt06-3-1','Forge · inventory'],
  ['ornament-forge-mixed','Forge · enhancement'],
  ['vt06-4-1','Conservatory · garden'],
  ['vt06-5-1','Harbour · campaign'],
  ['vt06-5-2','Harbour · expeditions'],
  ['vt06-6-1','Lighthouse · beacon'],
  ['ornament-archive','Grand Archive · hero catalogue'],
  ['vt06-8-2','Laboratory · production'],
  ['vt06-9-2','Spirit Sanctuary · companion development'],
  ['vt06-10-1','Shrine · exchange'],
  ['vt06-10-3','Shrine · staffed, vacant and locked workspaces'],
  ['vt06-11-2','Trading Post · weekly stock'],
  ['vt06-11-3','Trading Post · monthly stock'],
  ['ornament-building-upgrade','Spirit Sanctuary · building upgrade'],
  ['ornament-profile','Keeper Profile'],
  ['vt06-12-inventory','Inventory · grid'],
  ['vt06-12-equipment','Inventory · equipment list'],
  ['vt06-12-mailbox','Mailbox · unclaimed reward'],
  ['vt06-12-settings-audio','Settings · audio'],
  ['vt06-12-settings-gameplay','Settings · gameplay'],
  ['vt06-12-settings-data','Settings · data'],
  ['vt06-13-sanctuary','Sanctuary · workforce overview'],
  ['vt06-13-sanctuary-shrine','Sanctuary · targeted production'],
  ['vt06-13-quests-daily','Quests · daily milestones'],
  ['vt06-13-quests-achievements','Quests · achievements'],
  ['vt06-13-events','Events'],
  ['targeting','Combat · manual targeting'],
  ['ornament-victory','Combat · victory results'],
 ].map(([sourceFixtureId,label])=>{
  const source=portraitSourceSteps.find(step=>step.id===sourceFixtureId)
  return {...source,id:'mobile-'+sourceFixtureId,label,sourceFixtureId}
 })
})
// The CSS layout viewport is what drives responsive styles. The visual viewport
// may be smaller when browser chrome, the keyboard or pinch zoom is active.
export function visualViewportReadout({width,height,visibleWidth=width,visibleHeight=height,dpr=1}){
 const w=Math.round(width),h=Math.round(height),vw=Math.round(visibleWidth),vh=Math.round(visibleHeight)
 return {layout:w+' × '+h+' CSS px',visible:vw!==w||vh!==h?vw+' × '+vh+' visible':null,dpr:'DPR '+Number(dpr.toFixed(2))}
}
export const allVisualSuites=Object.freeze([...desktopVisualSuites.map(suite=>({...suite,status:'done'})),mobilePortraitSuite,ornamentVisualSuite])
export const visualSuites=Object.freeze(allVisualSuites.filter(suite=>suite.status!=='done'))
// Resolve both active reviews and completed suites; mobile review uses the same IDs.
export function resolveVisualSuite(suiteId='latest'){
 return allVisualSuites.find(suite=>suite.id===suiteId)??visualSuites[0]??allVisualSuites.at(-1)
}
export function visualInventoryItemId(step,state){
 return step?.inventoryItem??state.equipment?.instances.find(item=>item.definitionId===step?.inventoryGear)?.id
}
export function visualStepIndex(index,delta,length=latestVisualFeedback.length){
 return Math.max(0,Math.min(length,index+delta))
}
