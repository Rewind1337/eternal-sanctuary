import { useEffect, useState } from 'react'
import Modal from '../../components/Modal.jsx'
import Button from '../../components/Button.jsx'
import { Sprite, getSpriteUrl } from '../../data/spriteDatabase.jsx'
import { HeroFragment } from './HeroPresentation.jsx'
import { demoHeroes } from '../data/demoHeroes.js'
import { duplicateShardAmount } from '../../game/data/rewardPolicies.js'
import './SummonReveal.scss'

export function SummonResultCard({result}) {
  const hero=demoHeroes.find(entry=>entry.id===result.heroId)
  return <article data-rank={result.rank} className="summon-reveal__card">
    <div className="summon-reveal__art"><Sprite name={'heroes:'+result.heroId+'/'+result.heroId+'_full'} size="100%"/></div>
    <div className="summon-reveal__icons">
      <Sprite name={'aspects:'+result.aspect} size={28} title={result.aspect}/>
      {hero && <Sprite name={'attributes:'+hero.primary} size={28} title={hero.primary}/>}
      <Sprite name={'ranks:'+result.rank} size={30} title={result.rank+' Rank'}/>
    </div>
    <strong>{result.name}</strong><small>{result.title}</small>
    <div className="summon-reveal__outcome">{result.isNew ? <span>New hero</span> : <><HeroFragment hero={hero} amount={duplicateShardAmount(result.heroId) ?? undefined} size={46}/><small>Duplicate</small></>}</div>
  </article>
}

export default function SummonReveal({ results, onClose,holdRitual=false,initialRevealed=false }) {
  const [revealed, setRevealed] = useState(() => {
    if(holdRitual)return false
    if(initialRevealed)return true
    try { return Boolean(JSON.parse(window.localStorage.getItem('eternal-sanctuary-settings') ?? '{}').reducedMotion) || window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return window.matchMedia('(prefers-reduced-motion: reduce)').matches }
  })
  useEffect(() => {
    if (revealed||holdRitual) return
    const timeout = window.setTimeout(() => setRevealed(true), 1700)
    return () => window.clearTimeout(timeout)
  }, [revealed,holdRitual])
  const highest = ['S','A','B','C'].find(rank => results.some(result => result.rank === rank))
  return <Modal isOpen size="screen" title={revealed ? 'Summon results' : 'Answering the call'} onClose={revealed ? onClose : () => setRevealed(true)}>
    <div className="summon-reveal" data-rank={highest} data-ritual={!revealed} style={!revealed ? {"--ritual-art": `url("${getSpriteUrl("background","environments/buildings/summoning_chamber")}")`} : undefined}>
      {!revealed ? <><div className="summon-reveal__portal"><Sprite name="background:environments/buildings/summoning_portal" size="100%"/></div><h2 className="font-accent">The sanctuary calls…</h2><Button variant="secondary" onClick={() => setRevealed(true)}>Skip animation</Button></> : <>
        <h2 className="font-accent">{results.filter(result => result.isNew).length} new {results.filter(result => result.isNew).length===1?'hero':'heroes'} · {results.length} {results.length===1?'summon':'summons'}</h2>
        <hr className="ornate-separator"/>
        <div className="summon-reveal__grid" data-multi={results.length>1} data-partial={results.length>1&&results.length<10}>{results.map(result=><SummonResultCard key={result.id} result={result}/>)}</div><Button onClick={onClose}>Continue</Button>
      </>}
    </div>
  </Modal>
}
