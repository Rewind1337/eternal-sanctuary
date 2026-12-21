import { useEffect, useState } from 'react'
import Modal from '../../components/Modal.jsx'
import Button from '../../components/Button.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { HeroFragment } from './HeroPresentation.jsx'
import { demoHeroes } from '../data/demoHeroes.js'
import { duplicateShardAmount } from '../../game/data/rewardPolicies.js'
import './SummonReveal.scss'

export default function SummonReveal({ results, onClose }) {
  const [revealed, setRevealed] = useState(() => {
    try { return Boolean(JSON.parse(window.localStorage.getItem('eternal-sanctuary-settings') ?? '{}').reducedMotion) || window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return window.matchMedia('(prefers-reduced-motion: reduce)').matches }
  })
  useEffect(() => {
    if (revealed) return
    const timeout = window.setTimeout(() => setRevealed(true), 1700)
    return () => window.clearTimeout(timeout)
  }, [revealed])
  const highest = ['S','A','B','C'].find(rank => results.some(result => result.rank === rank))
  return <Modal isOpen size="screen" title={revealed ? 'Summon results' : 'Answering the call'} onClose={revealed ? onClose : () => setRevealed(true)}>
    <div className="summon-reveal" data-rank={highest}>
      {!revealed ? <><div className="summon-reveal__portal"><Sprite name="buildings:summoning-hall" size={180}/></div><h2 className="font-accent">The sanctuary calls…</h2><Button variant="secondary" onClick={() => setRevealed(true)}>Skip animation</Button></> : <>
        <h2 className="font-accent">{results.filter(result => result.isNew).length} new heroes · {results.length} summons</h2>
        <div className="summon-reveal__grid">{results.map(result => <article key={result.id} data-rank={result.rank} className="summon-reveal__card">
          <Sprite name={'heroes:'+result.heroId+'/'+result.heroId+'_full'} size={148}/>
          <Sprite name={'ranks:'+result.rank} size={36}/>
          <strong>{result.name}</strong><small>{result.rank} · {result.aspect}</small>
          {result.isNew ? <span>New hero</span> : <HeroFragment hero={demoHeroes.find(hero => hero.id === result.heroId)} amount={duplicateShardAmount(result.heroId) ?? 'TBD'} size={46}/>}
        </article>)}</div><Button onClick={onClose}>Continue</Button>
      </>}
    </div>
  </Modal>
}
