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
export const latestVisualFeedback=Object.freeze([
 progressionFeedback[1],progressionFeedback[7],progressionFeedback[4],
 ...['Verdant','Tidal','Machine','Hollow','Radiant'].map(boss=>({id:'boss-'+boss.toLowerCase(),label:boss+' boss arena',boss})),
 ...[['formation','Normal 5v5 combat'],['targeting','Manual targeting'],['melee','Melee attack'],['ranged','Ranged attack'],['ultimate','Ultimate presentation'],['reaction','Aspect reaction'],['victory','Victory results'],['defeat','Defeat results']].map(([id,label])=>({id,label,combat:id}))
])
export const visualSuites=Object.freeze([{id:'latest',label:'Latest requested feedback — VT04',steps:latestVisualFeedback},{id:'progression',label:'Archived VT02/03',steps:progressionFeedback},{id:'artwork',label:'Archived artwork integration',steps:artworkFeedback}])
export function visualStepIndex(index,delta,length=latestVisualFeedback.length){
 return Math.max(0,Math.min(length,index+delta))
}
