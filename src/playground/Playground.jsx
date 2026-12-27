import VisualTesting from './components/VisualTesting.jsx'
import { useState } from 'react'
import PlaygroundHeader from './components/PlaygroundHeader.jsx'
import CombatLab from './components/CombatLab.jsx'
import AssetCatalogue from './components/AssetCatalogue.jsx'
import RoadmapDrawer from './components/RoadmapDrawer.jsx'
import TownView from './components/TownView.jsx'
import DeveloperTools from './components/DeveloperTools.jsx'
import { useGame } from '../game/state/GameContext.js'
import TutorialGuide from './components/TutorialGuide.jsx'
import './Playground.scss'

function Playground() {
  const { state, dispatch } = useGame()
  const [visualTesting,setVisualTesting]=useState(false)
  const [isDeveloperToolsOpen, setIsDeveloperToolsOpen] = useState(false)
  const [scenarioRevision, setScenarioRevision] = useState(0)
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false)
  const [isCombatLabOpen, setIsCombatLabOpen] = useState(false)
  const [isAssetsOpen, setIsAssetsOpen] = useState(false)
  const [isQuestsOpen, setIsQuestsOpen] = useState(false)

  function loadScenario(scenario) {
    dispatch({ type: 'playground/load-scenario', payload: { scenario, now: Date.now() } })
    setIsDeveloperToolsOpen(false)
    setIsQuestsOpen(false)
    setIsRoadmapOpen(false)
    setIsCombatLabOpen(false)
    setIsAssetsOpen(false)
    if (scenario === 'fresh') {
      try { window.localStorage.removeItem('eternal-sanctuary-tutorial-complete') } catch { /* Tutorial still available via replay. */ }
    }
    setScenarioRevision(revision => revision + 1)
  }

  if(visualTesting)return <div className="playground-shell"><main className="playground-main"><VisualTesting suiteId={visualTesting} onClose={()=>setVisualTesting(false)}/></main></div>

  return (
    <div className="playground-shell">
      <PlaygroundHeader
        onOpenDeveloperTools={() => setIsDeveloperToolsOpen(true)}
        onOpenCombatLab={() => setIsCombatLabOpen(true)}
        onOpenAssets={() => setIsAssetsOpen(true)}
        isRoadmapOpen={isRoadmapOpen}
        onToggleRoadmap={() => setIsRoadmapOpen((open) => !open)}
      />

      <main className="playground-main">
        <TownView
          key={scenarioRevision}
          playgroundToolsOpen={isDeveloperToolsOpen || isCombatLabOpen || isAssetsOpen || isRoadmapOpen}
          onOpenDeveloperTools={() => setIsDeveloperToolsOpen(true)}
          isQuestsOpen={isQuestsOpen}
          onOpenQuests={() => setIsQuestsOpen(true)}
          onCloseQuests={() => setIsQuestsOpen(false)}
        />
      </main>

      {state.playground.scenario !== 'fresh' && <TutorialGuide key={scenarioRevision}/>}
      {isDeveloperToolsOpen && <DeveloperTools onClose={() => setIsDeveloperToolsOpen(false)} onLoadScenario={loadScenario} onStartVisualTesting={suiteId=>{setIsDeveloperToolsOpen(false);setVisualTesting(suiteId)}}/>}
      {isCombatLabOpen && <CombatLab onClose={() => setIsCombatLabOpen(false)}/>}
      {isAssetsOpen && <AssetCatalogue onClose={() => setIsAssetsOpen(false)}/>}

      <RoadmapDrawer
        isOpen={isRoadmapOpen}
        onClose={() => setIsRoadmapOpen(false)}
      />
    </div>
  )
}

export default Playground
