import { tutorialStep } from './tutorial.js'
import { equipmentById, equipmentRoster, equipmentRarities, equipmentSets, equipmentWeaponEffects, equipmentMainStatBase, getNextEquipmentRarity, getEquipmentWeaponProcChance, isEquipmentRarityAllowed } from './equipmentRoster.js'
import { demoHeroes } from '../../playground/data/demoHeroes.js'

export const equipmentSlots = ['Weapon', 'Armour', 'Accessory', 'Relic']
export const aspects = ['verdant','tidal','machine','hollow','radiant']
export const aspectStatKeys = aspects.flatMap(aspect => [aspect+'Damage', aspect+'DamageReduction'])
export const statBase = { ...equipmentMainStatBase, ...Object.fromEntries(aspectStatKeys.map(key=>[key,3])) }
export const flatStats = ['power','magic','focus','health','defence','speed']
export const statLabel = key => key.replace(/([A-Z])/g,' $1').replace(/^./, c=>c.toUpperCase())
export const statValue = (key,n) => (Math.round(n*100)/100).toLocaleString('en-US')+(flatStats.includes(key)?'':'%')
export const statSprite = key => 'stats:'+key.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())
export const emptyEquipment = () => ({instances:[],nextId:1,discoveredDefinitionIds:[]})
export const materialFor = definition => ['Weapon','Armour'].includes(definition.slot)?'equipmentAlloy':'enchantedFibre'
export const dustKey = tier => tier===1?'temperingDust':'temperingDust'+tier
export const maxEquipmentItemLevel = 100
export const forgeItemLevelCaps = Object.freeze(Array.from({length:10},(_,i)=>(i+1)*10))
export const forgeItemLevelCap = state => forgeItemLevelCaps[Math.min(10,Math.max(1,state.sanctuary?.buildings?.find(b=>b.buildingId==='forge')?.level??1))-1] ?? 10
export const levelCap = forgeItemLevelCap
export const campaignDropItemLevel = chapter => Number.isInteger(chapter) ? Math.min(maxEquipmentItemLevel,Math.max(1,chapter)) : 1
export const equipmentDropRules=Object.freeze({
 campaign:Object.freeze({chance:.2,namedChance:.1}),
 boss:Object.freeze({chance:.5,namedChance:.4}),
})
export function seededRandom(seed=1) {
  let n=Number(seed)>>>0
  return ()=> { n=(n+0x6D2B79F5)>>>0; let x=Math.imul(n^(n>>>15),1|n); x^=x+Math.imul(x^(x>>>7),61|x); return ((x^(x>>>14))>>>0)/4294967296 }
}
const preferred = {
  Greatsword:['power','magic','focus','criticalDamage'], Warhammer:['health','defence'], Battleaxe:['criticalRate','lifeLeech'],
  Staff:['magic','criticalDamage'], Grimoire:['effectAccuracy','effectResistance'], Catalyst:['health','lifeLeech'],
  Bow:['criticalRate','criticalDamage'], Daggers:['speed','criticalRate'], Spear:['focus','effectAccuracy'],
}
function appendRoll(instance,rng) {
  const d=equipmentById[instance.definitionId]
  const seen=[...new Set(instance.rolls.map(r=>r.stat))]
  const choices=seen.length>=4?seen:Object.keys(statBase).filter(k=>k!==d.mainStat&&!seen.includes(k))
  const weighted=seen.length>=4?choices:choices.flatMap(k=>d.slot==='Weapon'&&preferred[d.type]?.includes(k)?[k,k]:[k])
  const stat=weighted[Math.floor(rng()*weighted.length)]
  return {...instance,rolls:[...instance.rolls,{stat,multiplier:0.8+rng()*0.4}]}
}
export function createEquipmentInstance(definitionId,id,itemLevel=1,rarity=equipmentById[definitionId]?.baseRarity,rng=seededRandom(1)) {
  if(!isEquipmentRarityAllowed(definitionId,rarity)||!Number.isInteger(itemLevel)||itemLevel<1||itemLevel>maxEquipmentItemLevel)return null
  let item={id,definitionId,itemLevel,rarity,enhancement:0,rolls:[],dustSpent:[0,0,0,0],materialSpent:0,locked:false,equippedHeroId:null}
  for(let i=0;i<equipmentRarities[rarity].initialSecondaryCount;i++)item=appendRoll(item,rng)
  return item
}
function scale(key,item) {
  const level=1+0.02*(item.itemLevel-1)
  return statBase[key]*equipmentRarities[item.rarity].factor*(flatStats.includes(key)&&key!=='speed'?level:Math.sqrt(level))
}
export function equipmentStats(item) {
  const d=equipmentById[item.definitionId], main=d.mainStat
  const stats={[main]:scale(main,item)*(1+0.06*item.enhancement)}
  for(const roll of item.rolls)stats[roll.stat]=(stats[roll.stat]??0)+0.4*scale(roll.stat,item)*roll.multiplier
  return stats
}
export function getLoadout(state,heroId) { return (state.equipment?.instances??[]).filter(item=>item.equippedHeroId===heroId) }
export function getSetCounts(items) {
  const sets={}
  for(const item of items){const d=equipmentById[item.definitionId];if(d.setId)(sets[d.setId]??=new Set()).add(d.slot)}
  return Object.fromEntries(Object.entries(sets).map(([id,slots])=>[id,slots.size]))
}
export function equipmentBonuses(items,hero) {
  const bonuses={}
  for(const item of items)for(const [key,n] of Object.entries(equipmentStats(item)))bonuses[key]=(bonuses[key]??0)+n
  for(const [id,count] of Object.entries(getSetCounts(items))){
    const set=equipmentSets[id], p=set.primary.toLowerCase()
    if(count>=2)bonuses[p]=(bonuses[p]??0)+(hero[p]??0)*set.twoPiecePrimaryPercent/100
    if(count>=4)for(const key of ['health','defence'])bonuses[key]=(bonuses[key]??0)+(hero[key]??0)*set[key==='health'?'fourPieceHealthPercent':'fourPieceDefencePercent']/100
  }
  if(bonuses.speed)bonuses.speed=Math.min(20,bonuses.speed)
  return bonuses
}
export function applyEquipment(hero,items) {
  const result={...hero,criticalRate:hero.criticalRate??10,criticalDamage:hero.criticalDamage??150,effectAccuracy:hero.effectAccuracy??0,effectResistance:hero.effectResistance??0,lifeLeech:hero.lifeLeech??0,...Object.fromEntries(aspectStatKeys.map(key=>[key,hero[key]??0]))}
  for(const [key,n] of Object.entries(equipmentBonuses(items,hero)))result[key]=(result[key]??0)+n
  const weapon=items.find(item=>equipmentById[item.definitionId].weaponEffectId)
  if(weapon)result.weaponEffect={...equipmentWeaponEffects[weapon.definitionId],weaponId:weapon.definitionId,instanceId:weapon.id,primary:equipmentById[weapon.definitionId].primary,chance:getEquipmentWeaponProcChance(weapon.definitionId,weapon.rarity)}
  return result
}
export function enhancementCost(item) {
  const n=item.enhancement+1, r=equipmentRarities[item.rarity].factor, l=item.itemLevel
  if(n>15)return null
  const tier=n<=3?1:n<=7?2:n<=11?3:4
  return {aether:Math.ceil(100*n*l*r),[dustKey(tier)]:Math.ceil(n*l*r)}
}
export function rarityCost(item) {
  const next=getNextEquipmentRarity(item.definitionId,item.rarity)
  if(!next)return null
  const r=equipmentRarities[next].factor,l=item.itemLevel,tier={Uncommon:1,Rare:2,Epic:3,Legendary:4}[next]
  return {aether:Math.ceil(1000*l*r),[dustKey(tier)]:Math.ceil(10*l*r),[materialFor(equipmentById[item.definitionId])]:Math.ceil(5*l*r)}
}
export const craftingLevel=state=>Math.min(maxEquipmentItemLevel,Math.max(1,...Object.entries(state.campaign.clearedByChapter??{}).filter(([chapter,clears])=>Number.isInteger(Number(chapter))&&Array.isArray(clears)&&clears.length>0).map(([chapter])=>Number(chapter))))
export const craftingCost=(definition,level,mode='exact')=>mode==='random'||mode==='slot'?{aether:(mode==='random'?300:400)*level,equipmentAlloy:(mode==='random'?2:2)*level,enchantedFibre:(mode==='random'?1:2)*level}:({aether:Math.ceil(500*level*(definition.baseRarity==='Rare'?10:1)),[materialFor(definition)]:Math.ceil(5*level*(definition.baseRarity==='Rare'?5:1))})
// Item level is independent of enhancement and rarity. Pay the marginal crafting cost.
export function itemLevelUpgradeCost(state,item,targetLevel=item?.itemLevel+1) {
  if(!item||!Number.isInteger(targetLevel)||targetLevel<=item.itemLevel||targetLevel>levelCap(state))return null
  const sum=(targetLevel-item.itemLevel)*(targetLevel+item.itemLevel+1)/2
  return {aether:100*sum,[materialFor(equipmentById[item.definitionId])]:sum}
}
export function salvageReward(item) {
  const l=item.itemLevel,r=equipmentRarities[item.rarity].factor
  const result={[materialFor(equipmentById[item.definitionId])]:Math.max(1,Math.floor(l*r))+Math.floor((item.materialSpent??0)/2)}
  for(let i=0;i<4;i++){const value=Math.floor((item.dustSpent[i]??0)/2)+(i===0?Math.ceil(2*l*r):0);if(value)result[dustKey(i+1)]=value}
  return result
}
export const isSalvageEligible = item => Boolean(item&&!item.locked&&!item.equippedHeroId)
export function bulkSalvagePreview(state,ids) {
  if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length)return null
  const byId=new Map((state.equipment?.instances??[]).map(item=>[item.id,item]))
  const items=ids.map(id=>byId.get(id))
  if(items.some(item=>!isSalvageEligible(item)))return null
  const rewards={}
  for(const item of items)for(const [key,n] of Object.entries(salvageReward(item)))rewards[key]=(rewards[key]??0)+n
  return {items,rewards}
}
export const canAfford=(resources,cost)=>!!cost&&Object.entries(cost).every(([key,n])=>(resources[key]??0)>=n)
export function addItem(state,definitionId,level,rarity,rng) {
  const gear=state.equipment??emptyEquipment()
  const item=createEquipmentInstance(definitionId,'gear-'+gear.nextId,level,rarity,rng)
  if(!item)return state
  return {...state,equipment:{instances:[...gear.instances,item],nextId:gear.nextId+1,discoveredDefinitionIds:[...new Set([...gear.discoveredDefinitionIds,definitionId])]}}
}
function changeResources(state,cost,sign) { return {...state,resources:{...state.resources,...Object.fromEntries(Object.entries(cost).map(([key,n])=>[key,(state.resources[key]??0)+sign*n]))}} }
export function weaponCraftCompatible(state,d){return d.slot!=='Weapon'||demoHeroes.some(h=>state.heroes.ownedHeroIds.includes(h.id)&&h.primary===d.primary)}
export function namedCraftUnlocked(state,d){return d.family!=='named'||((state.playground?.scenario==='demo'||state.campaign.clearedByChapter?.[5]?.includes(10))&&state.equipment?.discoveredDefinitionIds?.includes(d.id))}
export function reduceEquipment(state,action) {
  const p=action.payload??{}, gear=state.equipment??emptyEquipment(), item=gear.instances.find(i=>i.id===p.id)
  const rng=seededRandom(p.seed??gear.nextId+(item?.enhancement??0)*100)
  const replace=(nextItem,other=gear.instances)=>({...state,equipment:{...gear,instances:other.map(i=>i.id===p.id?nextItem:i)}})
  if(action.type==='equipment/craft'||action.type==='playground/grant-equipment'){
    const mode=p.mode??'exact',pool=equipmentRoster.filter(d=>d.family==='starter'&&weaponCraftCompatible(state,d)&&(mode!=='slot'||d.slot===p.slot))
    if(!['exact','random','slot'].includes(mode)||!pool.length)return state
    const d=mode==='exact'?equipmentById[p.definitionId]:pool[Math.floor(rng()*pool.length)],level=action.type.startsWith('playground')?p.itemLevel:craftingLevel(state)
    if(!d||!Number.isInteger(level)||level<1||level>maxEquipmentItemLevel)return state
    const cost=craftingCost(d,level,mode), dev=action.type.startsWith('playground')
    if(!dev&&(!weaponCraftCompatible(state,d)||!namedCraftUnlocked(state,d)||!canAfford(state.resources,cost)||(tutorialStep(state)==='craft'&&(mode!=='exact'||d.slot!=='Weapon'||d.family!=='starter'))))return state
    return addItem(dev?state:changeResources(state,cost,-1),d.id,level,dev?p.rarity??d.baseRarity:d.baseRarity,rng)
  }
  if(action.type==='equipment/salvage-bulk'){
    const preview=bulkSalvagePreview(state,p.ids)
    if(!preview)return state
    const removed=new Set(p.ids)
    return changeResources({...state,equipment:{...gear,instances:gear.instances.filter(i=>!removed.has(i.id))}},preview.rewards,1)
  }
  if(!item)return state
  const d=equipmentById[item.definitionId]
  switch(action.type){
    case 'equipment/equip': {
      const hero=demoHeroes.find(h=>h.id===p.heroId)
      if(!hero||!state.heroes.ownedHeroIds.includes(hero.id)||hero.primary!==d.primary||item.equippedHeroId===hero.id||(item.equippedHeroId&&!p.confirmMove))return state
      return replace({...item,equippedHeroId:hero.id},gear.instances.map(i=>i.equippedHeroId===hero.id&&equipmentById[i.definitionId].slot===d.slot?{...i,equippedHeroId:null}:i))
    }
    case 'equipment/unequip': return item.equippedHeroId?replace({...item,equippedHeroId:null}):state
    case 'equipment/lock': return replace({...item,locked:!item.locked})
    case 'equipment/level-up': {
      const cost=itemLevelUpgradeCost(state,item,p.itemLevel)
      if(!canAfford(state.resources,cost))return state
      return changeResources(replace({...item,itemLevel:p.itemLevel??item.itemLevel+1,materialSpent:(item.materialSpent??0)+(cost[materialFor(d)]??0)}),cost,-1)
    }
    case 'equipment/enhance':
    case 'equipment/rarity': {
      const enhance=action.type==='equipment/enhance',cost=enhance?enhancementCost(item):rarityCost(item)
      if(!canAfford(state.resources,cost))return state
      let next={...item,materialSpent:(item.materialSpent??0)+(cost[materialFor(d)]??0),enhancement:item.enhancement+Number(enhance),rarity:enhance?item.rarity:getNextEquipmentRarity(d.id,item.rarity),dustSpent:item.dustSpent.map((n,i)=>n+(cost[dustKey(i+1)]??0))}
      if(!enhance||next.enhancement%3===0)next=appendRoll(next,rng)
      return changeResources(replace(next),cost,-1)
    }
    case 'equipment/salvage': return item.locked||item.equippedHeroId?state:changeResources({...state,equipment:{...gear,instances:gear.instances.filter(i=>i.id!==p.id)}},salvageReward(item),1)
    default:return state
  }
}
export function normalizeEquipment(value,ownedIds=[]) {
  const instances=[],ids=new Set(),slots=new Set()
  for(const raw of Array.isArray(value?.instances)?value.instances:[]){
    if(!raw||typeof raw.id!=='string'||!/^gear-[1-9]\d*$/.test(raw.id)||!Number.isSafeInteger(Number(raw.id.slice(5)))||ids.has(raw.id)||!isEquipmentRarityAllowed(raw.definitionId,raw.rarity)||!Number.isInteger(raw.itemLevel)||raw.itemLevel<1||raw.itemLevel>180)continue
    const d=equipmentById[raw.definitionId],hero=demoHeroes.find(h=>h.id===raw.equippedHeroId),slot=raw.equippedHeroId+':'+d.slot
    const equippedHeroId=hero&&ownedIds.includes(hero.id)&&hero.primary===d.primary&&!slots.has(slot)?hero.id:null
    if(equippedHeroId)slots.add(slot)
    const rolls=[],seen=new Set(),enhancement=Number.isInteger(raw.enhancement)?Math.min(15,Math.max(0,raw.enhancement)):0
    const maxRolls=equipmentRarities[raw.rarity].initialSecondaryCount+Math.floor(enhancement/3)
    for(const roll of Array.isArray(raw.rolls)?raw.rolls:[]){
      if(rolls.length>=maxRolls)break
      if(!roll||!Object.hasOwn(statBase,roll.stat)||roll.stat===d.mainStat||!Number.isFinite(roll.multiplier)||roll.multiplier<0.8||roll.multiplier>1.2||(!seen.has(roll.stat)&&seen.size>=4))continue
      rolls.push({stat:roll.stat,multiplier:roll.multiplier});seen.add(roll.stat)
    }
    ids.add(raw.id);instances.push({id:raw.id,definitionId:d.id,itemLevel:raw.itemLevel,rarity:raw.rarity,enhancement,rolls,dustSpent:Array.from({length:4},(_,i)=>Number.isSafeInteger(raw.dustSpent?.[i])?Math.max(0,raw.dustSpent[i]):0),materialSpent:Number.isSafeInteger(raw.materialSpent)?Math.max(0,raw.materialSpent):0,locked:raw.locked===true,equippedHeroId})
  }
  return {instances,nextId:Math.max(1,Number.isSafeInteger(value?.nextId)?value.nextId:1,...instances.map(i=>Number(i.id.slice(5))+1)),discoveredDefinitionIds:[...new Set([...(Array.isArray(value?.discoveredDefinitionIds)?value.discoveredDefinitionIds.filter(id=>Object.hasOwn(equipmentById,id)):[]),...instances.map(i=>i.definitionId)])]}
}
export function demoEquipmentState() {
  let state={equipment:emptyEquipment()}
  for(const id of ['militia-greatsword','apprentice-staff','hunters-bow','recruits-cuirass','copper-amulet','trail-talisman','ironwake','astral-conduit','windpiercer'])state=addItem(state,id,1,equipmentById[id].baseRarity,seededRandom(state.equipment.nextId))
  return state.equipment
}
export function grantEquipmentRewards(state,level,seed,mode='campaign',difficulty=level,chapter=state.campaign?.selectedChapter??1,dropPolicy) {
  const rng=seededRandom(seed),boss=mode==='boss'
  const tier=boss?Math.max(1,Math.min(4,Math.ceil(difficulty/3))):level<=3?1:level<=6?2:level<=8?3:4
  let next=changeResources(state,{[rng()<0.5?'equipmentAlloy':'enchantedFibre']:boss?5:1,[dustKey(tier)]:boss?5:1},1)
  const policy={...equipmentDropRules[boss?'boss':'campaign'],...dropPolicy}
  if (!boss && chapter === 1 && level === 3 && dropPolicy?.tutorialHeroId) {
    const hero = demoHeroes.find(h => h.id === dropPolicy.tutorialHeroId)
    const pool = equipmentRoster.filter(d => d.family === 'starter' && d.primary === hero?.primary)
    if (pool.length) {
      const d = pool[Math.floor(rng() * pool.length)]
      return addItem(next, d.id, campaignDropItemLevel(chapter), 'Common', rng)
    }
  }
  if(rng()<policy.chance){
    const family=rng()<policy.namedChance?'named':'starter',pool=equipmentRoster.filter(d=>d.family===family),d=pool[Math.floor(rng()*pool.length)]
    next=addItem(next,d.id,boss?Math.max(1,Math.min(maxEquipmentItemLevel,level)):campaignDropItemLevel(chapter),d.baseRarity,rng)
  }
  return next
}

export function compatibleEquipment(items,hero,slot){
 return items.filter(item=>equipmentById[item.definitionId]?.slot===slot&&equipmentById[item.definitionId]?.primary===hero.primary)
}
export function previewEquipmentChange(items,hero,slot,candidate){
 if(candidate&&!compatibleEquipment([candidate],hero,slot).length)return null
 const before=applyEquipment(hero,items)
 const loadout=[...items.filter(item=>equipmentById[item.definitionId].slot!==slot),...(candidate?[candidate]:[])]
 const after=applyEquipment(hero,loadout)
 const changes=Object.keys(after).filter(key=>typeof after[key]==='number'&&typeof before[key]==='number'&&Math.abs(after[key]-before[key])>1e-8).map(key=>({key,before:before[key],after:after[key],delta:after[key]-before[key]}))
 return {loadout,changes,sets:getSetCounts(loadout)}
}
