import { useEffect,useMemo,useState } from 'react'
import { createPortal } from 'react-dom'
import { GameContext } from '../../game/state/GameContext.js'
import {createVisualFixture,createVisualCombat,createVisualBoss,visualCombatStage,VISUAL_FIXTURE_TIME} from '../data/visualFixtures.js'
import { makeBossStage } from '../../game/data/bossChallenges.js'
import { resolveVisualSuite,visualStepIndex,visualViewportReadout } from '../data/visualTesting.js'
import TownView from './TownView.jsx'
import SummonReveal from './SummonReveal.jsx'
import BattlePreview from './BattlePreview.jsx'
import './VisualTesting.scss'

function readViewport(){
 return visualViewportReadout({width:window.innerWidth,height:window.innerHeight,visibleWidth:window.visualViewport?.width,visibleHeight:window.visualViewport?.height,dpr:window.devicePixelRatio})
}

export default function VisualTesting({onClose,suiteId='latest'}){
 const [index,setIndex]=useState(0)
 const [hidden,setHidden]=useState(false)
 const [atTop,setAtTop]=useState(false)
 const [viewport,setViewport]=useState(readViewport)
 const suite=resolveVisualSuite(suiteId)
 const steps=suite.steps
 const step=steps[index]
 const state=useMemo(()=>createVisualFixture(step),[step])
 const combat=useMemo(()=>step?.combat?createVisualCombat(step.combat,state):null,[step,state])
 const context=useMemo(()=>({state,dispatch:()=>{},saveStatus:'Preview only',lastSavedAt:null,previewNow:(step?.conservatoryReview||step?.harbourReview||step?.lighthouseReview||step?.archiveReview||step?.labReview||step?.spiritReview||step?.shrineReview||step?.shopReview||step?.shopSoldOut||step?.globalPanel)?VISUAL_FIXTURE_TIME:undefined,resetGame:()=>{}}),[state,step])
 useEffect(()=>{
  const update=()=>setViewport(readViewport())
  const visual=window.visualViewport
  window.addEventListener('resize',update)
  visual?.addEventListener('resize',update)
  return ()=>{window.removeEventListener('resize',update);visual?.removeEventListener('resize',update)}
 },[])
 function move(delta){setIndex(i=>visualStepIndex(i,delta,steps.length))}
 useEffect(()=>{
  const key=e=>{
   if(e.key==='F8'||e.key==='F9'||e.key==='F7'){
    e.preventDefault();e.stopImmediatePropagation()
    if(e.key==='F8')setIndex(i=>visualStepIndex(i,1,steps.length))
    if(e.key==='F7')setIndex(i=>visualStepIndex(i,-1,steps.length))
    if(e.key==='F9')setHidden(v=>!v)
   }
  }
  window.addEventListener('keydown',key,true)
  return ()=>window.removeEventListener('keydown',key,true)
 },[steps.length])
 return <GameContext.Provider value={context}>
  {step&&!step.unavailable&&<TownView key={step.id} visualStep={step} playgroundToolsOpen isQuestsOpen={false}/>}
  {step?.ritual&&<SummonReveal key={step.id} results={[]} holdRitual onClose={()=>move(1)}/>}
  {step?.summonResultCount&&<SummonReveal key={step.id} results={state.gacha.history.slice(-step.summonResultCount)} initialRevealed onClose={()=>move(1)}/>}
  {step?.boss&&<BattlePreview key={step.id} stage={makeBossStage(step.boss,1)} initialPlayback={step.bossSupports?createVisualBoss(makeBossStage(step.boss,1),state):null} teamIds={state.teams.presets.Favourites} initialPaused visualPreview onExit={()=>move(1)} onClear={()=>move(1)}/>}
  {step?.combat&&combat&&!step.unavailable&&<BattlePreview key={step.id} stage={visualCombatStage} teamIds={state.teams.presets.Favourites} initialPlayback={combat} initialPaused visualPreview previewManual={step.combat==='targeting'} onExit={()=>move(1)} onClear={()=>move(1)}/>}
  {(step?.unavailable||(step?.combat&&!combat))&&createPortal(<div className="visual-testing-controls" style={{bottom:48}}>Fixture unavailable: {step.label}. {step.unavailable}</div>,document.body)}
  {hidden&&createPortal(<button className={"visual-testing-restore"+(atTop?" visual-testing-restore--top":"")} onClick={()=>setHidden(false)} aria-label="Show visual testing controls">Show controls</button>,document.body)}
  {!hidden&&createPortal(<aside className={"visual-testing-controls"+(atTop?" visual-testing-controls--top":"")} aria-label="Visual testing controls">
   <div className="visual-testing-controls__step">
    <strong title={suite.label}>{suite.id==='vt06-mobile-portrait'?'Mobile · ':''}{step?index+1+'/'+steps.length:'Done'}</strong>
    <select aria-label="Jump to screenshot fixture" value={index} onChange={event=>setIndex(Number(event.target.value))}>
     {steps.map((entry,i)=><option key={entry.id} value={i}>{i+1}. {entry.label}</option>)}
     {!step&&<option value={steps.length}>All screenshots complete</option>}
    </select>
   </div>
   <div className="visual-testing-controls__viewport" title="Browser layout viewport in CSS pixels; visual viewport when different; device pixel ratio">
    <strong>{viewport.layout}</strong>
    {viewport.visible&&<span>{viewport.visible}</span>}
    <span>{viewport.dpr}</span>
   </div>
   <div className="visual-testing-controls__actions">
    <button disabled={index===0} title="Previous screenshot (F7)" aria-label="Previous screenshot" onClick={()=>move(-1)}>‹</button>
    <button title="Next screenshot (F8)" onClick={()=>step?move(1):onClose()}>{step?'Next ›':'Finish'}</button>
    <button title="Move controls to opposite edge" aria-label="Move controls to opposite edge" onClick={()=>setAtTop(value=>!value)}>⇅</button>
    <button title="Hide controls (F9)" aria-label="Hide visual testing controls" onClick={()=>setHidden(true)}>−</button>
    <button title="Exit visual testing" aria-label="Exit visual testing" onClick={onClose}>×</button>
   </div>
  </aside>,document.body)}
 </GameContext.Provider>
}
