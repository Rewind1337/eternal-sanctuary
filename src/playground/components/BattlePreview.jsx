import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Shield } from 'lucide-react'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import SegmentedControl from '../../components/SegmentedControl.jsx'
import { Sprite, getSpriteUrl } from '../../data/spriteDatabase.jsx'
import { FORMATION_ORDER } from '../../game/combat/combatEngine.js'
import { advanceCombatSession, createRosterEncounter, summarizeCombat } from '../../game/combat/battleSession.js'
import { demoHeroes } from '../data/demoHeroes.js'
import { demoHarbourActivities } from '../data/demoHarbourActivities.js'
import './BattlePreview.scss'

function readBattlePreferences() {
  try {
    const settings = JSON.parse(window.localStorage.getItem('eternal-sanctuary-settings') ?? '{}')
    return { speed: settings.battleSpeed === '2×' ? '2×' : '1×', reducedMotion: Boolean(settings.reducedMotion) }
  } catch {
    return { speed: '1×', reducedMotion: false }
  }
}

const formation = {
  hero: [[34.5,57.5],[33.7,73.7],[17.2,49.5],[16.4,64.4],[15.2,80]],
  enemy: [[65.7,57.5],[66.3,73.7],[82.8,49.5],[83.6,64.4],[84.8,80]],
}
const format = value => Math.round(value).toLocaleString()
const spriteId = unit => unit.id.split(':').at(-1)

function effectForEvent(event, units, skill) {
  if (event.type === 'healing') return 'heal'
  if (event.type === 'shield') return 'shield'
  if (event.type === 'status') return event.category === 'buff' ? 'buff' : 'debuff'
  if (event.type !== 'damage') return null
  const source = units.find(unit => unit.id === event.sourceId)
  const aspect = source?.aspect?.toLowerCase()
  if (!aspect || aspect === 'neutral' || ['bleed','true-dot'].includes(event.damageKind)) return 'physical_impact'
  const isArea = skill?.sourceId === event.sourceId && skill.targetIds.length >= 3
  return aspect + (isArea ? '_area' : '_impact')
}
function BattleUnit({ unit, events, units, actionKey }) {
  const side = unit.side === 'ally' ? 'hero' : 'enemy'
  const index = FORMATION_ORDER.indexOf(unit.position)
  const [x,y] = formation[side][index]
  const feedback = events.filter(event => event.targetId === unit.id && ['damage','healing','shield'].includes(event.type) && event.amount > 0)
  const skill = events.findLast(event => event.type === 'skill')
  const effect = [...feedback,...events.filter(event => event.type==='status' && event.targetId===unit.id)].map(event => effectForEvent(event,units,skill)).filter(Boolean)[0]
  const hit = feedback.some(event => event.type === 'damage')
  const acting = events.some(event => event.type === 'skill' && event.sourceId === unit.id)
  const id = spriteId(unit)
  const idle = id + '/' + id + '_side'
  const pose = idle + (hit ? '_hurt' : '_attack')
  const art = (hit || acting) && getSpriteUrl('heroes', pose) ? pose : idle
  const healthTitle = 'Health ' + format(unit.health) + ' / ' + format(unit.maxHealth) + ' · Shield ' + format(unit.shield)
  const gaugeTitle = 'Ultimate ' + unit.gauge + ' / 100'
  return <div className={'battle-unit battle-unit--'+side} style={{left:x+'%',top:y+'%',zIndex:Math.round(y)}} tabIndex={0} aria-label={unit.name+' · '+healthTitle+' · '+gaugeTitle} data-aspect={unit.aspect.toLowerCase()} data-row={index < 2 ? 'front' : 'rear'} data-defeated={unit.health <= 0}>
    <div className="battle-unit__hud">
      <strong className="battle-unit__name">{unit.name}</strong>
      <meter className="battle-unit__health" min={0} max={unit.maxHealth} value={unit.health} aria-label="Health" title={healthTitle}/>
      <meter className="battle-unit__gauge" min={0} max={100} value={unit.gauge} aria-label="Ultimate gauge" title={gaugeTitle}/>
      <div className="battle-unit__statuses">{unit.statuses.map(({id: status, turnsRemaining}) => <span key={status} title={status+' · '+turnsRemaining+' turn(s)'} aria-label={status+' · '+turnsRemaining+' turn(s)'}>{getSpriteUrl('status-icons',status) ? <Sprite name={'status-icons:'+status} size={20}/> : <b className="battle-status-letter">{status.slice(0,2)}</b>}<small>{turnsRemaining}</small></span>)}</div>
    </div>
    <div key={actionKey + ':' + (hit ? 'hit' : acting ? 'act' : 'idle')} className="battle-unit__art" data-hit={hit} data-acting={acting}><Sprite name={'heroes:'+art} size="100%"/></div>
    {effect && <div key={actionKey+":effect"} className="battle-unit__effect"><Sprite name={"combat-effects:"+effect} size="100%"/></div>}
    {feedback.length > 0 && <div key={actionKey} className="battle-unit__numbers" aria-hidden="true">{feedback.map((event,i) => <strong key={i} data-kind={event.type} data-critical={event.critical || false}>{event.type === 'damage' ? '−' : '+'}{format(event.amount)}{event.critical ? '!' : ''}</strong>)}</div>}
  </div>
}

function BattleContent({ stage, teamIds = [], sandbox = false, onExit, onClear }) {
  const chapter = stage.chapter ?? demoHarbourActivities.chapter
  const battlefieldArt = getSpriteUrl('battlefields',chapter.aspect.toLowerCase())
  const [preferences] = useState(readBattlePreferences)
  const [speed, setSpeed] = useState(preferences.speed)
  const [paused, setPaused] = useState(false)
  const [session, setSession] = useState(() => createRosterEncounter({ roster: demoHeroes, teamIds, stage, sandbox }))
  const [showResults, setShowResults] = useState(false)
  const { battle, latestEvents, waveIndex, status } = session
  const finished = status !== 'ongoing'
  const waveWon = battle.status === 'victory' && !finished
  useEffect(() => {
    if (paused || finished) return
    const delay = (waveWon ? 1000 : 650) / (speed === '2×' ? 2 : 1)
    const timer = window.setTimeout(() => setSession(advanceCombatSession), delay)
    return () => window.clearTimeout(timer)
  }, [paused, finished, speed, session, waveWon])

  const summary = finished ? summarizeCombat(session) : null
  const skill = latestEvents.findLast(event => event.type === 'skill')
  const unitName = id => battle.units.find(unit => unit.id === id)?.name ?? 'Unknown'
  const actionText = waveWon ? 'Wave cleared · next wave incoming' : skill ? unitName(skill.sourceId) + ' used ' + skill.skillName + (skill.targetIds.length ? ' → ' + skill.targetIds.map(unitName).join(', ') : '') : latestEvents.some(event => event.type === 'dot') ? 'Damage over time resolved' : 'Waiting for the next action…'

  if (showResults && finished) {
    return <div className="battle-preview" data-speed={speed} data-reduced-motion={preferences.reducedMotion}>
      <div className="battle-preview__topbar"><Button size="small" variant="quiet" icon={<ArrowLeft size={15}/>} onClick={onExit}>Back to Campaign</Button><Badge variant="gold">{sandbox ? 'Combat sandbox' : 'Prototype campaign'}</Badge></div>
      <Paper tone="raised" className="battle-result">
        <span className="battle-result__crest">{status==="victory"? <Sprite name="interface_rewards:chest_ornate" size={90}/>:<Shield size={30}/>}</span>
        <span className="building-eyebrow">CHAPTER {chapter.number} · STAGE {stage.stage}</span>
        <h2 className="font-accent">{{victory:'Victory',defeat:'Defeat',draw:'Draw',timeout:'Action limit reached'}[status]}</h2>
        <p>Wave {waveIndex+1} / {session.waves.length} · Actual combat results. Reward grants and permanent hero progression are not connected.</p>
        <div className="battle-result__stats"><div><strong>{format(summary.damage)}</strong><small>Damage dealt</small></div><div><strong>{format(summary.healing)}</strong><small>Health restored</small></div><div><strong>{summary.reactions}</strong><small>Reactions triggered</small></div></div>
        <div className="battle-result__breakdown"><h3>Hero contribution</h3>{summary.contributions.map(row => <div key={row.id}><span>{row.name}</span><strong>{format(row.damage)} damage · {format(row.healing)} healing · {format(row.shielding)} shield</strong></div>)}</div>
        <div className="battle-result__actions"><Button variant="quiet" onClick={onExit}>Return to Campaign</Button>{status === 'victory' && !sandbox && <Button onClick={onClear}>Confirm stage clear</Button>}</div>
      </Paper>
    </div>
  }

  return <div className="battle-preview" data-speed={speed} data-reduced-motion={preferences.reducedMotion}>
    <Paper as="header" tone="ornate" className="battle-preview__header">
      <div className="battle-preview__topbar"><Button size="small" variant="quiet" icon={<ArrowLeft size={15}/>} onClick={onExit}>Leave battle</Button><div><Badge>{sandbox ? '5-enemy sandbox' : 'Prototype campaign'}</Badge><Badge>{finished ? status : paused ? 'Paused' : 'Auto battle'}</Badge></div></div>
      <div className="battle-preview__heading"><div><span className="building-eyebrow">CHAPTER {chapter.number} · STAGE {stage.stage}{stage.boss ? ' · BOSS STAGE' : ''}</span><h2 className="font-accent">{chapter.name}</h2></div>
        <div className="battle-preview__controls"><Badge>Wave {waveIndex+1} / {session.waves.length}</Badge><SegmentedControl value={speed} onChange={setSpeed} options={['1×','2×']} size="small"/><Button size="small" disabled={finished} onClick={() => setPaused(value => !value)}>{paused ? 'Resume' : 'Pause'}</Button><Button size="small" disabled={!paused || finished} onClick={() => setSession(advanceCombatSession)}>Step</Button></div>
      </div>
    </Paper>
    <div className="battlefield"><img className="battlefield__background" src={battlefieldArt} alt={chapter.aspect+' battlefield'}/>{battle.units.map(unit => <BattleUnit key={unit.id} unit={unit} units={battle.units} events={latestEvents} actionKey={waveIndex+':'+battle.actionCount}/>)}</div>
    <Paper as="footer" tone="ornate" className="battle-preview__footer">
      <div className="battle-preview__action-log"><div><span className="building-eyebrow">ACTION {battle.actionCount} · WAVE {waveIndex+1}</span><p>{finished ? 'Battle ended · '+status : actionText}</p></div><Button disabled={!finished} onClick={() => setShowResults(true)}>Battle results</Button></div>
      <p className="building-note">Prototype opponents use roster base stats and skills. Enemy priority, encounter tuning and stage rewards are not final.</p>
    </Paper>
  </div>
}

export default function BattlePreview(props) {
  const { onExit } = props
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [])
  useEffect(() => {
    const close = event => {
      if (event.key === 'Escape') { event.stopImmediatePropagation(); onExit() }
    }
    window.addEventListener('keydown', close, true)
    return () => window.removeEventListener('keydown', close, true)
  }, [onExit])
  return createPortal(<main className="battle-screen" aria-label="Campaign combat"><BattleContent {...props}/></main>,document.body)
}
