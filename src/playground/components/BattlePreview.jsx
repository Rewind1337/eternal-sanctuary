import RewardItems from '../../components/RewardItems.jsx'
import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Shield } from 'lucide-react'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import SegmentedControl from '../../components/SegmentedControl.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { demoHeroes } from '../data/demoHeroes.js'
import { demoHarbourActivities } from '../data/demoHarbourActivities.js'
import { getSpriteUrl } from '../../data/spriteDatabase.jsx'
import './BattlePreview.scss'

const sampleGauge = [25, 50, 75, 0, 10]

function readBattlePreferences() {
  try {
    const settings = JSON.parse(window.localStorage.getItem('eternal-sanctuary-settings') ?? '{}')
    return {
      speed: settings.battleSpeed === '1×' || settings.battleSpeed === '2×' ? settings.battleSpeed : '1×',
      reducedMotion: Boolean(settings.reducedMotion),
    }
  } catch {
    return { speed: '1×', reducedMotion: false }
  }
}

const formation = {
  hero: [[34.5,57.5],[33.7,73.7],[17.2,49.5],[16.4,64.4],[15.2,80]],
  enemy: [[65.7,57.5],[66.3,73.7],[82.8,49.5],[83.6,64.4],[84.8,80]],
}
function BattleUnit({ unit, side, index }) {
  const [x,y] = formation[side][index]
  return <div className={'battle-unit battle-unit--'+side} style={{left:x+'%',top:y+'%',zIndex:Math.round(y)}} tabIndex={0} aria-label={unit.name+' · Health '+unit.health+' / '+unit.maxHealth+' · Ultimate '+unit.gauge+' / 100'} data-row={index < 2 ? 'front' : 'rear'}>
    <div className="battle-unit__hud">
      <strong className="battle-unit__name">{unit.name}</strong>
      <div className="battle-unit__statuses">{unit.statuses?.map(({name, turns})=><span key={name} title={name+' · '+turns+' turn(s)'} aria-label={name+' · '+turns+' turn(s)'}><Sprite name={'status-icons:'+name.toLowerCase().replaceAll(' ','-')} size={20}/><small>{turns}</small></span>)}</div>
      <meter className="battle-unit__health" min={0} max={unit.maxHealth} value={unit.health} aria-label="Health" title={unit.health+' / '+unit.maxHealth}/>
      <meter className="battle-unit__gauge" min={0} max={100} value={unit.gauge} aria-label="Ultimate gauge" title={unit.gauge+' / 100'}/>
    </div>
    <div className="battle-unit__art"><Sprite name={'heroes:'+unit.id+'/'+unit.id+'_side'} size="100%"/></div>
  </div>
}

function BattleContent({ stage, teamIds = [], onExit, onClear }) {
  const chapter = stage.chapter ?? demoHarbourActivities.chapter
  const battlefieldArt = getSpriteUrl('battlefields',chapter.aspect.toLowerCase())
  const [wave, setWave] = useState(1)
  const [initialPreferences] = useState(readBattlePreferences)
  const [speed, setSpeed] = useState(initialPreferences.speed)
  const reducedMotion = initialPreferences.reducedMotion
  const [showResults, setShowResults] = useState(false)
  const team = teamIds.flatMap((id, index) => {
    const hero = demoHeroes.find(item => item.id === id)
    if (!hero) return []
    return [{
      ...hero,
      position: ['F1', 'F2', 'B1', 'B2', 'B3'][index],
      health: hero.health,
      maxHealth: hero.health,
      gauge: sampleGauge[index] ?? 0,
      statuses: index === 1 ? [{name:'Soaked',turns:2},{name:'Bleed',turns:1}] : index === 4 ? [{name:'Rising Tide',turns:1}] : [],
    }]
  })
  // Playground visual stress test: five distinct opponents, independent of authored wave counts.
  const enemies = demoHeroes.filter(hero => !teamIds.includes(hero.id)).slice(0, 5).map((hero, index) => ({
    ...hero,
    maxHealth: hero.health,
    gauge: sampleGauge[index],
    statuses: index === 0 ? [{name:'Rooted',turns:2}] : index === 1 ? [{name:'Jammed',turns:1},{name:'Unravelled',turns:3}] : index === 3 ? [{name:'Hemorrhage',turns:1}] : [],
  }))

  if (showResults) {
    return (
      <div className="battle-preview" data-speed={speed} data-reduced-motion={reducedMotion}>
        <div className="battle-preview__topbar"><Button size="small" variant="quiet" icon={<ArrowLeft size={15}/>} onClick={onExit}>Back to Campaign</Button><Badge variant="gold">Result preview</Badge></div>
        <Paper tone="raised" className="battle-result">
          <span className="battle-result__crest"><Shield size={30}/></span>
          <span className="building-eyebrow">CHAPTER {chapter.number} · STAGE {stage.stage}</span>
          <h2 className="font-accent">Victory Preview</h2>
          <p>This is a presentation-only result screen. No combat was resolved and no rewards were granted.</p>
          <div className="battle-result__stats">
            <div><strong>4,820</strong><small>Example damage</small></div>
            <div><strong>1,240</strong><small>Example healing</small></div>
            <div><strong>7</strong><small>Status applications</small></div>
          </div>
          <div className="battle-result__breakdown">
            <h3>Example contribution</h3>
            {team.map((hero, index) => <div key={hero.id}><span>{hero.name}</span><strong>{[1420, 980, 840, 620, 960][index].toLocaleString()}</strong></div>)}
          </div>
          <div className="battle-result__rewards"><span>Reward preview</span><RewardItems rewards={[{id:"aether"},...(stage.boss?[{id:"faint-"+chapter.aspect.toLowerCase()+"-shard"}]:[])]} note="Fixed stage reward types; amounts TBD."/></div>
          <div className="battle-result__actions"><Button variant="quiet" onClick={onExit}>Return to Campaign</Button><Button onClick={onClear}>Mark stage clear · Demo</Button></div>
        </Paper>
      </div>
    )
  }

  return (
    <div className="battle-preview" data-speed={speed} data-reduced-motion={reducedMotion}>
      <Paper as="header" tone="ornate" className="battle-preview__header">
      <div className="battle-preview__topbar">
        <Button size="small" variant="quiet" icon={<ArrowLeft size={15}/>} onClick={onExit}>Back to Campaign</Button>
        <div><Badge>5-enemy visual test</Badge><Badge>{speed} display speed</Badge></div>
      </div>
      <div className="battle-preview__heading">
        <div><span className="building-eyebrow">CHAPTER {chapter.number} · STAGE {stage.stage}{stage.boss ? ' · BOSS STAGE' : ''}</span><h2 className="font-accent">{chapter.name}</h2></div>
        <div className="battle-preview__controls"><SegmentedControl value={speed} onChange={setSpeed} options={['1×', '2×']} size="small"/><SegmentedControl value={wave} onChange={setWave} options={Array.from({ length: stage.waves }, (_, index) => ({ value: index + 1, label: 'Wave ' + (index + 1) }))} size="small"/></div>
      </div>
      </Paper>
      <div className="battlefield">
        <img className="battlefield__background" src={battlefieldArt} alt={chapter.aspect+" battlefield"}/>
        {team.map(hero => <BattleUnit key={hero.id} unit={hero} side="hero" index={['F1','F2','B1','B2','B3'].indexOf(hero.position)}/>)}
        {enemies.slice(0,5).map((enemy,index) => <BattleUnit key={enemy.id} unit={enemy} side="enemy" index={index}/>)}
      </div>
      <Paper as="footer" tone="ornate" className="battle-preview__footer">
      <div className="battle-preview__action-log">
        <div><span className="building-eyebrow">ACTION QUEUE PREVIEW</span><p>Speed determines turn order in the continuous action queue. Ultimate gauges fill from actions and incoming hits.</p></div>
        <Button onClick={() => setShowResults(true)}>Open result preview</Button>
      </div>
      <p className="building-note">This screen establishes battlefield layout, five-position formations, Health, Ultimate gauges, status indicators and speed controls. It does not execute combat; the real action queue, damage, healing, reactions and rewards will be implemented in the separate combat engine.</p>
      </Paper>
    </div>
  )
}

export default function BattlePreview(props) {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [])
  return createPortal(<main className="battle-screen" aria-label="Campaign combat"><BattleContent {...props}/></main>,document.body)
}
