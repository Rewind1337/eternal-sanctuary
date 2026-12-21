// Display definitions only. The reducer remains authoritative for preview gates.
import { upgradeLevels } from '../../game/data/progression.js'
export { upgradeLevels }
export const enhancementNodes = [
  {name:'Primary Attribute I',effect:'+10% to the hero’s Primary Attribute'},
  {name:'Effect Accuracy',effect:'+10 percentage points Effect Accuracy'},
  {name:'Maximum Health',effect:'+10% Max Health'},
  {name:'Status Mastery',effect:'+1 Turn to applicable status effects'},
  {name:'Primary Attribute II',effect:'+10% to the hero’s Primary Attribute'},
  {name:'Effect Resistance',effect:'+10 percentage points Effect Resistance'},
  {name:'Defence',effect:'+10% Defence'},
  {name:'Ultimate Flow',effect:'+20% Ultimate gauge generation'},
].map((node,index)=>({...node,level:upgradeLevels[index]}))

export function getUpgradeNode(track,index) {
  if(track==='enhancements') return enhancementNodes[index]
  return {
    name:index%2===0?'Coefficient':'Skill effect',
    effect:index%2===0?'Increase the skill’s numerical coefficient; exact value to be balanced.':track==='basicSkillUpgrades'?'Improve the Basic Attack effect, status, duration or targeting.':'Improve the Ultimate effect, status, duration or targeting.',
    level:upgradeLevels[index],
  }
}
