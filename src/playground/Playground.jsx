import { useState } from 'react'
import PlaygroundHeader from './components/PlaygroundHeader.jsx'
import RoadmapDrawer from './components/RoadmapDrawer.jsx'
import TownView from './components/TownView.jsx'
import './Playground.css'

function Playground() {
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false)

  function toggleRoadmap() {
    setIsRoadmapOpen((isOpen) => !isOpen)
  }

  function closeRoadmap() {
    setIsRoadmapOpen(false)
  }

  return (
    <div className="playground-shell">
      <PlaygroundHeader
        isRoadmapOpen={isRoadmapOpen}
        onToggleRoadmap={toggleRoadmap}
      />

      <main className="playground-main">
        <TownView />
      </main>

      <RoadmapDrawer
        isOpen={isRoadmapOpen}
        onClose={closeRoadmap}
      />
    </div>
  )
}

export default Playground
