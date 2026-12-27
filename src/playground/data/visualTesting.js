export const latestVisualFeedback = Object.freeze([
 {id:'town-trading-post',label:'Trading Post exterior',building:'trading-post',town:true},
 {id:'trading-post',label:'Trading Post interior',building:'trading-post',tab:'Daily'},
 {id:'expeditions',label:'Harbour expedition artwork',building:'harbour',tab:'Expeditions'},
 {id:'training',label:'Hero training and enhancement',building:'hero-hall',tab:'Roster',detailTab:'Training'},
 {id:'ritual',label:'Summoning ritual',ritual:true},
 {id:'boss',label:'Verdant boss battlefield',boss:'Verdant'},
])
export function visualStepIndex(index,delta,length=latestVisualFeedback.length){
 return Math.max(0,Math.min(length,index+delta))
}
