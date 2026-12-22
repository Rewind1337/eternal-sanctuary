import { buildingAccess } from '../../game/data/buildingWorkspaces.js'
import { useGame } from '../../game/state/GameContext.js'
import Button from '../../components/Button.jsx'
import { useEffect, useRef, useState } from 'react'
import { useDraggable } from 'react-use-draggable-scroll-safe'
import Modal from '../../components/Modal.jsx'
import BuildingWorkspace from './BuildingWorkspace.jsx'
import { buildings, questBoardMarker, TOWN_WIDTH } from '../data/buildings.js'
import BuildingMarker from './BuildingMarker.jsx'
import TownHud from './TownHud.jsx'
import './TownView.scss'

function TownView({ isQuestsOpen, onOpenQuests, onCloseQuests, onOpenDeveloperTools }) {
  const { state, dispatch } = useGame()
  const markers=buildings.map(b=>{const a=buildingAccess(state,b.id);return {...b,...a,unlock:a.reason}})
  const questAccess=buildingAccess(state,'quest-board')
  const tutorialActive = state.playground.scenario === 'fresh' && state.gacha.totalSummons < 2
  const tutorialBuilding = state.gacha.totalSummons === 1 && !state.campaign.clearedStages.includes(1) ? 'harbour' : 'summoning-hall'
  const [summonRevealPending, setSummonRevealPending] = useState(false)
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth)
  const [selectedBuilding, setSelectedBuilding] = useState(null)
  const [selectedBuildingTab, setSelectedBuildingTab] = useState(null)
  const viewportRef = useRef(null)
  const scrollRef = useRef(null)

  const canPan = viewportWidth < TOWN_WIDTH
  const { events: dragEvents } = useDraggable(scrollRef, {
    isMounted: canPan,
    safeDisplacement: 12,
    decayRate: 0.94,
  })

  useEffect(() => {
    const viewport = viewportRef.current
    const scrollArea = scrollRef.current
    if (!viewport || !scrollArea) return undefined

    let previousWidth = viewport.clientWidth
    scrollArea.scrollLeft = Math.max(0, (TOWN_WIDTH - previousWidth) / 2)

    function handleResize() {
      const nextWidth = viewport.clientWidth
      const center = scrollArea.scrollLeft + previousWidth / 2
      const maxScroll = Math.max(0, TOWN_WIDTH - nextWidth)
      scrollArea.scrollLeft = nextWidth >= TOWN_WIDTH
        ? 0
        : Math.min(maxScroll, Math.max(0, center - nextWidth / 2))
      previousWidth = nextWidth
      setViewportWidth(nextWidth)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (!tutorialActive || summonRevealPending) return
    setSelectedBuilding(markers.find(building => building.id === tutorialBuilding))
    setSelectedBuildingTab(tutorialBuilding === 'harbour' ? 'Campaign' : null)
  }, [tutorialActive, tutorialBuilding, summonRevealPending])

  function openBuilding(building, initialTab = null) {
    if (building.eligible) { dispatch({type:'sanctuary/unlock-building',payload:building.id}); return }
    if (building.unlocked) {
      setSelectedBuilding(building)
      setSelectedBuildingTab(initialTab)
    }
  }

  return (
    <section className="town-view" aria-label="Sanctuary town panorama" ref={viewportRef}>
      <div
        className={[
          'town-scroll-area',
          canPan ? 'town-scroll-area--pannable' : 'town-scroll-area--centered',
        ].join(' ')}
        ref={scrollRef}
        {...(canPan ? dragEvents : {})}
      >
        <div
          className={[
            'town-world',
            canPan ? 'town-world--pannable' : 'town-world--centered',
          ].join(' ')}
          style={{ width: TOWN_WIDTH }}
        >
          <div className="town-background" aria-hidden="true">
            <div className="town-background__shoreline" />
            <div className="town-background__plaza" />
            <div className="town-background__path town-background__path--west" />
            <div className="town-background__path town-background__path--east" />
            <div className="town-background__garden town-background__garden--west" />
            <div className="town-background__garden town-background__garden--east" />
            <div className="town-background__water" />
          </div>

          <div className="town-atmosphere" aria-hidden="true">
            <span className="atmosphere-glow atmosphere-glow--beacon" />
            <span className="atmosphere-glow atmosphere-glow--plaza" />
            <span className="town-label town-label--west">THE GARDEN WALK</span>
            <span className="town-label town-label--north">THE OLD SANCTUARY</span>
            <span className="town-label town-label--east">THE WORKSHOPS</span>
            <span className="town-label town-label--water">THE QUIET WATER</span>
          </div>

          {markers.map((building) => (
            <BuildingMarker
              key={building.id}
              building={building}
              onClick={() => openBuilding(building)}
            />
          ))}

          <BuildingMarker building={{...questBoardMarker,...questAccess,unlock:questAccess.reason}} onClick={onOpenQuests} />
        </div>
      </div>

      <TownHud
        isQuestsOpen={isQuestsOpen}
        onOpenQuests={questAccess.unlocked ? onOpenQuests : undefined}
        onCloseQuests={onCloseQuests}
      />

      <Modal
        isOpen={Boolean(selectedBuilding)}
        onClose={() => { setSelectedBuilding(null); setSelectedBuildingTab(null) }}
        eyebrow="SANCTUARY BUILDING"
        title={selectedBuilding?.name ?? ''}
        description={tutorialActive ? (tutorialBuilding === 'harbour' ? 'Tutorial: win Chapter 1 Stage 1 with your first hero.' : 'Tutorial: summon one hero using your Scroll.') : selectedBuilding?.description}
        accent={selectedBuilding?.color}
        headerActions={<Button size="small" variant="quiet" onClick={onOpenDeveloperTools}>Developer tools</Button>}
        icon={selectedBuilding ? "buildings:"+selectedBuilding.id : undefined}
        size={["hero-hall","summoning-hall","forge","harbour","lighthouse"].includes(selectedBuilding?.id) ? "screen" : "wide"}
      >
        {selectedBuilding && <BuildingWorkspace key={selectedBuilding.id} building={selectedBuilding} initialTab={selectedBuildingTab} onSummonRevealChange={setSummonRevealPending} tutorialActive={tutorialActive} />}
      </Modal>
    </section>
  )
}

export default TownView
