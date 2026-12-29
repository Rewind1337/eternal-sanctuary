import { assetCatalogue } from '../../data/assetIndex.js'
import { impactPresentation, cutInPresentation } from '../combat/feedbackPresentation.js'
import { tutorialComplete, needsCombatIntroduction } from '../../game/data/tutorial.js'
import { restrictFormation } from '../../game/data/formationUnlocks.js'
import gameReducer from '../../game/state/gameReducer.js'
import Modal from '../../components/Modal.jsx'
import ItemSlot from '../../components/ItemSlot.jsx'
import { equipmentById, equipmentRarityOrder } from '../../game/data/equipmentRoster.js'
import { getResource } from '../../data/resources.js'
import { deriveOwnedHeroStats } from '../../game/data/progression.js'
import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Shield, PawPrint, UserRound } from 'lucide-react'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import SegmentedControl from '../../components/SegmentedControl.jsx'
import { Sprite, getSpriteUrl, enemySpriteKey } from '../../data/spriteDatabase.jsx'
import { FORMATION_ORDER, nextBattleActor, manualEnemyTargets } from '../../game/combat/combatEngine.js'
import { createRosterEncounter, summarizeCombat } from '../../game/combat/battleSession.js'
import { advancePlaybackPhase, createPlaybackState, currentPlaybackFrame, playbackDuration, playbackActionOrder, tickPlayback, visualEffectForEvent } from '../combat/combatPlayback.js'
import { getCombatPoseGeometry } from '../combat/spriteGeometry.js'
import { rosterSpriteId } from '../combat/skillPresentation.js'
import { battleRosterSlots, ultimateCutIn } from '../combat/battleHud.js'
import { SkillArtwork, UnitAbilityIcons, HeroSkillCard } from './HeroPresentation.jsx'
import { demoCompanions } from '../data/demoCompanions.js'
import { useGame } from '../../game/state/GameContext.js'
import { demoHeroes } from '../data/demoHeroes.js'
import { demoHarbourActivities } from '../data/demoHarbourActivities.js'
import './BattlePreview.scss'

function readBattlePreferences() {
  try {
    const settings = JSON.parse(window.localStorage.getItem('eternal-sanctuary-settings') ?? '{}')
    return { manual: typeof settings.battleManual === 'boolean' ? settings.battleManual : undefined, speed: ['1×','2×','3×'].includes(settings.battleSpeed) ? settings.battleSpeed : '1×', reducedMotion: Boolean(settings.reducedMotion) || window.matchMedia('(prefers-reduced-motion: reduce)').matches }
  } catch {
    return { speed: '1×', reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches }
  }
}

const formation = {
  hero: [[34.5,57.5],[33.7,73.7],[17.2,49.5],[16.4,64.4],[15.2,80]],
  enemy: [[65.7,57.5],[66.3,73.7],[82.8,49.5],[83.6,64.4],[84.8,80]],
}
const format = value => Math.round(value).toLocaleString()
const pointFor = unit => {
  if(unit.classification==='Boss' && unit.position===FORMATION_ORDER[3])return formation.enemy[3]
  if(unit.classification==='Boss')return [76,72]
  const side = unit.side === 'ally' ? 'hero' : 'enemy'
  return formation[side][FORMATION_ORDER.indexOf(unit.position)]
}
const clampProgress = value => Math.max(0, Math.min(1, value))
const chestPoint = (unit, ratio) => {
  const [x,y] = pointFor(unit)
  const height = FORMATION_ORDER.indexOf(unit.position) < 2 ? 13 : 11.5
  return [x, y - height * .47 / ratio]
}

function BattleProjectile({ travel, units, progress, ratio }) {
  const from = units.find(unit => unit.id === travel.fromId)
  const to = units.find(unit => unit.id === travel.toId)
  if (!from || !to) return null
  const [sx,sy] = chestPoint(from,ratio)
  const [tx,ty] = chestPoint(to,ratio)
  const angle = Math.atan2((ty-sy)*ratio,tx-sx)*180/Math.PI
  return <div className="battle-projectile" style={{left:(sx+(tx-sx)*progress)+'%',top:(sy+(ty-sy)*progress)+'%',transform:'translate(-50%,-50%) rotate('+angle+'deg)'}}>
    <Sprite name={'combat-effects:'+travel.sprite} size="100%"/>
  </div>
}

function unitArtName(unit, pose) {
  const id = rosterSpriteId(unit)
  return unit.classification ? 'enemies:'+enemySpriteKey(unit,pose) : 'heroes:'+id+'/'+id+'_'+pose
}

function BattleMeters({unit}) {
  const healthTitle = 'Health ' + format(unit.health) + ' / ' + format(unit.maxHealth) + ' · Shield ' + format(unit.shield)
  const gaugeTitle = 'Ultimate ' + unit.gauge + ' / 100'
  return <>
    <meter className="battle-unit__health" min={0} max={unit.maxHealth} value={unit.health} aria-label={unit.name+' Health'} title={healthTitle}/>
    {unit.hasUltimateGauge && <meter className="battle-unit__gauge" min={0} max={100} value={unit.gauge} aria-label={unit.name+' Ultimate gauge'} title={gaugeTitle}/>}
  </>
}

function BattleRosterRail({units,side,actorId,companion}) {
  const slots = battleRosterSlots(units,side)
  return <aside aria-label={side==='ally'?'Allied formation':'Enemy formation'} className="battle-roster-rail" data-side={side}>
    <h3>{side==='ally'?'Your team':'Enemies'}</h3>
    <div className="battle-roster-rail__slots">
      {slots.map((unit,index)=>unit?<div key={FORMATION_ORDER[index]} className="battle-roster-card" data-aspect={unit.aspect.toLowerCase()} data-acting={actorId===unit.id} data-defeated={unit.health<=0}>
        <div className="battle-roster-card__identity" title={unit.name+(unit.health<=0?' · Defeated':'')}>
          <span className="battle-roster-card__portrait"><Sprite name={unitArtName(unit,'circle')} size="100%"/></span>
          <div className="battle-roster-card__identity-text"><strong>{unit.name}</strong><small>Lv. {unit.level} · {unit.classification ?? (unit.rank?unit.rank+' Rank':'Hero')}</small></div>
        </div>
        <div className="battle-roster-card__meters"><BattleMeters unit={unit}/></div>
        <UnitAbilityIcons unit={unit} size={22}/>
      </div>:<div key={FORMATION_ORDER[index]} className="battle-roster-card battle-roster-card--empty" aria-label={'Empty '+FORMATION_ORDER[index]+' slot'}><UserRound size={20}/><small>{FORMATION_ORDER[index]}</small></div>)}
      <div className={'battle-roster-card battle-roster-card--companion'+(companion?'':' battle-roster-card--empty')} data-aspect={companion?.aspect.toLowerCase()}>
        {companion?<><div className="battle-roster-card__identity"><span className="battle-roster-card__portrait"><Sprite name={'companions:'+companion.aspect.toLowerCase()+'_circle'} size="100%"/></span><div className="battle-roster-card__identity-text"><strong>{companion.name}</strong><small>Companion preview</small></div></div><small title="Companion combat rules are not implemented">No combat stats yet</small></>:<><PawPrint size={20}/><small>Companion slot</small></>}
      </div>
    </div>
  </aside>
}

function UltimateCutIn({cutIn,reducedMotion}) {
  if (!cutIn) return null
  const {actor,skillName,progress} = cutIn
  const enemy = actor.side==='enemy'
  const {opacity,offset}=cutInPresentation(progress,reducedMotion,enemy)
  const ultimate = actor.ultimateSkill
  const pose = unitArtName(actor,'side_ultimate')
  const [group,key] = pose.split(':')
  return <div className="battle-ultimate-cutin" data-side={actor.side} data-aspect={actor.aspect.toLowerCase()} style={{opacity,transform:'translateX('+offset+'px)'}}>
    <div className="battle-ultimate-cutin__identity">
      {ultimate&&<SkillArtwork hero={actor} skill={ultimate} size={44} slot="ultimate"/>}
      <div><small>{actor.name} · Ultimate</small><strong>{skillName}</strong></div>
    </div>
    <Sprite name={getSpriteUrl(group,key)?pose:unitArtName(actor,'side_attack')} size="100%" className="battle-ultimate-cutin__pose"/>
  </div>
}

function BattleUnit({ unit, units, frame, progress, ratio, reducedMotion, selectable, selected, onSelect }) {
  const side = unit.side === 'ally' ? 'hero' : 'enemy'
  const index = FORMATION_ORDER.indexOf(unit.position)
  const [x,y] = pointFor(unit)
  const events = frame?.events ?? []
  const feedback = events.filter(event => event.targetId === unit.id && ['damage','healing','shield'].includes(event.type) && event.amount > 0)
  const reactions = events.filter(event => event.targetId === unit.id && event.type === 'reaction')
  const hit = feedback.some(event => event.type === 'damage')
  const acting = frame?.skill?.sourceId === unit.id
  const target = acting && frame.lungeTargetId ? units.find(entry => entry.id === frame.lungeTargetId) : null
  const [tx,ty] = target ? pointFor(target) : [x,y]
  // Move only artwork, never the platform or combat HUD. The attack stops well
  // short of the target; a retreat uses the same vector during the impact beat.
  const lunge = reducedMotion || !target ? 0 : frame.kind === 'approach' ? progress : Math.max(0, 1-progress*1.6)
  const distance = Math.hypot(tx-x,(ty-y)*ratio)
  const fraction = distance ? Math.min(.13,5/distance)*lunge : 0
  const {recoil,flash:hitFlash,effectOpacity,numberOffset}=impactPresentation(progress,{hit,reducedMotion,enemy:side==='enemy'})
  const moveX = (tx-x)*fraction+recoil
  const moveY = (ty-y)*ratio*fraction
  const id = rosterSpriteId(unit)
  const group = unit.classification ? 'enemies' : 'heroes'
  const idle = unit.classification ? enemySpriteKey(unit, 'side') : id + '/' + id + '_side'
  const ultimate = idle+'_ultimate'
  const pose = hit ? idle+(unit.classification ? '_recoil' : '_hurt') : acting && frame.skill.skillSlot === 'ultimate' && getSpriteUrl(group,ultimate) ? ultimate : idle+'_attack'
  const defeat = idle+'_defeat'
  const recoilPose = idle+(unit.classification ? '_recoil' : '_hurt')
  const art = unit.health <= 0 && !hit ? (getSpriteUrl(group,defeat) ? defeat : getSpriteUrl(group,recoilPose) ? recoilPose : idle) : (hit || acting) && getSpriteUrl(group,pose) ? pose : idle
  const geometry = getCombatPoseGeometry(group+'/'+idle,group+'/'+art,{rear:index>=2,mirrored:side==='enemy',boss:unit.classification==='Boss'})
  const artStyle = geometry ? {width:geometry.width+'cqw',height:geometry.height+'cqw',left:'calc(50% - '+Math.abs(geometry.offsetX)+'cqw)',bottom:geometry.offsetBottom+'cqw'} : undefined
  const effects = [...new Set(events.filter(event => event.targetId === unit.id).map(event => {
    if (event.type === 'reaction') {
      const key = event.reaction.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_')
      if (getSpriteUrl('reaction-effects', key)) return 'reaction-effects:' + key
    }
    const effect = visualEffectForEvent(event, frame.profile, frame.area)
    return effect ? 'combat-effects:' + effect : null
  }).filter(Boolean))]
  const healthTitle = 'Health ' + format(unit.health) + ' / ' + format(unit.maxHealth) + ' · Shield ' + format(unit.shield)
  const gaugeTitle = unit.hasUltimateGauge ? 'Ultimate ' + unit.gauge + ' / 100' : 'No Ultimate'
  const position = {left:x+'%',top:y+'%'}
  const common = {'data-aspect':unit.aspect.toLowerCase(),'data-row':index < 2 ? 'front' : 'rear','data-boss':unit.classification==='Boss','data-defeated':unit.health <= 0,'data-hit':hit}
  return <>
    <div className={'battle-unit battle-unit--'+side+' battle-unit--visual'} style={{...position,zIndex:Math.round(y)}} {...common} aria-hidden="true">
      <div className="battle-unit__art" style={{transform:'translate('+moveX+'cqw,'+moveY+'cqw)','--hit-flash':hitFlash}} data-acting={acting}>
        <Sprite name={group+':'+art} size="100%" className={geometry?'battle-pose-normalized':undefined} style={artStyle}/>
      </div>
    {effects.map((effect,i) => <div key={effect} className={"battle-unit__effect" + (effect.startsWith("reaction-effects:") ? " battle-unit__effect--reaction" : "") + (effect.endsWith("_area") ? " battle-unit__effect--ground" : "")} style={{opacity:effectOpacity*(i ? .75 : 1),transform:'scale('+(reducedMotion ? 1 : .85+progress*.25)+')'}}><Sprite name={effect} size="100%"/></div>)}
    </div>
    <div className={'battle-unit battle-unit--'+side+' battle-unit--overlay'} style={{...position,zIndex:200+Math.round(y)}} {...common} data-selected={selected} onClick={selectable?onSelect:undefined} onKeyDown={event=>{if(selectable&&['Enter',' '].includes(event.key)){event.preventDefault();onSelect()}}} tabIndex={unit.health>0?0:undefined} aria-label={unit.name+' · '+healthTitle+' · '+gaugeTitle}>
    {selected&&<span className="battle-target-marker" aria-label="Selected target"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><circle cx="24" cy="24" r="17"/><path d="M24 2v13m0 18v13M2 24h13m18 0h13"/><circle cx="24" cy="24" r="3"/></svg></span>}<div className="battle-unit__hud">
      <strong className="battle-unit__name"><span title={unit.aspect} aria-label={unit.aspect}><Sprite name={'aspects:'+unit.aspect} size={16}/></span>{unit.name} · Lv. {unit.level}</strong>
      <BattleMeters unit={unit}/>
      <div className="battle-unit__statuses">{unit.statuses.map(({id: status, turnsRemaining}) => <span key={status} title={status+' · '+turnsRemaining+' turn(s)'} aria-label={status+' · '+turnsRemaining+' turn(s)'}>{getSpriteUrl('status-icons',status) ? <Sprite name={'status-icons:'+status} size={20}/> : <b className="battle-status-letter">{status.slice(0,2)}</b>}<small>{turnsRemaining}</small></span>)}</div>
    </div>
    {(feedback.length > 0 || reactions.length > 0) && <div className="battle-unit__numbers" style={{transform:'translate(-50%,'+(numberOffset)+'px)'}} aria-hidden="true">
      {reactions.map((event,i) => <span className="battle-unit__reaction" key={'reaction-'+i}>{event.reaction}</span>)}
      {feedback.map((event,i) => <strong key={i} data-kind={event.type} data-critical={event.critical || false}>{event.type === 'damage' ? '−' : '+'}{format(event.amount)}{event.critical ? '!' : ''}</strong>)}
    </div>}
    </div>
  </>
}

function BattleContent({ stage, teamIds = [], sandbox = false, onExit, onClear, canNext = false, initialSession = null,initialPaused=false,visualPreview=false,initialPlayback=null,previewManual=false }) {
  const { state: gameState, dispatch } = useGame()
  const lab = initialSession !== null
  const roster = demoHeroes.map(hero => deriveOwnedHeroStats(hero,gameState))
  const chapter = stage.chapter ?? demoHarbourActivities.chapter
  const battlefieldArt = (stage.bossChallenge && getSpriteUrl('battlefields','boss-'+chapter.aspect.toLowerCase())) || getSpriteUrl('battlefields',chapter.aspect.toLowerCase())
  const [preferences] = useState(readBattlePreferences)
  const [speed, setSpeed] = useState(preferences.speed)
  const [manual,setManual]=useState(()=>visualPreview?previewManual:preferences.manual ?? (!lab&&!sandbox&&!tutorialComplete(gameState)))
  const [targetId,setTargetId]=useState(null)
  const introOpen=!lab&&!sandbox&&!stage.bossChallenge&&needsCombatIntroduction(gameState,chapter.number,stage.stage)
  const [paused, setPaused] = useState(initialPaused)
  const [playback,setPlayback] = useState(() => initialPlayback??createPlaybackState(initialSession ?? createRosterEncounter({ roster: sandbox ? demoHeroes : roster, teamIds: sandbox ? teamIds : restrictFormation(gameState, teamIds).map(id => gameState.heroes.ownedHeroIds.includes(id) ? id : null), stage, sandbox })))
  const [rewardSeed]=useState(()=>visualPreview?42:Math.floor(Math.random()*4294967296))
  const [showResults, setShowResults] = useState(Boolean(initialPlayback&&initialPlayback.session.status!=='ongoing'&&!initialPlayback.plan))
  const [ratio,setRatio] = useState(.5625)
  const { session } = playback
  useEffect(() => {
    if (!sandbox && !lab) dispatch({ type: 'bestiary/discover', payload: session.waves[session.waveIndex].map(unit => unit.hero.id) })
  }, [sandbox, lab, session.waves, session.waveIndex, dispatch])
  const { battle, waveIndex, status } = session
  const frame = currentPlaybackFrame(playback)
  const progress = clampProgress(playback.elapsed / playbackDuration(playback))
  const units = frame?.units ?? battle.units
  const cutIn = ultimateCutIn(playback)
  // Companion gameplay is deferred; the stocked playground shows the existing
  // companion preview, while a fresh account reserves the empty sixth slot.
  const companion = !lab && (sandbox || gameState.playground.scenario !== 'fresh') ? demoCompanions[0] : null
  const finished = !playback.plan && status !== 'ongoing'
  const actor = !playback.plan && nextBattleActor(battle)
  const waiting = manual && actor?.side==='ally' && !finished
  const targetsFor = skill => waiting ? manualEnemyTargets(battle,actor,skill) : []
  const eligible = [...targetsFor(actor?.basicSkill),...(actor?.gauge>=actor?.ultimateThreshold?targetsFor(actor?.ultimateSkill):[])]
  const selectedTarget = eligible.find(unit=>unit.id===targetId)?.id ?? eligible[0]?.id
  const displayHero = actor && roster.find(hero=>hero.id===rosterSpriteId(actor))
  const reducedMotion = visualPreview?false:preferences.reducedMotion
  const chooseSkill = slot => {
    if(introOpen)return
    const targets=targetsFor(slot==='basic'?actor.basicSkill:actor.ultimateSkill)
    const target=targets.find(unit=>unit.id===selectedTarget)?.id
    if(targets.length&&!target)return
    setPlayback(current=>current===playback ? advancePlaybackPhase(current,{reducedMotion,manual:true,decision:{slot,targetId:target}}) : current)
  }
  useEffect(() => {
    if (introOpen || paused || finished || waiting) return
    let previous = null
    let handle
    function animate(timestamp) {
      if (previous !== null) {
        const elapsed = Math.min(100, Math.max(0, timestamp - previous)) * (speed === '3×' ? 1.5 : speed === '2×' ? 1 : 0.5)
        setPlayback(current => tickPlayback(current, elapsed, { reducedMotion, manual }))
      }
      previous = timestamp
      handle = window.requestAnimationFrame(animate)
    }
    handle = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(handle)
  }, [introOpen, paused, finished, speed, reducedMotion, manual, waiting])

  useEffect(() => {
    if (!finished) return
    const timer = window.setTimeout(() => setShowResults(true), 2000)
    return () => window.clearTimeout(timer)
  }, [finished])

  const summary = finished ? summarizeCombat(session) : null
  const displayedActionCount = playback.plan?.next.battle.actionCount ?? battle.actionCount

  const rewardPreview=finished&&!sandbox&&!lab&&status==='victory'?gameReducer(gameState,stage.bossChallenge?{type:'boss/clear',payload:{aspect:chapter.aspect,difficulty:stage.stage,seed:rewardSeed}}:{type:'campaign/clear-stage',payload:{stage:stage.stage,chapter:chapter.number,teamIds,seed:rewardSeed}}):null
  const drops=rewardPreview?.equipment.instances.filter(i=>!gameState.equipment?.instances.some(old=>old.id===i.id))??[]
  const materialRewards=rewardPreview?Object.keys(rewardPreview.resources).filter(key=>rewardPreview.resources[key]>gameState.resources[key]&&getResource(key)):[]
  return <div className="battle-preview" data-boss-challenge={Boolean(stage.bossChallenge)} data-speed={speed} data-reduced-motion={reducedMotion}>
    <header className="battle-preview__header">
      <div className="battle-preview__topbar"><Button size="small" variant="quiet" icon={<ArrowLeft size={15}/>} onClick={onExit}>Leave battle</Button></div>
      <div className="battle-preview__heading"><div><span className="building-eyebrow">{lab?'COMBAT LAB · SEED '+session.seed:stage.bossChallenge?'BOSS CHALLENGE · DIFFICULTY '+stage.stage:'CHAPTER '+chapter.number+' · STAGE '+stage.stage}{stage.boss ? ' · BOSS STAGE' : ''}</span><h2 className="font-accent">{chapter.name}</h2></div>
        <div className="battle-preview__controls"><Button size="small" disabled={finished} onClick={()=>{const value=!manual;setManual(value);try{if(visualPreview)return;const settings=JSON.parse(window.localStorage.getItem('eternal-sanctuary-settings')??'{}');window.localStorage.setItem('eternal-sanctuary-settings',JSON.stringify({...settings,battleManual:value}))}catch{/* storage unavailable */}}}>{manual?"Manual":"Auto"}</Button><SegmentedControl value={speed} onChange={value=>{setSpeed(value);try{if(visualPreview)return;const settings=JSON.parse(window.localStorage.getItem('eternal-sanctuary-settings')??'{}');window.localStorage.setItem('eternal-sanctuary-settings',JSON.stringify({...settings,battleSpeed:value}))}catch{/* storage unavailable */}}} options={['1×','2×','3×']} size="small"/><Button size="small" disabled={finished} onClick={() => setPaused(value => !value)}>{paused ? 'Resume' : 'Pause'}</Button><Button size="small" disabled={introOpen || !paused || finished} onClick={() => setPlayback(current => advancePlaybackPhase(current,{reducedMotion,manual}))}>Step phase</Button></div>
      </div>
    </header>
    <div className="battle-preview__arena">
      <BattleRosterRail units={units} side="ally" actorId={waiting?actor.id:frame?.skill?.sourceId} companion={companion}/>
      <div className="battlefield"><div className="battle-counter"><strong>Wave {waveIndex+1}</strong><span>Turn {Math.max(1,displayedActionCount)}</span></div><aside className="battle-aspect-guide" title="Aspect advantage"><img alt="Aspect advantage chart" src={assetCatalogue.find(asset=>asset.name==='aspect-advantages-256x171.webp')?.url}/></aside><img className="battlefield__background" src={battlefieldArt} alt={chapter.aspect+' battlefield'} onLoad={event=>setRatio(event.currentTarget.naturalHeight/event.currentTarget.naturalWidth)}/>{units.map(unit => <BattleUnit key={unit.id} unit={unit} units={units} frame={frame} progress={progress} ratio={ratio} reducedMotion={reducedMotion} selectable={eligible.some(entry=>entry.id===unit.id)} selected={waiting&&selectedTarget===unit.id} onSelect={()=>setTargetId(unit.id)}/>)}{frame?.travels.map((travel,index) => <BattleProjectile key={index} travel={travel} units={units} progress={progress} ratio={ratio}/>)}{cutIn&&<UltimateCutIn key={cutIn.key} cutIn={cutIn} reducedMotion={reducedMotion}/>}</div>
      <BattleRosterRail units={units} side="enemy" actorId={frame?.skill?.sourceId}/>
    </div>
    {manual&&!finished&&<section className="battle-manual-skills" data-waiting={waiting}><h3>{waiting?actor.name+' · Your turn':'Waiting for next friendly turn'}</h3><div className="battle-manual-skills__cards">{waiting&&['basic','ultimate'].map(slot=>{const skill=slot==='basic'?actor.basicSkill:actor.ultimateSkill;const targets=targetsFor(skill);return skill&&<button key={slot} disabled={(slot==='ultimate'&&actor.gauge<actor.ultimateThreshold)||(targets.length>0&&!targets.some(unit=>unit.id===selectedTarget))} onClick={()=>chooseSkill(slot)}><HeroSkillCard hero={displayHero??actor} skill={{...skill,description:(slot==='basic'?displayHero?.basicSkill:displayHero?.ultimateSkill)?.description??skill.description}} label={slot==='basic'?'Basic Attack':'Ultimate'} detail={slot==='ultimate'?actor.gauge+' / '+actor.ultimateThreshold:undefined}/></button>})}</div></section>}
    {introOpen&&<Modal isOpen={true} onClose={()=>{}} title="Your first battle" eyebrow="Combat guide" size="wide" layerClassName="battle-intro-layer"><div className="battle-intro"><p>Protect your team, exploit enemy weaknesses and defeat every enemy to clear the stage.</p><div className="battle-intro__grid"><section><h3>Formation and targeting</h3><p>Deploy up to two heroes in front and three behind. Living front heroes protect the back row from ordinary front-priority attacks. Area attacks and special targeting patterns can reach other targets. In Manual mode, select an eligible enemy on the battlefield, then choose a skill.</p></section><section><h3>Aspect advantages</h3><img src={assetCatalogue.find(asset=>asset.name==='aspect-advantages-256x171.webp')?.url} alt="Verdant beats Tidal, Tidal beats Machine, Machine beats Verdant; Hollow and Radiant oppose each other"/><p>Use favourable Aspect matchups to deal more damage. Hollow and Radiant are opposed.</p></section><section><h3>Speed and turn order</h3><p>Speed determines how frequently a unit acts. The five portraits at the bottom show the current or next action followed by upcoming actions. Faster units can appear more than once. Status effects and defeated units can change the forecast.</p></section><section><h3>Basic attacks and Ultimates</h3><p>Basic attacks normally grant 25 Ultimate gauge; receiving hits normally grants 10. At 100 gauge, an available Ultimate can be used, consuming the gauge. Some skills and statuses modify gauge gain.</p></section><section><h3>Health, shields and statuses</h3><p>Health reaching zero defeats a unit. Shields absorb ordinary damage before Health, but some effects bypass shields. Buffs and debuffs can change stats, damage or actions; combining compatible statuses can trigger reactions.</p></section><section><h3>Battle controls</h3><p>Auto selects skills and targets for you. Manual lets you choose on friendly turns. Change playback speed or pause using the top controls. Clear every wave to win.</p></section></div><Button onClick={()=>dispatch({type:'tutorial/combat-intro'})}>Begin battle</Button></div></Modal>}
    {showResults&&finished&&<Modal isOpen={true} onClose={()=>setShowResults(false)} title="Battle results" size="wide" accent={status==='victory'?undefined:'#b5bac8'} layerClassName="battle-results-layer"><Paper tone="ornate" className="battle-result" data-outcome={status}>
        <span className="battle-result__crest">{status==="victory"? <Sprite name="actions:victory" size={90}/>:status==="defeat"?<Sprite name="actions:defeat" size={90}/>:<Shield size={30}/>}</span>
        <span className="building-eyebrow">{lab?'COMBAT LAB · SEED '+session.seed:stage.bossChallenge?'BOSS CHALLENGE · DIFFICULTY '+stage.stage:'CHAPTER '+chapter.number+' · STAGE '+stage.stage}</span>
        <h2 className="font-accent">{{victory:'Victory',defeat:'Defeat',draw:'Draw',timeout:'Action limit reached'}[status]}</h2>
        <p>Wave {waveIndex+1} / {session.waves.length} · Combat results</p>
        <hr className="ornate-separator ornate-separator--compact"/>
        <div className="battle-result__stats"><div><strong>{format(summary.damage)}</strong><small>Damage dealt</small></div><div><strong>{format(summary.healing)}</strong><small>Health restored</small></div><div><strong>{summary.reactions}</strong><small>Reactions triggered</small></div></div>
        <div className="battle-result__breakdown"><h3>Hero contribution</h3>{summary.contributions.map(row => <div key={row.id}><span>{row.name}</span><strong>{format(row.damage)} damage · {format(row.healing)} healing · {format(row.shielding)} shield</strong></div>)}</div>
        {rewardPreview&&<div className="battle-result__breakdown"><h3>Rewards</h3>{rewardPreview===gameState&&<p>No rewards available.</p>}<section className="battle-result__item-grid">{materialRewards.map(key=><ItemSlot key={key} item={{...getResource(key),amount:rewardPreview.resources[key]-gameState.resources[key],ownedAmount:gameState.resources[key]}}/>)}{drops.map(item=><ItemSlot key={item.id} item={{name:equipmentById[item.definitionId].name,sprite:equipmentById[item.definitionId].spriteId,category:'equipment',rarity:item.rarity,tier:equipmentRarityOrder.indexOf(item.rarity)+1,amount:1,description:'Level '+item.itemLevel+' · '+equipmentById[item.definitionId].slot}}/>)}</section></div>}
        <div className="battle-result__actions"><Button variant="quiet" onClick={()=>setShowResults(false)}>Back to battlefield</Button>{status === 'victory' && !sandbox && !lab ? <><Button onClick={()=>onClear(rewardSeed)}>{stage.bossChallenge?'Finish challenge':'Confirm stage clear'}</Button>{canNext&&<Button onClick={()=>onClear(rewardSeed,true)}>Confirm and next stage</Button>}</>:<Button onClick={onExit}>Return</Button>}</div>
      </Paper></Modal>}
    {!finished&&<div className="battle-turn-order" aria-label="Projected combat order">{playbackActionOrder(playback,5).map((unit,index)=><div key={unit.id+'-'+index} className="battle-turn-order__unit" data-active={index===0} style={{opacity:1-index*.15}} title={unit.name+' · '+(index===0?'Current scheduled action':'Upcoming action '+index)}><Sprite name={unitArtName(unit,'circle')} size="100%"/></div>)}</div>}
    {finished&&<div className="battle-results-reopen"><Button onClick={()=>setShowResults(true)}>Battle results</Button></div>}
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
      if (event.key === 'Escape' && !document.querySelector('.battle-results-layer,.battle-intro-layer')) { event.stopImmediatePropagation(); onExit() }
    }
    window.addEventListener('keydown', close, true)
    return () => window.removeEventListener('keydown', close, true)
  }, [onExit])
  return createPortal(<main className="battle-screen" aria-label={props.initialSession?"Combat Lab playback":"Campaign combat"}><BattleContent {...props}/></main>,document.body)
}

