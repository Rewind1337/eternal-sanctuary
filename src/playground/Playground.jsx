import { useState } from 'react'
import PlaygroundHeader from './components/PlaygroundHeader.jsx'
import CombatLab from './components/CombatLab.jsx'
import AssetCatalogue from './components/AssetCatalogue.jsx'
import RoadmapDrawer from './components/RoadmapDrawer.jsx'
import TownView from './components/TownView.jsx'
import TutorialGuide from './components/TutorialGuide.jsx'
import './Playground.scss'

function Playground() {
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false)
  const [isCombatLabOpen, setIsCombatLabOpen] = useState(false)
  const [isAssetsOpen, setIsAssetsOpen] = useState(false)
  const [isQuestsOpen, setIsQuestsOpen] = useState(false)

  return (
    <div className="playground-shell">
      <PlaygroundHeader
        onOpenCombatLab={() => setIsCombatLabOpen(true)}
        onOpenAssets={() => setIsAssetsOpen(true)}
        isRoadmapOpen={isRoadmapOpen}
        onToggleRoadmap={() => setIsRoadmapOpen((open) => !open)}
      />

      <main className="playground-main">
        <TownView
          isQuestsOpen={isQuestsOpen}
          onOpenQuests={() => setIsQuestsOpen(true)}
          onCloseQuests={() => setIsQuestsOpen(false)}
        />
      </main>

      <TutorialGuide />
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
