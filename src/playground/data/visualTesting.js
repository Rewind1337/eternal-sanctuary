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
export const visualSuites=Object.freeze([{id:'building-layout',label:'VT06 — Building layout consistency',steps:buildingLayoutFeedback}])
export function visualStepIndex(index,delta,length=latestVisualFeedback.length){
 return Math.max(0,Math.min(length,index+delta))
}
