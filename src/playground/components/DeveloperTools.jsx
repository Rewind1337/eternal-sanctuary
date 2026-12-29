import { equipmentRoster,equipmentById,equipmentFamilies } from '../../game/data/equipmentRoster.js'
import { maxEquipmentItemLevel } from '../../game/data/equipment.js'
import { progression } from '../../game/data/progression.js'
import { allVisualSuites } from '../data/visualTesting.js'
import { useState } from 'react'
import { Clock, Database, Users, Package, Home, Search } from 'lucide-react'
import Modal from '../../components/Modal.jsx'
import Paper from '../../components/Paper.jsx'
import Button from '../../components/Button.jsx'
import Tabs from '../../components/Tabs.jsx'
import Badge from '../../components/Badge.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { resources } from '../../data/resources.js'
import { useGame } from '../../game/state/GameContext.js'
import { useToast } from '../../components/ToastContext.js'
import { downloadGameSave } from '../../game/state/saveService.js'
import { usePlaygroundClock } from '../../game/state/usePlaygroundClock.js'
import { MAX_CLOCK_OFFSET_MS } from '../../utility/time.js'
import { demoHeroes } from '../data/demoHeroes.js'
import { buildings } from '../data/buildings.js'
import './DeveloperTools.scss'

const tabs = [
  {id:'Visual',label:'Visual Testing'},
  { id: 'Items', label: 'Items', icon: <Package size={17}/> },
  { id: 'Equipment', label: 'Equipment', icon: <Package size={17}/> },
  { id: 'Heroes', label: 'Heroes', icon: <Users size={17}/> },
  { id: 'Time', label: 'Time', icon: <Clock size={17}/> },
  { id: 'Progression', label: 'Progression', icon: <Home size={17}/> },
  { id: 'Save', label: 'Save scenarios', icon: <Database size={17}/> },
]
const format = value => value.toLocaleString()
const validNumber = (value, min, max = Number.MAX_SAFE_INTEGER) => value !== '' && Number.isSafeInteger(Number(value)) && Number(value) >= min && Number(value) <= max

function DeveloperTools({ onClose, onLoadScenario,onStartVisualTesting }) {
  const { state, dispatch, saveStatus } = useGame()
  const toast = useToast()
  const { now } = usePlaygroundClock()
  const [tab, setTab] = useState('Items')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [itemId, setItemId] = useState('aether')
  const [amount, setAmount] = useState('100')
  const [gearId,setGearId]=useState('ironwake')
  const [gearRarity,setGearRarity]=useState('Rare')
  const [gearLevel,setGearLevel]=useState('1')
  const [heroSearch, setHeroSearch] = useState('')
  const [heroId, setHeroId] = useState(demoHeroes[0].id)
  const [heroLevel, setHeroLevel] = useState('1')
  const [minutes, setMinutes] = useState('15')
  const [buildingId, setBuildingId] = useState(buildings[0].id)
  const [buildingLevel, setBuildingLevel] = useState('1')
  const [accountLevel, setAccountLevel] = useState(String(state.account.level))
  const [cleared, setCleared] = useState(String(Math.max(0, ...state.campaign.clearedStages)))
  const [pendingScenario, setPendingScenario] = useState(null)
  const categories = [...new Set(resources.map(item => item.category))]
  const visibleItems = resources.filter(item => (category === 'all' || item.category === category) && item.name.toLowerCase().includes(search.toLowerCase()))
  const item = visibleItems.find(entry => entry.id === itemId) ?? visibleItems[0]
  const balance = item ? state.resources[item.resourceKey] ?? 0 : 0
  const owned = state.heroes.ownedHeroIds
  const visibleHeroes = demoHeroes.filter(hero => (hero.name + ' ' + hero.title + ' ' + hero.aspect + ' ' + hero.rank).toLowerCase().includes(heroSearch.toLowerCase()))
  const hero = visibleHeroes.find(entry => entry.id === heroId) ?? visibleHeroes[0]
  const building = buildings.find(entry => entry.id === buildingId)
  const currentBuilding = state.sanctuary.buildings.find(entry => entry.buildingId === buildingId)
  const elapsedMinutes = Math.max(0, Math.floor((now - state.campaign.idle.lastCollectedAt) / 60000))
  const offset = state.playground.clockOffsetMs

  function applyResource(operation) {
    if (!item || !validNumber(amount, 0) || (operation === 'add' && !Number.isSafeInteger(balance + Number(amount)))) return
    dispatch({ type: 'playground/resource', payload: { resource: item.resourceKey, amount: Number(amount), operation } })
    toast({ title: item.name + ' updated', description: 'The new balance is reflected in the shared inventory.' })
  }

  function advanceTime(value) {
    if (!validNumber(value, 1, Math.floor((MAX_CLOCK_OFFSET_MS - offset) / 60000))) return
    dispatch({ type: 'playground/advance-time', payload: { milliseconds: Number(value) * 60000 } })
    toast({ title: 'Game clock advanced', description: format(Number(value)) + ' minute(s) skipped. Collect rewards manually.' })
  }

  function unlock(ids) {
    dispatch({ type: 'playground/unlock-heroes', payload: { heroIds: ids } })
    toast({ title: 'Hero collection updated', description: 'Developer unlocks do not count as summons.' })
  }

  return <Modal isOpen onClose={onClose} title="Developer Tools" eyebrow="PLAYGROUND ONLY" description="Modify the current local test account. Changes are saved automatically; final game rules are not changed." size="wide">
    <div className="developer-tools">
      <div className="developer-tools__summary"><Badge variant="gold">{state.playground.scenario === 'fresh' ? 'Clean account' : 'Demo account'}</Badge><Badge>{owned.length} / {demoHeroes.length} heroes</Badge><Badge>{format(state.resources.aether)} Aether</Badge><Badge>Save: {saveStatus}</Badge></div>
      <Tabs tabs={tabs} value={tab} onChange={setTab} ariaLabel="Developer tools sections"/>
      {tab === 'Visual' && <Paper tone="soft" className="developer-tools__panel"><h3>Visual feedback suites</h3><p>Separate demo preview. For mobile portrait, capture one screenshot per step at the actual phone viewport, with the resolution label visible. Use Next or the step selector; ⇅ moves controls if they cover content. F7 previous · F8 next · F9 hide/show controls.</p>{[...allVisualSuites.filter(s=>s.status!=='done'),...allVisualSuites.filter(s=>s.status==='done')].map(suite=><Paper key={suite.id} tone="soft"><h4>{suite.label}</h4><Badge variant={suite.status==='done'?'gold':'neutral'}>{suite.status}</Badge><details><summary>{suite.steps.length} screenshot steps</summary><ol>{suite.steps.map(step=><li key={step.id}>{step.label}</li>)}</ol></details><Button onClick={()=>onStartVisualTesting?.(suite.id)}>Start {suite.steps.length}-screen session</Button></Paper>)}</Paper>}
      {tab === 'Items' && <div className="developer-tools__split">
        <Paper tone="soft" className="developer-tools__panel">
          <label>Search items <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search material, currency…"/></label>
          <label>Category<select value={category} onChange={e => setCategory(e.target.value)}><option value="all">All categories</option>{categories.map(key => <option key={key} value={key}>{key}</option>)}</select></label>
          <div className="developer-tools__list" aria-label="Available items">{visibleItems.map(entry => <button type="button" key={entry.id} className="developer-tools__entry" aria-pressed={entry.id === item?.id} onClick={() => setItemId(entry.id)}><Sprite name={entry.sprite} size={34}/><span>{entry.name}<small>{entry.category}</small></span><strong>{format(state.resources[entry.resourceKey] ?? 0)}</strong></button>)}{!visibleItems.length && <p>No matching items.</p>}</div>
        </Paper>
        {item && <Paper tone="ornate" className="developer-tools__panel"><Sprite name={item.sprite} size={82}/><h3>{item.name}</h3><span>Owned: <strong>{format(balance)}</strong></span><p>{item.description}</p><label>Quantity<input type="number" min="0" step="1" value={amount} onChange={e => setAmount(e.target.value)}/></label>
          <div className="developer-tools__actions">{[1,10,100,1000,10000].map(value => <Button key={value} size="small" variant="quiet" onClick={() => setAmount(String(value))}>{format(value)}</Button>)}</div>
          <div className="developer-tools__actions"><Button disabled={!validNumber(amount,1) || !Number.isSafeInteger(balance+Number(amount))} onClick={() => applyResource('add')}>Give</Button><Button disabled={!validNumber(amount,0)} onClick={() => applyResource('set')}>Set balance</Button><Button variant="quiet" disabled={!validNumber(amount,1)} onClick={() => applyResource('remove')}>Remove</Button></div>
          {item.resourceKey === 'expeditionEnergy' && <p>Energy is capped at {state.resources.expeditionEnergyCap}.</p>}
        </Paper>}
      </div>}
      {tab === 'Equipment' && <Paper tone="soft" className="developer-tools__panel"><h3>Grant equipment instance</h3><label>Definition<select value={gearId} onChange={e=>{setGearId(e.target.value);setGearRarity(equipmentById[e.target.value].baseRarity)}}>{equipmentRoster.map(d=><option key={d.id} value={d.id}>{d.name} · {d.primary}</option>)}</select></label><label>Rarity<select value={gearRarity} onChange={e=>setGearRarity(e.target.value)}>{equipmentFamilies[equipmentById[gearId].family].rarities.map(r=><option key={r}>{r}</option>)}</select></label><label>Item level<input type="number" min="1" max={maxEquipmentItemLevel} value={gearLevel} onChange={e=>setGearLevel(e.target.value)}/></label><Button disabled={!validNumber(gearLevel,1,maxEquipmentItemLevel)} onClick={()=>{dispatch({type:'playground/grant-equipment',payload:{definitionId:gearId,rarity:gearRarity,itemLevel:Number(gearLevel),seed:Math.floor(Math.random()*4294967296)}});toast({title:'Equipment added'})}}>Grant equipment</Button></Paper>}
      {tab === 'Heroes' && <div className="developer-tools__split">
        <Paper tone="soft" className="developer-tools__panel"><label><span><Search size={14}/> Search roster</span><input value={heroSearch} onChange={e => setHeroSearch(e.target.value)} placeholder="Name, Aspect or rank"/></label>
          <div className="developer-tools__list">{visibleHeroes.map(entry => <button key={entry.id} type="button" className="developer-tools__entry" data-aspect={entry.aspect.toLowerCase()} aria-pressed={entry.id === hero?.id} onClick={() => {setHeroId(entry.id);setHeroLevel(String(state.heroes.levels[entry.id] ?? 1))}}><Sprite name={'heroes:'+entry.id+'/'+entry.id+'_circle'} size={42}/><span>{entry.name}<small>{entry.aspect} · {entry.rank}</small></span><Badge>{owned.includes(entry.id) ? 'Owned' : 'Locked'}</Badge></button>)}{!visibleHeroes.length && <p>No matching heroes.</p>}</div>
          <Button disabled={owned.length >= demoHeroes.length} onClick={() => unlock(demoHeroes.map(entry => entry.id))}>Unlock all 25 heroes</Button>
        </Paper>
        {hero && <Paper tone="ornate" className="developer-tools__panel" data-aspect={hero.aspect.toLowerCase()}>
          <Sprite name={'heroes:'+hero.id+'/'+hero.id+'_full'} size={120}/><h3>{hero.name} — {hero.title}</h3><p>{hero.aspect} · Rank {hero.rank}</p>
          <Button disabled={owned.includes(hero.id)} onClick={() => unlock([hero.id])}>{owned.includes(hero.id) ? 'Already owned' : 'Unlock hero'}</Button>
          <label>Hero level (current: {state.heroes.levels[hero.id] ?? '—'})<input type="number" min="1" max={progression.levelCap} step="1" value={heroLevel} onChange={e => setHeroLevel(e.target.value)}/></label>
          <Button disabled={!owned.includes(hero.id) || !validNumber(heroLevel,1,progression.levelCap)} onClick={() => dispatch({type:'hero/set-level',payload:{heroId:hero.id,level:Number(heroLevel)}})}>Set level</Button><p>Levels are saved and used for campaign combat stat scaling.</p>
        </Paper>}
      </div>}
      {tab === 'Time' && <div className="developer-tools__split">
        <Paper tone="soft" className="developer-tools__panel"><h3>Advance game time</h3><strong>{new Date(now).toLocaleString()}</strong><p>Virtual time advanced: {format(Math.floor(offset / 60000))} min</p><div className="developer-tools__actions">{[[1,'+1 min'],[5,'+5 min'],[15,'+15 min'],[60,'+1 hour'],[360,'+6 hours'],[1440,'+1 day'],[10080,'+1 week']].map(([value,label]) => <Button key={value} disabled={offset + value*60000 > MAX_CLOCK_OFFSET_MS} size="small" onClick={() => advanceTime(value)}>{label}</Button>)}</div><label>Custom minutes<input type="number" min="1" step="1" value={minutes} onChange={e => setMinutes(e.target.value)}/></label><Button disabled={!validNumber(minutes,1,Math.floor((MAX_CLOCK_OFFSET_MS-offset)/60000))} onClick={()=>advanceTime(minutes)}>Skip time</Button><p>Applies to campaign idle rewards and the currently open crop, expedition, operation and Laboratory timers. It does not auto-claim rewards or execute battles. Open the tools inside a building to keep its temporary session alive.</p></Paper>
        <Paper tone="ornate" className="developer-tools__panel"><Sprite name="interface_rewards:chest_bronze" size={88}/><h3>Campaign idle reward</h3><span>Elapsed: {format(elapsedMinutes)} min</span><strong>{format(elapsedMinutes*state.campaign.idle.aetherPerMinute)} Aether pending</strong><Badge>{elapsedMinutes >= 15 ? 'Ready to claim' : 'Accumulating'}</Badge><Button variant="quiet" onClick={() => dispatch({type:'playground/reset-idle',payload:{now:Date.now()}})}>Reset idle countdown</Button><p>Time skipping is saved. Reloading a scenario resets the clock offset.</p></Paper>
      </div>}
      {tab === 'Progression' && <div className="developer-tools__split">
        <Paper tone="soft" className="developer-tools__panel"><h3>Account and campaign</h3><label>Account level<input type="number" min="1" max="1000" value={accountLevel} onChange={e => setAccountLevel(e.target.value)}/></label><Button disabled={!validNumber(accountLevel,1,1000)} onClick={() => dispatch({type:'playground/account-level',payload:{level:Number(accountLevel)}})}>Set account level</Button><label>Mark Chapter 1 cleared through stage (0–10)<input type="number" min="0" max="10" value={cleared} onChange={e => setCleared(e.target.value)}/></label><Button disabled={!validNumber(cleared,0,10)} onClick={() => dispatch({type:'playground/campaign-progress',payload:{stage:Number(cleared)}})}>Apply stage progress</Button><p>Next unlocked stage: {state.campaign.maxUnlockedStage}. No combat or reward grants are executed.</p></Paper>
        <Paper tone="ornate" className="developer-tools__panel" style={{'--tool-accent':building?.color}}><h3>Building level</h3><label>Building<select value={buildingId} onChange={e=>{setBuildingId(e.target.value);setBuildingLevel(String(state.sanctuary.buildings.find(b=>b.buildingId===e.target.value)?.level??1))}}>{buildings.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label><Sprite name={'buildings:'+buildingId} size={90}/><label>Level (current: {currentBuilding?.level})<input type="number" min="1" max="100" value={buildingLevel} onChange={e => setBuildingLevel(e.target.value)}/></label><Button disabled={!validNumber(buildingLevel,1,100)} onClick={()=>dispatch({type:'playground/building-level',payload:{buildingId,level:Number(buildingLevel)}})}>Set building level</Button><p>All buildings remain accessible in the Playground. Real unlock and upgrade rules are pending.</p></Paper>
      </div>}
      {tab === 'Save' && <div className="developer-tools__panel">
        <Paper tone="ornate" className="developer-tools__panel"><h3>Local save backup</h3><p>Export your current state before replacing it. Import backups via Settings → Data.</p><Button onClick={()=>{try{downloadGameSave(state);toast({title:'Save backup exported'})}catch{toast({title:'Backup failed',variant:'warning'})}}}>Export current save</Button></Paper>
        <div className="developer-tools__split"><Paper tone="soft" className="developer-tools__panel"><h3>Clean account / tutorial</h3><p>Zero items, no heroes, empty formations, no completed campaign stages or summons, Level 1 buildings and the introduction replay. This is a blank test fixture, not the final starting economy.</p><Button onClick={()=>setPendingScenario('fresh')}>Load clean account</Button></Paper><Paper tone="soft" className="developer-tools__panel"><h3>Stocked demo</h3><p>Restore the original five-hero demo account, sample resources and initial campaign progress for UI testing.</p><Button onClick={()=>setPendingScenario('demo')}>Restore demo</Button></Paper></div>
        {pendingScenario && <Paper tone="raised" className="developer-tools__panel developer-tools__danger"><h3>Replace this local save?</h3><p>This replaces current progress, resets the simulated clock and closes all active preview screens. Download a backup first if you need to keep your current account.</p><div className="developer-tools__actions"><Button variant="quiet" onClick={()=>setPendingScenario(null)}>Cancel</Button><Button onClick={()=>onLoadScenario(pendingScenario)}>Confirm {pendingScenario === 'fresh' ? 'clean account' : 'demo reset'}</Button></div></Paper>}
      </div>}
    </div>
  </Modal>
}

export default DeveloperTools
