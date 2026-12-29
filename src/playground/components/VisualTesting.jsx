import { useEffect,useMemo,useState } from 'react'
import { createPortal } from 'react-dom'
import { GameContext } from '../../game/state/GameContext.js'
import {createVisualFixture,createVisualCombat,createVisualBoss,visualCombatStage,VISUAL_FIXTURE_TIME} from '../data/visualFixtures.js'
import { makeBossStage } from '../../game/data/bossChallenges.js'
import { resolveVisualSuite,visualStepIndex } from '../data/visualTesting.js'
import TownView from './TownView.jsx'
import SummonReveal from './SummonReveal.jsx'
import BattlePreview from './BattlePreview.jsx'
import './VisualTesting.scss'

export default function VisualTesting({onClose,suiteId='latest'}){
 const [index,setIndex]=useState(0)
 const [hidden,setHidden]=useState(false)
 const steps=resolveVisualSuite(suiteId).steps
 const step=steps[index]
 const state=useMemo(()=>createVisualFixture(step),[step])
 const combat=useMemo(()=>step?.combat?createVisualCombat(step.combat,state):null,[step,state])
 const context=useMemo(()=>({state,dispatch:()=>{},saveStatus:'Preview only',lastSavedAt:null,previewNow:(step?.conservatoryReview||step?.harbourReview||step?.lighthouseReview||step?.archiveReview||step?.labReview||step?.spiritReview||step?.shrineReview||step?.shopReview||step?.shopSoldOut||step?.globalPanel)?VISUAL_FIXTURE_TIME:undefined,resetGame:()=>{}}),[state,step])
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
  {hidden&&createPortal(<button className="visual-testing-restore" onClick={()=>setHidden(false)} aria-label="Show visual testing controls">Show controls</button>,document.body)}
  {!hidden&&createPortal(<aside className="visual-testing-controls" aria-label="Visual testing controls">
   {<>
    <span title={step?.label??'All requested screenshots complete'}>{step?index+1+'/'+steps.length:'Done'}</span>
    <button disabled={index===0} title="Previous screenshot (F7)" onClick={()=>move(-1)}>‹</button>
    <button title="Next screenshot (F8)" onClick={()=>step?move(1):onClose()}>{step?'Next ›':'Finish'}</button>
    <button title="Hide controls (F9)" onClick={()=>setHidden(true)}>−</button>
    <button title="Exit visual testing" onClick={onClose}>×</button>
   </>}
  </aside>,document.body)}
 </GameContext.Provider>
}
