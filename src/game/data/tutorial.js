import { xpRequired, progression } from './progression.js'
import { resources } from '../../data/resources.js'
import { equipmentById } from './equipmentRoster.js'
import { demoHeroes } from '../../playground/data/demoHeroes.js'

export function normalizeTutorial(state) {
  const saved=state.tutorial
  if(saved?.version===1)return {version:1,weaponId:typeof saved.weaponId==='string'?saved.weaponId:null,equipped:saved.equipped===true,leveled:saved.leveled===true,completed:saved.completed===true,...(saved.combatIntroduced===true?{combatIntroduced:true}:{}),...(saved.teamIntroduced===true?{teamIntroduced:true}:{}),...(saved.levelRecovery===true?{levelRecovery:true}:{}),...(saved.craftingRecovery===true?{craftingRecovery:true}:{})}
  const clears=state.campaign?.clearedStages??[]
  const legacy=clears.includes(5)&&!!state.teams?.presets?.Campaign?.[1]
  return {version:1,weaponId:null,equipped:clears.includes(4),leveled:clears.includes(5),completed:legacy}
}
export const tutorialComplete=state=>state.playground?.scenario!=='fresh'||normalizeTutorial(state).completed
export function tutorialStep(state){
  if(tutorialComplete(state))return 'complete'
  const t=normalizeTutorial(state), c=state.campaign.clearedStages
  if(!state.gacha.totalSummons)return 'summon'
  if(!c.includes(1))return 'stage1'
  if(state.gacha.totalSummons<2)return 'summon'
  if(!c.includes(2))return 'stage2'
  if(!state.mailbox.claimedMessageIds.includes('keepers-gift'))return 'mailbox'
  if(!c.includes(3)&&!t.teamIntroduced)return 'team-intro'
  if(!c.includes(3))return 'stage3'
  if(!t.equipped&&!c.includes(4))return t.weaponId&&state.equipment.instances.some(i=>i.id===t.weaponId)?'equip':'craft'
  if(!c.includes(4))return 'stage4'
  if(!t.leveled&&!c.includes(5))return 'level'
  if(!c.includes(5))return 'stage5'
  return 'team'
}
export const needsCombatIntroduction=(state,chapter,stage)=>chapter===1&&stage===1&&!tutorialComplete(state)&&!state.campaign.clearedStages.includes(1)&&!normalizeTutorial(state).combatIntroduced
export function advanceTutorial(previous,next,action){
  const t=normalizeTutorial(previous)
  if(tutorialComplete(previous))return next
  if(action.type==='tutorial/team-intro'&&tutorialStep(previous)==='team-intro')return {...next,tutorial:{...t,teamIntroduced:true}}
  if(action.type==='tutorial/combat-intro'&&needsCombatIntroduction(previous,1,1)&&tutorialStep(previous)==='stage1')return {...next,tutorial:{...t,combatIntroduced:true}}
  if(previous===next)return next
  const step=tutorialStep(previous), heroId=next.teams.presets.Campaign[0]
  if(step==='craft'&&action.type==='equipment/craft'){
    const primaries=new Set(demoHeroes.filter(h=>next.heroes.ownedHeroIds.includes(h.id)).map(h=>h.primary))
    const item=next.equipment.instances.find(i=>!previous.equipment.instances.some(p=>p.id===i.id)&&equipmentById[i.definitionId]?.slot==='Weapon'&&primaries.has(equipmentById[i.definitionId]?.primary))
    if(item)t.weaponId=item.id
  }
  if(step==='equip'&&action.type==='equipment/equip'&&next.equipment.instances.some(i=>i.id===t.weaponId&&next.heroes.ownedHeroIds.includes(i.equippedHeroId)))t.equipped=true
  if(step==='level'&&action.type==='hero/use-experience'&&(next.heroes.levels[heroId]??1)>(previous.heroes.levels[heroId]??1))t.leveled=true
  if(step==='team'&&action.type==='team/set-slot'&&next.teams.presets.Campaign[1]&&next.teams.presets.Campaign[1]!==heroId)t.completed=true
  return {...next,tutorial:t}
}

export function ensureTutorialExperience(state){
 if(tutorialStep(state)!=='level'||state.tutorial?.levelRecovery)return state
 const id=state.teams.presets.Campaign[0]
 if(!id)return state
 const level=state.heroes.levels[id]??1
 const cap=Math.min(progression.levelCap,((state.heroes.upgradePreviews?.[id]?.breakthroughs??0)+1)*10)
 if(level>=cap)return {...state,tutorial:{...normalizeTutorial(state),leveled:true,levelRecovery:true}}
 const item=resources.find(r=>r.resourceKey==='experienceWisp'&&r.xp>0)
 if(!item)return state
 const needed=Math.ceil(Math.max(0,xpRequired(level)-(state.heroes.experience?.[id]??0))/item.xp)
 return {...state,resources:{...state.resources,experienceWisp:Math.max(state.resources.experienceWisp??0,needed)},tutorial:{...normalizeTutorial(state),levelRecovery:true}}
}
