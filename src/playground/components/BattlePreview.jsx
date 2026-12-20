import { useState } from 'react'
import { ArrowLeft, Heart, Shield, Zap, Swords, Activity } from 'lucide-react'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import SegmentedControl from '../../components/SegmentedControl.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { demoHeroes } from '../data/demoHeroes.js'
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

function BattleUnit({ unit, side }) {
  const isHero = side === 'hero'
  return (
    <Paper tone="soft" className={'battle-unit battle-unit--' + side}>
      <div className="battle-unit__heading">
        <span className={isHero ? 'battle-unit__portrait aspect-' + unit.aspect.toLowerCase() : 'battle-unit__portrait battle-unit__portrait--enemy'}>
          {isHero ? <Sprite name={'heroes:' + unit.id + '/' + unit.id + '_circle'} size={40} /> : <Swords size={17} />}
        </span>
        <div><strong>{unit.name}</strong><small>{isHero ? unit.aspect + ' · ' + unit.rank + ' Rank' : unit.isBoss ? 'Boss placeholder' : 'Enemy placeholder'}</small></div>
        {unit.isBoss && <Badge variant="gold">Boss</Badge>}
      </div>
      {isHero && <div className="battle-unit__art"><Sprite name={'heroes:' + unit.id + '/' + unit.id + '_side'} size={110} /></div>}
      <div className="battle-unit__health">
        <div><Heart size={12}/><span>Health</span><strong>{unit.health.toLocaleString()} / {unit.maxHealth.toLocaleString()}</strong></div>
        <ProgressBar value={unit.health} max={unit.maxHealth}/>
      </div>
      {isHero && <div className="battle-unit__gauge">
        <div><Zap size={12}/><span>Ultimate gauge</span><strong>{unit.gauge} / 100</strong></div>
        <ProgressBar value={unit.gauge} max={100}/>
      </div>}
      {unit.statuses?.length > 0 && <div className="battle-unit__statuses">{unit.statuses.map(status => <Badge key={status}><Sprite name={'status-icons:' + status.toLowerCase().replaceAll(' ', '-')} size={18} /> {status} · 1T</Badge>)}</div>}
      {isHero && <small className="battle-unit__position">{unit.position} · Speed {unit.speed}</small>}
    </Paper>
  )
}

function BattlePreview({ stage, teamIds = [], onExit, onClear }) {
  const [wave, setWave] = useState(1)
  const [initialPreferences] = useState(readBattlePreferences)
  const [speed, setSpeed] = useState(initialPreferences.speed)
  const [reducedMotion] = useState(initialPreferences.reducedMotion)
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
      statuses: index === 1 ? ['Soaked'] : [],
    }]
  })
  const enemies = Array.from({ length: stage.enemiesPerWave }, (_, index) => {
    const isBoss = stage.boss && wave === stage.waves && index === 0
    const health = isBoss ? 2400 : 900 + index * 100
    return {
      id: 'enemy-' + index,
      name: isBoss ? 'Uncatalogued Boss' : 'Unknown Enemy #' + String(index + 1).padStart(2, '0'),
      health,
      maxHealth: health,
      isBoss,
      statuses: index === 0 ? ['Rooted'] : index === 1 ? ['Jammed'] : [],
    }
  })

  if (showResults) {
    return (
      <div className="battle-preview" data-speed={speed} data-reduced-motion={reducedMotion}>
        <div className="battle-preview__topbar"><Button size="small" variant="quiet" icon={<ArrowLeft size={15}/>} onClick={onExit}>Back to Campaign</Button><Badge variant="gold">Result preview</Badge></div>
        <Paper tone="raised" className="battle-result">
          <span className="battle-result__crest"><Shield size={30}/></span>
          <span className="building-eyebrow">CHAPTER 1 · STAGE {stage.stage}</span>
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
          <div className="battle-result__rewards"><span>Reward preview</span><strong>Aether · Experience items · chapter materials</strong></div>
          <div className="battle-result__actions"><Button variant="quiet" onClick={onExit}>Return to Campaign</Button><Button onClick={onClear}>Mark stage clear · Demo</Button></div>
        </Paper>
      </div>
    )
  }

  return (
    <div className="battle-preview">
      <div className="battle-preview__topbar">
        <Button size="small" variant="quiet" icon={<ArrowLeft size={15}/>} onClick={onExit}>Back to Campaign</Button>
        <div><Badge>Battle UI preview</Badge><Badge>{speed} display speed</Badge></div>
      </div>
      <div className="battle-preview__heading">
        <div><span className="building-eyebrow">CHAPTER 1 · STAGE {stage.stage}{stage.boss ? ' · BOSS STAGE' : ''}</span><h2 className="font-accent">The Sanctuary Outskirts</h2></div>
        <div className="battle-preview__controls"><SegmentedControl value={speed} onChange={setSpeed} options={['1×', '2×']} size="small"/><SegmentedControl value={wave} onChange={setWave} options={Array.from({ length: stage.waves }, (_, index) => ({ value: index + 1, label: 'Wave ' + (index + 1) }))} size="small"/></div>
      </div>
      <div className="battlefield">
        <section className="battlefield-side battlefield-side--heroes">
          <div className="battlefield-side__heading"><span>YOUR TEAM</span><Badge>{team.length} Heroes</Badge></div>
          <div className="battlefield-units">{team.map(hero => <BattleUnit key={hero.id} unit={hero} side="hero"/>)}</div>
        </section>
        <div className="battlefield-divider"><Activity size={20}/><span>VS</span></div>
        <section className="battlefield-side battlefield-side--enemies">
          <div className="battlefield-side__heading"><span>ENEMY FORMATION</span><Badge>{enemies.length} Enemies</Badge></div>
          <div className="battlefield-units">{enemies.map(enemy => <BattleUnit key={enemy.id} unit={enemy} side="enemy"/>)}</div>
        </section>
      </div>
      <Paper tone="soft" className="battle-preview__action-log">
        <div><span className="building-eyebrow">ACTION QUEUE PREVIEW</span><p>Speed determines turn order in the continuous action queue. Ultimate gauges fill from actions and incoming hits.</p></div>
        <Button onClick={() => setShowResults(true)}>Open result preview</Button>
      </Paper>
      <p className="building-note">This screen establishes battlefield layout, five-position formations, Health, Ultimate gauges, status indicators and speed controls. It does not execute combat; the real action queue, damage, healing, reactions and rewards will be implemented in the separate combat engine.</p>
    </div>
  )
}

export default BattlePreview
