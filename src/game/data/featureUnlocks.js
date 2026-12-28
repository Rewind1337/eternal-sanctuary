import { tutorialComplete } from './tutorial.js'
import { buildingAccess } from './buildingWorkspaces.js'

export const featureUnlockRules = Object.freeze({
 'hero-hall': { Skills:[1,10], Equipment:[1,3] },
 'summoning-hall': { History:'tutorial', Workspaces:'tutorial' },
 forge: { Crafting:[1,3], Enhancement:[2,10], 'Rarity Upgrade':[5,10], Salvage:'tutorial' },
 'grand-archive': { Reference:[3,10] },
 harbour: { Expeditions:[2,10], 'Boss Challenges':[5,10], 'Endless Descent':'future', 'Aspect Towers':'future', Events:'future', Workspaces:'tutorial' },
 'alchemical-laboratory': { Conversion:'future' },
})
export function featureAccess(state,building,tab) {
 if(state.playground?.scenario==='demo')return {unlocked:true,reason:''}
 const access=buildingAccess(state,building)
 if(!access.unlocked)return {unlocked:false,reason:access.reason||'Unlock building first'}
 const rules=featureUnlockRules[building]
 const rule=rules&&Object.hasOwn(rules,tab)?rules[tab]:undefined
 if(!rule)return {unlocked:true,reason:''}
 if(rule==='future')return {unlocked:false,reason:'Future content'}
 if(rule==='tutorial')return tutorialComplete(state)?{unlocked:true,reason:''}:{unlocked:false,reason:'Complete the tutorial'}
 const [chapter,stage]=rule
 const clears=chapter===1?state.campaign.clearedStages:state.campaign.clearedByChapter?.[chapter]
 return clears?.includes(stage)?{unlocked:true,reason:''}:{unlocked:false,reason:'Clear '+chapter+'-'+stage}
}
export function featureTabs(state,building,tabs){
 return tabs.map(label=>{const access=featureAccess(state,building,label);return {value:label,label,disabled:!access.unlocked,reason:access.reason}})
}
const actionFeatures={
 'equipment/craft':['forge','Crafting'],
 'equipment/enhance':['forge','Enhancement'],
 'equipment/level-up':['forge','Enhancement'],
 'equipment/rarity':['forge','Rarity Upgrade'],
 'equipment/salvage':['forge','Salvage'],
 'equipment/salvage-bulk':['forge','Salvage'],
 'equipment/equip':['hero-hall','Equipment'],
 'equipment/unequip':['hero-hall','Equipment'],
 'expedition/reroll':['harbour','Expeditions'],
 'expedition/dispatch':['harbour','Expeditions'],
 'boss/clear':['harbour','Boss Challenges'],
 'shrine/exchange':['shrine','Exchange'],
 'shrine/purchase':['shrine','Shard Shop'],
 'production/alchemy':['alchemical-laboratory','Production'],
}
export function actionFeatureAllowed(state,action){
 let feature=Object.hasOwn(actionFeatures,action.type)?actionFeatures[action.type]:undefined
 if(action.type==='sanctuary/assign-hero')feature=[action.payload?.buildingId,'Workspaces']
 if(['hero/purchase-upgrade','hero/preview-upgrade'].includes(action.type)&&['basicSkillUpgrades','ultimateSkillUpgrades'].includes(action.payload?.track))feature=['hero-hall','Skills']
 return !feature||featureAccess(state,...feature).unlocked
}
