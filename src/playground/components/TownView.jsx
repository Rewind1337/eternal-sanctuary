import { Sprite } from "../../data/spriteDatabase.jsx"
import { tutorialStep } from '../../game/data/tutorial.js'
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

function TownView({ isQuestsOpen, onOpenQuests, onCloseQuests, onOpenDeveloperTools, playgroundToolsOpen,visualStep }) {
  const { state, dispatch } = useGame()
  const markers=buildings.map(b=>{const a=buildingAccess(state,b.id);return {...b,...a,unlock:a.reason}})
  const questAccess=buildingAccess(state,'quest-board')
  const step=tutorialStep(state)
  const tutorialActive=!visualStep&&step!=='complete'
  const tutorialBuilding=({summon:'summoning-hall',mailbox:'mailbox',craft:'forge',equip:'hero-hall',level:'hero-hall',team:'hero-hall','team-intro':'hero-hall'})[step]??'harbour'
  const tutorialText=({summon:'Summon a hero.',mailbox:'Claim the Keeper’s Gift.',craft:'Craft a compatible starter weapon.',equip:'Equip the crafted weapon on your Campaign hero.',level:'Use experience items to level up your Campaign hero.',team:'Assign a second hero in Teams.'})[step]??'Clear the next campaign stage.'
  const [summonRevealPending, setSummonRevealPending] = useState(false)
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth)
  const [zoomTarget,setZoomTarget]=useState(null)
  const zoomTimer=useRef(null)
  useEffect(()=>()=>window.clearTimeout(zoomTimer.current),[])
  const [selectedBuilding, setSelectedBuilding] = useState(()=>visualStep?.building&&!visualStep.town?markers.find(b=>b.id===visualStep.building):null)
  const [selectedBuildingTab, setSelectedBuildingTab] = useState(visualStep?.tab??null)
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
    if(visualStep?.town){const marker=scrollArea.querySelector('[data-building="'+visualStep.building+'"]');marker?.scrollIntoView({block:'nearest',inline:'center'})}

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
  }, [visualStep])

  useEffect(() => {
    if (!tutorialActive || summonRevealPending) return
    // Tutorial target transitions intentionally close the previous modal.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedBuilding(null)
    setSelectedBuildingTab(null)
    if(tutorialBuilding!=='mailbox'){
      const marker=scrollRef.current?.querySelector('[data-tutorial-target="building"]')
      marker?.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})
    }
  }, [tutorialActive, tutorialBuilding, summonRevealPending, step])

  useEffect(()=>{
    if(!tutorialActive)return
    function guard(event){
      const target=event.target
      if(!(target instanceof Element))return
      if(target.closest('.playground-header__actions'))return
      if(playgroundToolsOpen && target.closest('.ui-modal-layer,.side-drawer-layer,.battle-preview,.battle-screen'))return
      if(target.closest('.ui-modal-layer,.battle-preview,.side-drawer-layer') && (selectedBuilding||tutorialBuilding==='mailbox'))return
      if(target.closest('[data-tutorial-target="building"],.tutorial-mail-target'))return
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    document.addEventListener('click',guard,true)
    return ()=>document.removeEventListener('click',guard,true)
  },[tutorialActive,selectedBuilding,tutorialBuilding,playgroundToolsOpen])

  function openBuilding(building, initialTab = null) {
    if(tutorialActive && building.id!==tutorialBuilding)return
    if (building.eligible) dispatch({type:'sanctuary/unlock-building',payload:building.id})
    if ((building.unlocked || building.eligible) && !zoomTarget) {
      const finish=()=>{dispatch({type:'sanctuary/visit-building',payload:building.id});setZoomTarget(null);setSelectedBuilding(building);setSelectedBuildingTab(tutorialActive&&building.id==='harbour'?'Campaign':tutorialActive&&building.id==='forge'?'Crafting':tutorialActive&&building.id==='hero-hall'?(['team','team-intro'].includes(step)?'Teams':'Roster'):initialTab)}
      if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
      setZoomTarget(building)
      zoomTimer.current=window.setTimeout(finish,500)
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
        {...(canPan && !tutorialActive ? dragEvents : {})}
      >
        <div
          className={[
            'town-world',
            canPan ? 'town-world--pannable' : 'town-world--centered',
          ].join(' ')}
          style={{ width: TOWN_WIDTH, transformOrigin:zoomTarget?`${zoomTarget.x} ${zoomTarget.y}`:undefined, transform:zoomTarget?'scale(1.12)':undefined, transition:zoomTarget?'transform 500ms ease-in-out':'none' }}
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
              newlyUnlocked={state.sanctuary.newBuildingIds?.includes(building.id)}
              tutorialTarget={tutorialActive&&!selectedBuilding&&building.id===tutorialBuilding}
              onClick={() => openBuilding(building)}
            />
          ))}

          <BuildingMarker building={{...questBoardMarker,...questAccess,unlock:questAccess.reason}} onClick={tutorialActive?undefined:onOpenQuests} />
        </div>
      </div>

      {tutorialActive&&!selectedBuilding&&<><div className="tutorial-town-shade"/><aside className="tutorial-narration" role="status"><strong><Sprite name="actions:tutorial-quest" size={24}/> Sanctuary Keepers</strong><p>{tutorialText}</p></aside></>}
      <TownHud
        tutorialMailbox={tutorialActive&&tutorialBuilding==='mailbox'}
        visualMailbox={Boolean(visualStep?.mailbox)}
        visualStep={visualStep}
        tutorialActive={tutorialActive}
        isQuestsOpen={isQuestsOpen}
        onOpenQuests={questAccess.unlocked ? onOpenQuests : undefined}
        onCloseQuests={onCloseQuests}
      />

      <Modal
        isOpen={Boolean(selectedBuilding)}
        onClose={() => { setSelectedBuilding(null); setSelectedBuildingTab(null) }}
        eyebrow="SANCTUARY BUILDING"
        title={selectedBuilding?.name ?? ''}
        description={tutorialActive ? tutorialText : selectedBuilding?.description}
        accent={selectedBuilding?.color}
        headerActions={!tutorialActive&&<Button size="small" variant="quiet" onClick={onOpenDeveloperTools}>Developer tools</Button>}
        icon={selectedBuilding ? "buildings:"+selectedBuilding.id : undefined}
        size={["hero-hall","summoning-hall","forge","harbour","lighthouse","grand-archive"].includes(selectedBuilding?.id) ? "screen" : "wide"}
      >
        {selectedBuilding && <BuildingWorkspace key={selectedBuilding.id} building={selectedBuilding} initialTab={selectedBuildingTab} onSummonRevealChange={setSummonRevealPending} tutorialActive={tutorialActive} visualStep={visualStep} />}
      </Modal>
    </section>
  )
}

export default TownView
