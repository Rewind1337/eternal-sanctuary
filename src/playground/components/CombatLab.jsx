import { useGame } from '../../game/state/GameContext.js'
import { getLoadout } from '../../game/data/equipment.js'
import { useEffect, useRef, useState } from 'react'
import { FlaskConical, Play, RotateCcw, ArrowLeftRight, Skull } from 'lucide-react'
import BattlePreview from './BattlePreview.jsx'
import Modal from '../../components/Modal.jsx'
import Paper from '../../components/Paper.jsx'
import Button from '../../components/Button.jsx'
import Badge from '../../components/Badge.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import Tabs from '../../components/Tabs.jsx'
import { Sprite, getSpriteUrl, enemySpriteKey } from '../../data/spriteDatabase.jsx'
import { FORMATION_ORDER } from '../../game/combat/combatEngine.js'
import { createLabSession, createLabConfig, LAB_DEFAULT_MODIFIERS, LAB_RUN_COUNTS, LAB_STAT_FIELDS, validateLabConfig, labRoster } from '../../game/combat/combatLab.js'
import { demoHeroes } from '../data/demoHeroes.js'
import { enemyRoster } from '../../game/data/enemyRoster.js'
import { UnitAbilityIcons } from './HeroPresentation.jsx'
import './CombatLab.scss'

const sideLabel = { ally: 'Allied team', enemy: 'Enemy team' }
const statLabel = { health: 'Health', offence: 'Power / Magic / Focus', defence: 'Defence', speed: 'Speed' }
const outcomeLabel = { victory: 'Allied victories', defeat: 'Enemy victories', draw: 'Draws', timeout: 'Action limits' }
const fmt = value => Number(value).toLocaleString(undefined, { maximumFractionDigits: 1 })
const percent = value => fmt(value * 100) + '%'
const heroById = new Map(labRoster.map(unit => [unit.id, unit]))
const PAGE_SIZE = 30

function FormationEditor({ side, config, onChange, disabled }) {
  const slots = config[side]
  const setSlot = (index, id) => onChange(current => ({ ...current, [side]: current[side].map((value, i) => i === index ? id || null : value) }))
  const setModifier = (field, value) => onChange(current => ({ ...current, modifiers: { ...current.modifiers, [side]: { ...current.modifiers[side], [field]: value === '' ? '' : Number(value) } } }))
  return <Paper tone="raised" className="combat-lab__formation" data-side={side}>
    <div className="combat-lab__section-heading"><h3>{sideLabel[side]}</h3><Badge>{slots.filter(Boolean).length}/5</Badge></div>
    {side === 'enemy' && <label>Standalone Boss test<select disabled={disabled} value="" onChange={event => { if (event.target.value) onChange(current => ({...current, enemy: [event.target.value, null, null, null, null]})) }}><option value="">Choose one of five Bosses…</option>{enemyRoster.filter(unit => unit.classification === 'Boss').map(unit => <option key={unit.id} value={unit.id}>{unit.name} · {unit.aspect}</option>)}</select></label>}
    <div className="combat-lab__slots">
      {slots.map((id,index) => {
        const hero = heroById.get(id)
        const group = hero?.classification ? 'enemies' : 'heroes'
        const portrait = hero?.classification ? enemySpriteKey(hero, 'portrait') : id+'/'+id+'_portrait'
        const basic = hero?.skills?.basic ?? hero?.basicSkill
        const ultimate = hero?.skills?.ultimate ?? hero?.ultimateSkill
        return <div key={FORMATION_ORDER[index]} className="combat-lab__slot">
          <div className="combat-lab__portrait" data-aspect={hero?.aspect?.toLowerCase()}>{hero ? getSpriteUrl(group,portrait) ? <Sprite name={group+':'+portrait} size="100%"/> : <Skull size={20} aria-hidden="true"/> : <span>—</span>}</div>
          <label><span>{FORMATION_ORDER[index]} · {index < 2 ? 'Front' : 'Rear'}</span><select disabled={disabled} value={id ?? ''} onChange={event => setSlot(index,event.target.value)}>
            <option value="">Empty</option>
            <optgroup label="Heroes">{demoHeroes.map(option => <option key={option.id} value={option.id} disabled={option.id !== id && slots.includes(option.id)}>{option.name} · {option.aspect} · {option.rank}</option>)}</optgroup>{['Regular','Elite','Boss'].map(kind => <optgroup key={kind} label={kind+' enemies'}>{enemyRoster.filter(option => option.classification === kind).map(option => <option key={option.id} value={option.id}>{option.name} · {option.aspect}</option>)}</optgroup>)}
          </select></label>
          {hero && <div className="combat-lab__ability-preview"><small title={'Basic: '+basic?.name+(ultimate ? ' · Ultimate: '+ultimate.name : ' · No Ultimate')+(hero.passive ? ' · Passive: '+hero.passive.name : '')}>{hero.classification ?? hero.rank} · {hero.aspect}</small><UnitAbilityIcons unit={hero} size={26}/></div>}
        </div>
      })}
    </div>
    <div className="combat-lab__section-heading"><h4>Test stat modifiers</h4><Button size="small" variant="quiet" disabled={disabled} onClick={() => onChange(current => ({ ...current, modifiers: { ...current.modifiers, [side]: { ...LAB_DEFAULT_MODIFIERS } } }))}>Reset</Button></div>
    <div className="combat-lab__modifiers">{LAB_STAT_FIELDS.map(field => <label key={field}>{statLabel[field]}<span><input disabled={disabled} type="number" min={25} max={400} value={config.modifiers[side][field]} onChange={event => setModifier(field,event.target.value)}/>%</span></label>)}</div>
  </Paper>
}

function ResultSummary({ result, pinned }) {
  const { outcomes, runs, sides } = result
  const difference = pinned ? (outcomes.victory / runs - pinned.outcomes.victory / pinned.runs) * 100 : null
  return <>
    <div className="combat-lab__outcomes">{Object.entries(outcomes).map(([outcome,count]) => <Paper tone="soft" key={outcome} className="combat-lab__metric" data-outcome={outcome}><small>{outcomeLabel[outcome]}</small><strong>{percent(count / runs)}</strong><span>{count} / {runs}</span></Paper>)}</div>
    <div className="combat-lab__distribution" aria-label="Outcome distribution">{Object.entries(outcomes).map(([outcome,count]) => count > 0 && <span key={outcome} data-outcome={outcome} style={{width:(count/runs*100)+"%"}} title={outcomeLabel[outcome]+': '+count}/>)}</div>
    <div className="combat-lab__metrics"><div><small>Mean actions</small><strong>{fmt(result.meanActions)}</strong><span>{result.shortest}–{result.longest} range</span></div><div><small>Mean queue time (engine units)</small><strong>{fmt(result.meanTime)}</strong></div><div><small>Allied mean damage</small><strong>{fmt(sides.ally.damage)}</strong></div><div><small>Enemy mean damage</small><strong>{fmt(sides.enemy.damage)}</strong></div>{pinned && <div><small>Allied win rate vs pinned</small><strong>{difference > 0 ? '+' : ''}{fmt(difference)} pp</strong><span>Pinned {pinned.runs} runs · seed {pinned.config.seed}</span></div>}</div>
    <p className="combat-lab__note">Seed {result.config.seed} · {runs} runs · limit {result.config.maximumActions} actions per battle. Damage includes absorbed shields; unattributed damage (including turn-start DoT) averages {fmt(sides.ally.unattributed)} against enemies and {fmt(sides.enemy.unattributed)} against allies. Timeout is not a defeat or victory.</p>
    {['ally','enemy'].map(side => <div key={side} className="combat-lab__table-block"><h3>{sideLabel[side]} · mean contribution per fight</h3><div className="combat-lab__table-scroll"><table><thead><tr>{['Combatant / slot','Damage','HP damage','Shield damage','Received','Healing','Shielding','Basic','Ultimate','Crit hits','Reactions','Weapon procs','Survival'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>
      {result.average.filter(row => row.side===side).map(row => <tr key={row.id}><th>{row.name} <small>{row.position}</small></th>{['damage','healthDamage','shieldDamage','received','healing','shielding','basics','ultimates'].map(key => <td key={key}>{fmt(row[key])}</td>)}<td>{percent(row.critRate)}</td><td>{fmt(row.reactions)}</td><td>{fmt(row.weaponProcs)}</td><td>{percent(row.survived)}</td></tr>)}
    </tbody></table></div></div>)}
  </>
}

function EventTrace({ result }) {
  const [filter, setFilter] = useState('all')
  const [action, setAction] = useState('')
  const [page, setPage] = useState(0)
  const { first } = result
  const units = new Map(first.units.map(unit => [unit.id, unit]))
  const name = id => id ? (units.get(id)?.name ?? id)+' ('+(units.get(id)?.side ?? '?')+')' : '—'
  const types = [...new Set(first.events.map(event => event.type))]
  const events = first.events.filter(event => (filter === 'all' || event.type === filter) && (action === '' || event.action === Number(action)))
  const pages = Math.max(1,Math.ceil(events.length/PAGE_SIZE))
  return <div className="combat-lab__trace">
    <div className="combat-lab__section-heading"><h3>First trial · seed {first.seed}</h3><Badge>{first.status} · {first.actionCount} actions</Badge></div>
    <div className="combat-lab__trace-filters"><label>Event type<select value={filter} onChange={event => { setFilter(event.target.value); setPage(0) }}><option value="all">All events</option>{types.map(type => <option key={type}>{type}</option>)}</select></label><label>Action number<input type="number" min={0} max={first.actionCount} value={action} placeholder="All actions" onChange={event => { setAction(event.target.value); setPage(0) }}/></label><div className="combat-lab__pagination"><span>{events.length} events · {page+1}/{pages}</span><Button size="small" disabled={page===0} onClick={() => setPage(current => current-1)}>Previous</Button><Button size="small" disabled={page+1>=pages} onClick={() => setPage(current => current+1)}>Next</Button></div></div>
    <div className="combat-lab__table-scroll"><table><thead><tr><th>Action / time</th><th>Event</th><th>Source</th><th>Target</th><th>Details</th></tr></thead><tbody>
      {events.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).map((event,index) => <tr key={page*PAGE_SIZE+index}>
        <td>{event.action} / {fmt(event.time)}</td><td>{event.type}</td><td>{name(event.sourceId ?? event.unitId)}</td><td>{event.targetIds?.map(name).join(', ') || name(event.targetId)}</td>
        <td>{event.type === 'damage' ? <><strong>{fmt(event.amount)} applied</strong> ({fmt(event.healthDamage)} HP + {fmt(event.shieldDamage)} shield){event.critical && ' · Critical'} · {event.damageKind}{event.calculation && <details><summary>Damage calculation</summary><div>{event.calculation.scaling} {fmt(event.calculation.scalingValue)} × {fmt(event.calculation.coefficient)}% = {fmt(event.calculation.raw)} raw</div><div>Defence ×{fmt(event.calculation.defenceMultiplier*100)}% · Aspect ×{fmt(event.calculation.aspectMultiplier*100)}% · Other ×{fmt(event.calculation.modifier*100)}% · Crit ×{fmt(event.calculation.criticalMultiplier*100)}%</div><div>Before absorption / overkill: {fmt(event.calculation.amount)}</div></details>}</> : [event.skillName,event.skillSlot,event.statusId,event.reaction,event.reason,event.result,event.cause,event.amount !== undefined ? fmt(event.amount):null,event.turns !== undefined ? event.turns+' turns':null].filter(Boolean).join(' · ') || '—'}</td>
      </tr>)}
      {!events.length && <tr><td colSpan={5}>No matching events.</td></tr>}
    </tbody></table></div>
  </div>
}

export default function CombatLab({ onClose }) {
  const {state:gameState}=useGame()
  const [watch,setWatch]=useState(null)
  const [field,setFieldAspect]=useState('Verdant')
  const [useGear,setUseGear]=useState(false)
  const [config, setConfig] = useState(createLabConfig)
  const [result, setResult] = useState(null)
  const [pinned, setPinned] = useState(null)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('Overview')
  const worker = useRef(null)
  useEffect(() => () => worker.current?.terminate(), [])
  const running = progress !== null
  const setField = (field,value) => setConfig(current => ({ ...current,[field]:value }))
  function cancel() {
    worker.current?.terminate()
    worker.current = null
    setProgress(null)
  }
  function snapshot(){return {...config,gearLoadouts:useGear?Object.fromEntries(gameState.heroes.ownedHeroIds.map(id=>[id,getLoadout(gameState,id)])):{}}}
  function watchBattle(){
    setError('')
    try {setWatch(createLabSession(snapshot()))} catch(issue){setError(issue.message)}
  }
  function start() {
    setError('')
    try {
      validateLabConfig(config)
      const active = new Worker(new URL('../../game/combat/combatLab.worker.js', import.meta.url), { type:'module' })
      worker.current = active
      setProgress({completed:0,total:config.runs})
      active.onmessage = ({ data }) => {
        if (worker.current !== active) return
        if (data.type === 'progress') setProgress(data)
        else {
          if (data.type === 'result') { setResult(data.result); setTab('Overview') }
          else setError(data.message || 'Simulation failed.')
          cancel()
        }
      }
      active.onerror = event => {
        if (worker.current !== active) return
        setError(event.message || 'Simulation worker failed.')
        cancel()
      }
      active.postMessage(snapshot())
    } catch (issue) { setError(issue.message); cancel() }
  }
  function swap() {
    setConfig(current => ({ ...current, ally:current.enemy, enemy:current.ally, modifiers:{ ally:current.modifiers.enemy, enemy:current.modifiers.ally } }))
  }
  function exportReport() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(result,null,2)], {type:'application/json'}))
    const link = document.createElement('a')
    link.href=url
    link.download='combat-lab-seed-'+result.config.seed+'.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  if(watch)return <BattlePreview initialSession={watch} sandbox stage={{stage:1,chapter:{number:1,name:'Combat Lab',aspect:field}}} onExit={()=>setWatch(null)}/>
  return <Modal isOpen onClose={onClose} eyebrow="Playground tools" title="Combat lab" description="Configure opposing formations, run seeded combat simulations and inspect the real resolver events. No save data is changed." size="screen">
    <div className="combat-lab">
      <div className="combat-lab__formations"><FormationEditor side="ally" config={config} onChange={setConfig} disabled={running}/><FormationEditor side="enemy" config={config} onChange={setConfig} disabled={running}/></div>
      <Paper tone="ornate" className="combat-lab__run">
        <label><input type="checkbox" checked={useGear} disabled={running} onChange={e=>setUseGear(e.target.checked)}/> Include currently equipped gear on roster heroes</label><div className="combat-lab__run-fields"><label>Trials<select disabled={running} value={config.runs} onChange={event => setField('runs',Number(event.target.value))}>{LAB_RUN_COUNTS.map(count => <option key={count} value={count}>{count}</option>)}</select></label><label>Creature test level<input type="number" min={1} max={100} disabled={running} value={config.creatureLevel} onChange={event => setField('creatureLevel',event.target.value === '' ? '' : Number(event.target.value))}/></label><label>Random seed<input type="number" min={0} max={4294967295} disabled={running} value={config.seed} onChange={event => setField('seed',event.target.value === '' ? '' : Number(event.target.value))}/></label><label>Action limit<input type="number" min={1} max={1000} disabled={running} value={config.maximumActions} onChange={event => setField('maximumActions',event.target.value === '' ? '' : Number(event.target.value))}/></label></div>
        <label>Playback battlefield<select disabled={running} value={field} onChange={e=>setFieldAspect(e.target.value)}>{['Verdant','Tidal','Machine','Hollow','Radiant'].map(aspect=><option key={aspect}>{aspect}</option>)}</select></label>
        <div className="combat-lab__buttons"><Button size="small" disabled={running} icon={<ArrowLeftRight size={14}/>} onClick={swap}>Swap sides</Button><Button size="small" disabled={running} icon={<RotateCcw size={14}/>} onClick={() => setConfig(createLabConfig())}>Reset setup</Button>{running ? <Button onClick={cancel}>Cancel</Button> : <Button variant="primary" icon={<Play size={14}/>} onClick={start}>Run simulation</Button>}{!running&&<Button icon={<Play size={14}/>} onClick={watchBattle}>Watch battle</Button>}</div>
        {running && <div className="combat-lab__progress" role="status"><ProgressBar value={progress.completed} max={progress.total} label="Simulation progress"/><span>{progress.completed} / {progress.total} trials</span></div>}
        {error && <p role="alert" className="combat-lab__error">{error}</p>}
      </Paper>
      {result ? <Paper tone="raised" className="combat-lab__results">
        <div className="combat-lab__section-heading"><h3>Simulation results</h3><div className="combat-lab__buttons"><Button size="small" onClick={() => setPinned(result)}>{pinned ? 'Replace baseline' : 'Pin as baseline'}</Button>{pinned && <Button size="small" variant="quiet" onClick={() => setPinned(null)}>Clear baseline</Button>}<Button size="small" onClick={exportReport}>Export JSON</Button></div></div>
        {JSON.stringify(config) !== JSON.stringify(result.config) && <p className="combat-lab__note">Setup changed. Results are from the previous completed run.</p>}
        <Tabs tabs={['Overview','Event trace']} value={tab} onChange={setTab} ariaLabel="Combat lab results"/>
        {tab==='Overview' ? <ResultSummary result={result} pinned={pinned}/> : <EventTrace key={result.config.seed+':'+JSON.stringify(result.config)} result={result}/>}
      </Paper> : <Paper tone="soft" className="combat-lab__empty"><FlaskConical size={26}/><p>Run a simulation to see results and the first trial's detailed action log.</p></Paper>}
      <p className="combat-lab__note">Uses hero base stats and the enemy roster’s approved test kits. Creature levels use a provisional +3% base stat curve (not Speed). Modifiers only affect this lab. Same seed and configuration reproduce the same results. Optional equipment snapshots use the real stat and proc resolver; other progression and companions are not simulated.</p>
    </div>
  </Modal>
}
