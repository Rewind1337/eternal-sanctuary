import { tutorialStep } from '../../game/data/tutorial.js'
import { passiveRate } from '../../game/data/passiveProduction.js'
import { accruedForgeDust,forgeDustRate } from '../../game/data/forgeProduction.js'
import { usePlaygroundClock } from '../../game/state/usePlaygroundClock.js'
import { useState } from 'react'
import { useGame } from '../../game/state/GameContext.js'
import { useToast } from '../../components/ToastContext.js'
import { equipmentById, equipmentRoster, equipmentRarityOrder, equipmentSets, equipmentWeaponEffects, getNextEquipmentRarity, getEquipmentWeaponProcChance } from '../../game/data/equipmentRoster.js'
import { weaponCraftCompatible, namedCraftUnlocked, equipmentSlots, equipmentStats, getLoadout, getSetCounts, equipmentBonuses, craftingCost, craftingLevel, enhancementCost, rarityCost, salvageReward, bulkSalvagePreview, isSalvageEligible, canAfford, levelCap, itemLevelUpgradeCost, statLabel, statValue, statSprite } from '../../game/data/equipment.js'
import { deriveHeroStats } from '../../game/data/progression.js'
import { demoHeroes } from '../data/demoHeroes.js'
import { getResource } from '../../data/resources.js'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { SkillDescription } from './HeroPresentation.jsx'
import Tooltip from '../../components/Tooltip.jsx'
import Modal from '../../components/Modal.jsx'
import { compatibleEquipment, previewEquipmentChange } from '../../game/data/equipment.js'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import './EquipmentPanel.scss'

const rarityColor={Common:'var(--rarity-1)',Uncommon:'var(--rarity-2)',Rare:'var(--rarity-3)',Epic:'var(--rarity-4)',Legendary:'var(--rarity-5)'}
const seed=()=>Math.floor(Math.random()*4294967296)
const ownerName=id=>demoHeroes.find(h=>h.id===id)?.name??id
export function RarityMark({rarity}){return <span className="gear-rarity" style={{color:rarityColor[rarity]}}><Sprite name={'rarities:'+rarity.toLowerCase()} size={20}/>{rarity}</span>}
function StatList({stats}){return <div className="gear-stat-list">{Object.entries(stats).map(([key,n])=><div key={key}><span><Sprite name={statSprite(key)} size={18}/>{statLabel(key)}</span><strong>+{statValue(key,n)}</strong></div>)}</div>}
export function WeaponEffectText({definition,rarity}){
 const effect=equipmentWeaponEffects[definition.weaponEffectId]
 if(!effect)return null
 const p=effect.payload, descriptions={
  'apply-status':()=> 'Apply '+p.statusId+' for '+p.turns+' turn.',
  'bonus-damage':()=> 'Deal '+p.coefficient+'% '+p.scaling+' bonus damage (cannot crit).',
  'shield':()=> 'Grant a shield equal to '+p.maxHealthPercent+'% maximum Health.',
  'heal':()=>p.directHealthDamagePercent?'Heal '+p.directHealthDamagePercent+'% of direct Health damage, capped at '+p.capMaxHealthPercent+'% maximum Health.':'Heal '+p.coefficient+'% '+p.scaling+'.',
  'gauge-gain':()=> 'Grant '+p.amount+' Ultimate gauge.',
  'gauge-remove':()=> 'Remove '+p.amount+' Ultimate gauge.',
  'remove-buff':()=> 'Remove one positive buff.',
  'cleanse':()=> 'Cleanse one negative status.',
  'stat-modifier':()=> (p.percentagePoints>0?'+':'')+p.percentagePoints+' percentage points '+statLabel(p.stat)+' for '+p.turns+' turn.',
 }
 return <div className="gear-effect"><strong>{effect.name}</strong><p><SkillDescription text={`${getEquipmentWeaponProcChance(definition.id,rarity)}% chance when dealing direct skill damage. ${descriptions[p.type]?.()??''} Target: ${effect.target.replaceAll('-',' ')}. ${effect.chanceMode==='status-adjusted'?'Adjusted by Effect Accuracy and Resistance.':''}`}/></p></div>
}
function EquipmentIdentity({definition:d,rarity,item}){
 return <div className="gear-identity" style={{'--gear-accent':rarityColor[rarity]}}><div className="gear-art"><Sprite name={d.spriteId} size={96}/></div><div><RarityMark rarity={rarity}/><h3 className="font-accent">{d.name}</h3><span>{d.type} · <Sprite name={'attributes:'+d.primary.toLowerCase()} size={18}/> {d.primary}{item&&` · Lv. ${item.itemLevel} · +${item.enhancement}`}</span>{item&&<small>{item.equippedHeroId?'Equipped by '+ownerName(item.equippedHeroId):'Unequipped'}{item.locked?' · Locked':''}</small>}</div></div>
}
export function EquipmentDetail({item,compact=false}){
 const d=equipmentById[item.definitionId],set=equipmentSets[d.setId]
 return <div className="gear-detail" style={{'--gear-accent':rarityColor[item.rarity]}}>
   <EquipmentIdentity definition={d} rarity={item.rarity} item={item}/>
   <StatList stats={equipmentStats(item)}/>
   {!compact&&<><WeaponEffectText definition={d} rarity={item.rarity}/>{set&&<div className="gear-effect"><strong>{set.name}</strong><p><SkillDescription text={`2 pieces: +5% ${set.primary}. 4 pieces: +5% Health and Defence.`}/></p></div>}{d.family==='starter'&&<small>Starter equipment · stats only</small>}</>}
 </div>
}
function CostList({cost,resources}){return cost?<div className="gear-costs">{Object.entries(cost).map(([key,amount])=>{const r=getResource(key);return <span key={key} className={resources&&(resources[key]??0)<amount?'gear-insufficient':''}><Tooltip content={<><strong>{r?.name??statLabel(key)}</strong><p>{r?.description}</p></>}><Sprite name={r?.sprite??'resources:tempering-dust'} size={24}/></Tooltip><span><strong>{amount.toLocaleString()}</strong> {r?.name??statLabel(key)}{resources&&<small>Owned: {(resources[key]??0).toLocaleString()}</small>}</span></span>})}</div>:null}
function ItemCard({item,selected,onClick}) {
 const d=equipmentById[item.definitionId]
 return <button type="button" className={'gear-card'+(selected?' is-selected':'')} style={{'--gear-accent':rarityColor[item.rarity]}} onClick={onClick}><Sprite name={d.spriteId} size={56}/><div><strong>{d.name}</strong><small>{d.primary} · {d.slot}</small><RarityMark rarity={item.rarity}/><small>Lv. {item.itemLevel} · +{item.enhancement}{item.locked?' · Locked':''}{item.equippedHeroId?' · '+ownerName(item.equippedHeroId):''}</small></div></button>
}
export function EquipmentSelector({hero,base,slot,onClose,preferReplacement=false}){
 const {state,dispatch}=useGame()
 const equipped=getLoadout(state,hero.id),current=equipped.find(i=>equipmentById[i.definitionId].slot===slot)
 const choices=compatibleEquipment(state.equipment?.instances??[],hero,slot)
 const [selectedId,setSelectedId]=useState((preferReplacement?choices.find(i=>i.id!==current?.id)?.id:null)??current?.id??choices[0]?.id??'')
 const selected=choices.find(i=>i.id===selectedId)
 const preview=previewEquipmentChange(equipped,{...base,primary:hero.primary},slot,selected)
 const moving=selected?.equippedHeroId&&selected.equippedHeroId!==hero.id
 return <Modal isOpen onClose={onClose} size="wide" layerClassName="equipment-selector-layer" title={'Choose '+slot} description={hero.name+' · '+hero.primary+' equipment'}>
 <div className="gear-selector"><div className="gear-roster" aria-label="Compatible equipment">
 {choices.map(item=><ItemCard key={item.id} item={item} selected={item.id===selectedId} onClick={()=>setSelectedId(item.id)}/>)}
 {!choices.length&&<p>No compatible equipment. Craft or earn matching items.</p>}
 {current&&<Button variant="secondary" onClick={()=>setSelectedId('')}>Preview empty slot</Button>}
 </div><Paper tone="soft" className="gear-workbench">
 {selected?<EquipmentDetail item={selected}/>:<p>Empty slot</p>}
 <h4>Hero attribute comparison</h4>
 {preview?.changes.length?<div className="gear-comparison">{preview.changes.map(({key,before,after,delta})=><div key={key}><span><Sprite name={statSprite(key)} size={18}/>{statLabel(key)}</span><span>{statValue(key,before)} → {statValue(key,after)}</span><strong data-positive={delta>0}>{delta>0?'+':'−'}{statValue(key,Math.abs(delta))}</strong></div>)}</div>:<p>No attribute changes.</p>}
 {Object.entries(preview?.sets??{}).map(([id,count])=><div className="gear-set" key={id}><strong>{equipmentSets[id].name} · {count}/4</strong><small>{count>=2?'✓':'○'} +5% {equipmentSets[id].primary} · {count>=4?'✓':'○'} +5% Health and Defence</small></div>)}
 {moving&&<p>Equipping transfers this item from {ownerName(selected.equippedHeroId)} to {hero.name}.</p>}
 <Button disabled={selected?selected.id===current?.id:!current} onClick={()=>{if(selected)dispatch({type:'equipment/equip',payload:{id:selected.id,heroId:hero.id,confirmMove:Boolean(moving)}});else if(current)dispatch({type:'equipment/unequip',payload:{id:current.id}});onClose()}}>{selected?(moving?'Confirm transfer':'Equip selected item'):'Confirm unequip'}</Button>
 <Button variant="quiet" onClick={onClose}>Cancel</Button>
 </Paper></div></Modal>
}
export function HeroEquipment({hero,initialSlot=null}){
 const {state}=useGame(),equipped=getLoadout(state,hero.id),base=deriveHeroStats(demoHeroes.find(h=>h.id===hero.id),state.heroes.levels[hero.id]??1,state.heroes.upgradePreviews?.[hero.id],state.heroes.ranks?.[hero.id])
 const [slot,setSlot]=useState(initialSlot)
 return <div className="hero-equipment-layout"><div className="gear-loadout">{equipmentSlots.map(name=>{
 const current=equipped.find(i=>equipmentById[i.definitionId].slot===name)
 return <Paper tone="soft" key={name} className="gear-slot"><h4>{name}</h4>{current?<EquipmentDetail item={current} compact/>:<div className="gear-empty"><Sprite name={'slots:slot-'+name.toLowerCase()} size={58}/>Empty slot</div>}<Button variant="secondary" onClick={()=>setSlot(name)}>{current?'Change equipment':'Choose equipment'}</Button></Paper>
 })}</div>
 <Paper tone="soft" className="gear-bonus-summary"><h4>Equipment bonuses · {equipped.length} / {equipmentSlots.length} slots equipped</h4>{equipped.length?<StatList stats={equipmentBonuses(equipped,base)}/>:<p>Equip a compatible item to gain additional attributes and set bonuses.</p>}{Object.entries(getSetCounts(equipped)).map(([id,count])=><div className="gear-set" key={id}><strong>{equipmentSets[id].name} · {count}/4</strong><small>{count>=2?'✓':'○'} +5% {equipmentSets[id].primary} · {count>=4?'✓':'○'} +5% Health and Defence</small></div>)}</Paper>
 {slot&&<EquipmentSelector key={hero.id+slot} hero={hero} base={base} slot={slot} preferReplacement={Boolean(initialSlot)} onClose={()=>setSlot(null)}/>}</div>
}
export default function Forge({tab}){
 const [craftMode,setCraftMode]=useState('exact')
 const [craftSlot,setCraftSlot]=useState('Weapon')
 const {state,dispatch}=useGame(),toast=useToast()
 const {now}=usePlaygroundClock(),dustReady=Math.floor(accruedForgeDust(state,now).pending)
 const all=state.equipment?.instances??[],[selectedId,setSelectedId]=useState(''),[search,setSearch]=useState(''),[slot,setSlot]=useState('All'),[primary,setPrimary]=useState('All'),[family,setFamily]=useState('All'),[definitionId,setDefinitionId]=useState('militia-greatsword'),[confirm,setConfirm]=useState(null),[rarityFilter,setRarityFilter]=useState("All"),[chosen,setChosen]=useState([])
 const [upgradeTarget,setUpgradeTarget]=useState(null)
 const matches=d=>(slot==='All'||slot===d.slot)&&(primary==='All'||primary===d.primary)&&(family==='All'||family===d.family)&&d.name.toLowerCase().includes(search.toLowerCase())
 const tutorialCraft=tutorialStep(state)==='craft'
 const recipes=equipmentRoster.filter(d=>weaponCraftCompatible(state,d)&&(!tutorialCraft||(d.slot==='Weapon'&&d.family==='starter'))&&matches(d)&&(rarityFilter==='All'||rarityFilter===d.baseRarity)),visible=all.filter(i=>matches(equipmentById[i.definitionId])&&(rarityFilter==='All'||rarityFilter===i.rarity))
 const visibleEligible=visible.filter(isSalvageEligible)
 // Retain selections only while visible, valid and unequipped. Changing a filter
 // clears the selection rather than silently destroying items hidden by a filter.
 const chosenIds=chosen.filter(id=>visibleEligible.some(i=>i.id===id))
 const bulk=bulkSalvagePreview(state,chosenIds)
 const validConfirmation=confirm?.bulk&&chosenIds.length===confirm.bulk.length&&chosenIds.every(id=>confirm.bulk.includes(id))
 const resetBulk=()=>{setChosen([]);setConfirm(null)}
 const toggleSelected=id=>{setChosen(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);setConfirm(null)}

 const selected=visible.find(i=>i.id===selectedId)??visible[0],definition=recipes.find(d=>d.id===definitionId)??recipes[0]
 const craftLevel=craftingLevel(state),cost=definition?craftingCost(definition,craftLevel,craftMode):null
 const act=(type,payload,title)=>{dispatch({type,payload:{...payload,seed:seed()}});toast({title});setConfirm(null)}
 const targetLevel=selected?Math.max(selected.itemLevel+1,Math.min(levelCap(state),upgradeTarget?.id===selected.id?upgradeTarget.level:selected.itemLevel+1)):1
 const levelPurchase=itemLevelUpgradeCost(state,selected,targetLevel)
 const purchase=tab==='Enhancement'?enhancementCost(selected??{enhancement:15,rarity:'Common',itemLevel:1}):tab==='Rarity Upgrade'&&selected?rarityCost(selected):null
 return <div className="building-stack gear-forge"><div className="gear-resources">{['aether','temperingDust','temperingDust2','temperingDust3','temperingDust4','equipmentAlloy','enchantedFibre'].map(key=><span key={key} title={getResource(key)?.name}><Sprite name={getResource(key)?.sprite??'resources:tempering-dust'} size={26}/><strong>{(state.resources[key]??0).toLocaleString()}</strong></span>)}</div>
 <Paper tone="soft" className="gear-resources"><Sprite name="resources:tempering-dust" size={30}/><span>Forge production · {forgeDustRate(state).toFixed(2)} Dust/min · {dustReady} ready</span><Button size="small" disabled={!dustReady} onClick={()=>dispatch({type:"production/collect-forge"})}>Collect Dust</Button></Paper><Paper tone="soft" className="gear-resources"><span>Renewable crafting materials</span><Sprite name="resources:equipment-alloy" size={30}/><span>{passiveRate(state,'forge').toFixed(1)} Alloy/hour</span><Sprite name="resources:enchanted-fibre" size={30}/><span>{passiveRate(state,'forge-fibre').toFixed(1)} Fibre/hour</span><Button onClick={()=>{dispatch({type:'production/collect-passive',payload:'forge'});dispatch({type:'production/collect-passive',payload:'forge-fibre'})}}>Collect materials</Button></Paper><div className="gear-filters"><input placeholder="Search equipment" aria-label="Search equipment" value={search} onChange={e=>{setSearch(e.target.value);resetBulk()}}/><select aria-label="Slot" value={slot} onChange={e=>{setSlot(e.target.value);resetBulk()}}>{['All',...equipmentSlots].map(v=><option key={v}>{v}</option>)}</select><select aria-label="Primary attribute" value={primary} onChange={e=>{setPrimary(e.target.value);resetBulk()}}>{['All','Power','Magic','Focus'].map(v=><option key={v}>{v}</option>)}</select><select aria-label="Family" value={family} onChange={e=>{setFamily(e.target.value);resetBulk()}}>{['All','starter','named'].map(v=><option key={v}>{v}</option>)}</select><select aria-label="Rarity" value={rarityFilter} onChange={e=>{setRarityFilter(e.target.value);resetBulk()}}>{['All',...equipmentRarityOrder].map(r=><option key={r} value={r}>{r==='All'?'All rarities':r}</option>)}</select></div>
 {tab==='Salvage'&&<Paper tone="soft" className="gear-workbench"><h4 className="gear-action-title"><Sprite name="actions:equipment-dismantle" size={30}/>Bulk dismantling</h4><p>Only unlocked, unequipped items matching your current filters can be selected.</p><div className="gear-filters"><Button size="small" disabled={!visibleEligible.length} onClick={()=>{setChosen(visibleEligible.map(i=>i.id));setConfirm(null)}}>Select all eligible ({visibleEligible.length})</Button><Button size="small" variant="quiet" disabled={!chosenIds.length} onClick={resetBulk}>Clear selection</Button><strong>{chosenIds.length} selected</strong></div>{bulk&&<><CostList cost={bulk.rewards}/>{validConfirmation?<><p>Confirm permanent dismantling of {chosenIds.length} items.</p><Button onClick={()=>{act('equipment/salvage-bulk',{ids:chosenIds},chosenIds.length+' equipment items dismantled');resetBulk()}}>Confirm bulk dismantling</Button><Button variant="quiet" onClick={()=>setConfirm(null)}>Cancel</Button></>:<Button onClick={()=>setConfirm({bulk:[...chosenIds]})}>Dismantle selected</Button>}</>}</Paper>}
 {tab==='Crafting'?<div className="gear-layout"><div className="gear-roster">{recipes.map(d=><button type="button" key={d.id} className={'gear-card'+(d.id===definition?.id?' is-selected':'')} style={{'--gear-accent':rarityColor[d.baseRarity]}} onClick={()=>setDefinitionId(d.id)}><Sprite name={d.spriteId} size={56}/><div><strong>{d.name}</strong><small>{d.primary} · {d.type}</small><RarityMark rarity={d.baseRarity}/></div></button>)}</div>{definition?<Paper tone="soft" className="gear-workbench"><EquipmentIdentity definition={definition} rarity={definition.baseRarity}/><div className="gear-effect"><strong><Sprite name={statSprite(definition.mainStat)} size={22}/> {statLabel(definition.mainStat)}</strong><p>Primary stat · Secondary rolls are generated when crafted.</p></div><WeaponEffectText definition={definition} rarity={definition.baseRarity}/><label>Crafting method<select value={craftMode} onChange={e=>setCraftMode(e.target.value)}>{!tutorialCraft&&<><option value="random">Random item</option><option value="slot">Selected slot</option></>}<option value="exact">Exact recipe</option></select></label>{craftMode==='slot'&&<select value={craftSlot} onChange={e=>setCraftSlot(e.target.value)}>{equipmentSlots.map(s=><option key={s}>{s}</option>)}</select>}<p>Crafted item level: {craftLevel} · Highest cleared campaign chapter.</p><CostList cost={cost} resources={state.resources}/>{!namedCraftUnlocked(state,definition)&&<p>Locked recipe — clear 5-10 and obtain this equipment first.</p>}<Button icon={<Sprite name="actions:equipment-crafting" size={26}/>} disabled={!canAfford(state.resources,cost)||(craftMode==='exact'&&!namedCraftUnlocked(state,definition))} onClick={()=>{act('equipment/craft',{definitionId:definition.id,itemLevel:craftLevel,mode:craftMode,slot:craftSlot},'Equipment crafted');setSelectedId('gear-'+(state.equipment?.nextId??1))}}>Craft {craftMode==='exact'?definition.name:craftMode==='slot'?craftSlot:'random item'}</Button></Paper>:<p>No matching recipes.</p>}</div>:
 <div className="gear-layout"><div className="gear-roster">{visible.map(i=><div className="gear-select-row" key={i.id}>{tab==='Salvage'&&<input type="checkbox" aria-label={'Select '+equipmentById[i.definitionId].name+' '+i.id} checked={chosenIds.includes(i.id)} disabled={!isSalvageEligible(i)} onChange={()=>toggleSelected(i.id)}/>}<ItemCard item={i} selected={i.id===selected?.id} onClick={()=>{setSelectedId(i.id);setConfirm(null)}}/></div>)}{!visible.length&&<p>No matching equipment. Craft an item or earn one in campaign.</p>}</div>
 {selected&&<Paper tone="soft" className="gear-workbench"><EquipmentDetail item={selected}/>
 {tab==='Inventory'&&<Button variant="secondary" onClick={()=>act('equipment/lock',{id:selected.id},selected.locked?'Equipment unlocked':'Equipment locked')}>{selected.locked?'Unlock item':'Lock item'}</Button>}
 {tab==='Enhancement'&&<><h4>Item level · {selected.itemLevel} / {levelCap(state)}</h4>{levelPurchase?<><label className="building-field">Target item level<input type="number" min={selected.itemLevel+1} max={levelCap(state)} value={targetLevel} onChange={e=>setUpgradeTarget({id:selected.id,level:Math.floor(Number(e.target.value)||selected.itemLevel+1)})}/></label><div className="gear-effect">Main stat at level {targetLevel}: <strong>{statValue(equipmentById[selected.definitionId].mainStat,equipmentStats({...selected,itemLevel:targetLevel})[equipmentById[selected.definitionId].mainStat])}</strong></div><CostList cost={levelPurchase} resources={state.resources}/><Button icon={<Sprite name="actions:equipment-level-up" size={26}/>} disabled={!canAfford(state.resources,levelPurchase)} onClick={()=>act('equipment/level-up',{id:selected.id,itemLevel:targetLevel},'Item level increased')}>Level up to {targetLevel}</Button></>:<p>Current Forge item-level limit reached. Upgrade the Forge to unlock more levels.</p>}<h4>Enhancement · +{selected.enhancement} / +15</h4><div className="gear-enhancement">{Array.from({length:15},(_,i)=><span key={i} className={(i<selected.enhancement?'is-done ':'')+((i+1)%3===0?'milestone':'')} title={(i+1)%3===0?'Secondary stat roll':'Main stat growth'}>{i+1}</span>)}</div><p>Guaranteed success. Every third level unlocks or improves a secondary stat.</p>{purchase?<><div className="gear-effect">Main stat after enhancement: <strong>{statValue(equipmentById[selected.definitionId].mainStat,equipmentStats({...selected,enhancement:selected.enhancement+1})[equipmentById[selected.definitionId].mainStat])}</strong></div><CostList cost={purchase} resources={state.resources}/><Button icon={<Sprite name="actions:equipment-enhancement" size={26}/>} disabled={!canAfford(state.resources,purchase)} onClick={()=>act('equipment/enhance',{id:selected.id},'Equipment enhanced')}>Enhance to +{selected.enhancement+1}</Button></>:<p>Maximum enhancement reached.</p>}</>}
 {tab==='Rarity Upgrade'&&<><h4>Rarity upgrade</h4>{purchase?<><div className="gear-rarity-flow"><RarityMark rarity={selected.rarity}/><Sprite name="actions:rarity-upgrade" size={30}/><RarityMark rarity={getNextEquipmentRarity(selected.definitionId,selected.rarity)}/></div><p>Retains all enhancement levels and rolls. Gains one secondary roll; increases the stat budget and named weapon proc chance.</p><CostList cost={purchase} resources={state.resources}/><Button disabled={!canAfford(state.resources,purchase)} onClick={()=>act('equipment/rarity',{id:selected.id},'Rarity upgraded')}>Upgrade rarity</Button></>:<p>Maximum rarity for this item family.</p>}</>}
 {tab==='Salvage'&&<><h4 className="gear-action-title"><Sprite name="actions:equipment-dismantle" size={30}/>Dismantling return</h4><CostList cost={salvageReward(selected)}/>{selected.locked||selected.equippedHeroId?<p>Unlock and unequip this item before dismantling it.</p>:confirm===selected.id?<><p>This permanently destroys the item.</p><Button onClick={()=>act('equipment/salvage',{id:selected.id},'Equipment dismantled')}>Confirm dismantling</Button> <Button variant="quiet" onClick={()=>setConfirm(null)}>Cancel</Button></>:<Button onClick={()=>setConfirm(selected.id)}>Dismantle</Button>}</>}
 </Paper>}</div>}</div>
}
