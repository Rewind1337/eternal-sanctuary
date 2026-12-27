import { useEffect,useMemo,useState } from 'react'
import { createPortal } from 'react-dom'
import { GameContext } from '../../game/state/GameContext.js'
import { createInitialGameState } from '../../game/state/initialGameState.js'
import { makeBossStage } from '../../game/data/bossChallenges.js'
import { latestVisualFeedback,visualStepIndex } from '../data/visualTesting.js'
import TownView from './TownView.jsx'
import SummonReveal from './SummonReveal.jsx'
import BattlePreview from './BattlePreview.jsx'
import './VisualTesting.scss'

export default function VisualTesting({onClose}){
 const [index,setIndex]=useState(0)
 const [hidden,setHidden]=useState(false)
 const state=useMemo(()=>createInitialGameState(),[])
 const context=useMemo(()=>({state,dispatch:()=>{},saveStatus:'Preview only',lastSavedAt:null,resetGame:()=>{}}),[state])
 const step=latestVisualFeedback[index]
 function move(delta){setIndex(i=>visualStepIndex(i,delta))}
 useEffect(()=>{
  const key=e=>{
   if(e.key==='F8'||e.key==='F9'||e.key==='F7'){
    e.preventDefault();e.stopImmediatePropagation()
    if(e.key==='F8')setIndex(i=>visualStepIndex(i,1))
    if(e.key==='F7')setIndex(i=>visualStepIndex(i,-1))
    if(e.key==='F9')setHidden(v=>!v)
   }
  }
  window.addEventListener('keydown',key,true)
  return ()=>window.removeEventListener('keydown',key,true)
 },[])
 return <GameContext.Provider value={context}>
  {step&&<TownView key={step.id} visualStep={step} playgroundToolsOpen isQuestsOpen={false}/>}
  {step?.ritual&&<SummonReveal results={[]} holdRitual onClose={()=>move(1)}/>}
  {step?.boss&&<BattlePreview stage={makeBossStage(step.boss,1)} teamIds={state.teams.presets.Favourites} initialPaused visualPreview onExit={()=>move(1)} onClear={()=>move(1)}/>}
  {createPortal(<aside className="visual-testing-controls" aria-label="Visual testing controls">
   {hidden?<button title="Show controls (F9)" onClick={()=>setHidden(false)}>◉</button>:<>
    <span title={step?.label??'All requested screenshots complete'}>{step?index+1+'/'+latestVisualFeedback.length:'Done'}</span>
    <button disabled={index===0} title="Previous screenshot (F7)" onClick={()=>move(-1)}>‹</button>
    <button title="Next screenshot (F8)" onClick={()=>step?move(1):onClose()}>{step?'Next ›':'Finish'}</button>
    <button title="Hide controls (F9)" onClick={()=>setHidden(true)}>−</button>
    <button title="Exit visual testing" onClick={onClose}>×</button>
   </>}
  </aside>,document.body)}
 </GameContext.Provider>
}
