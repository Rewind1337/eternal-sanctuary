import { useEffect, useRef, useState } from 'react'
import { useDraggable } from 'react-use-draggable-scroll-safe'
import Modal from '../../components/Modal.jsx'
import Paper from '../../components/Paper.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import { buildings, questBoardMarker, TOWN_WIDTH } from '../data/buildings.js'
import BuildingMarker from './BuildingMarker.jsx'
import TownHud from './TownHud.jsx'
import './TownView.scss'

const EDGE_ZONE = 100
const MAX_EDGE_SPEED = 520
const SPEED_CURVE = 1.65

function TownView({ isQuestsOpen, onOpenQuests, onCloseQuests }) {
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth)
  const [selectedBuilding, setSelectedBuilding] = useState(null)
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
    scrollArea.scrollLeft = Math.max(
      0,
      (TOWN_WIDTH - previousWidth) / 2,
    )

    function handleResize() {
      const nextWidth = viewport.clientWidth
      const currentCenter = scrollArea.scrollLeft + previousWidth / 2
      const maxScroll = Math.max(0, TOWN_WIDTH - nextWidth)
      const nextScroll = nextWidth >= TOWN_WIDTH
        ? 0
        : Math.min(maxScroll, Math.max(0, currentCenter - nextWidth / 2))

      previousWidth = nextWidth
      scrollArea.scrollLeft = nextScroll
      setViewportWidth(nextWidth)
    }

    window.addEventListener('resize', handleResize)

    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    const viewport = viewportRef.current
    const scrollArea = scrollRef.current

    if (!viewport || !scrollArea || !canPan) {
      return undefined
    }

    let animationFrame = null
    let previousFrameTime = 0
    let pointerX = null

    function stopEdgePan() {
      pointerX = null
      previousFrameTime = 0

      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame)
        animationFrame = null
      }
    }

    function updateEdgePan(timestamp) {
      if (pointerX === null) {
        animationFrame = null
        previousFrameTime = 0
        return
      }

      if (previousFrameTime === 0) {
        previousFrameTime = timestamp
      }

      const deltaSeconds = Math.min(
        (timestamp - previousFrameTime) / 1000,
        0.05,
      )
      previousFrameTime = timestamp

      let direction = 0
      let intensity = 0

      if (pointerX < EDGE_ZONE) {
        direction = -1
        intensity = (EDGE_ZONE - pointerX) / EDGE_ZONE
      } else if (pointerX > viewport.clientWidth - EDGE_ZONE) {
        direction = 1
        intensity = (
          pointerX - (viewport.clientWidth - EDGE_ZONE)
        ) / EDGE_ZONE
      }

      if (direction === 0) {
        stopEdgePan()
        return
      }

      const speed = MAX_EDGE_SPEED * Math.pow(intensity, SPEED_CURVE)
      const maxScroll = scrollArea.scrollWidth - scrollArea.clientWidth
      const nextScroll = Math.max(
        0,
        Math.min(
          maxScroll,
          scrollArea.scrollLeft + direction * speed * deltaSeconds,
        ),
      )

      if (nextScroll === scrollArea.scrollLeft) {
        animationFrame = null
        previousFrameTime = 0
        return
      }

      scrollArea.scrollLeft = nextScroll
      animationFrame = window.requestAnimationFrame(updateEdgePan)
    }

    function handleMouseMove(event) {
      if (
        event.buttons !== 0 ||
        (event.target instanceof Element &&
          event.target.closest('[data-town-ui]'))
      ) {
        stopEdgePan()
        return
      }

      const bounds = viewport.getBoundingClientRect()
      const nextPointerX = event.clientX - bounds.left
      const inLeftZone = nextPointerX < EDGE_ZONE
      const inRightZone = nextPointerX > bounds.width - EDGE_ZONE

      if (!inLeftZone && !inRightZone) {
        stopEdgePan()
        return
      }

      pointerX = nextPointerX

      if (animationFrame === null) {
        animationFrame = window.requestAnimationFrame(updateEdgePan)
      }
    }

    viewport.addEventListener('mousemove', handleMouseMove)
    viewport.addEventListener('mouseleave', stopEdgePan)

    return () => {
      stopEdgePan()
      viewport.removeEventListener('mousemove', handleMouseMove)
      viewport.removeEventListener('mouseleave', stopEdgePan)
    }
  }, [canPan])

  function openBuilding(building) {
    if (building.unlocked) setSelectedBuilding(building)
  }

  return (
    <section
      className="town-view"
      aria-label="Sanctuary town panorama"
      ref={viewportRef}
    >
      <div
        className={[
          'town-scroll-area',
          canPan
            ? 'town-scroll-area--pannable'
            : 'town-scroll-area--centered',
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

          {buildings.map((building) => (
            <BuildingMarker
              key={building.id}
              building={building}
              onClick={() => openBuilding(building)}
            />
          ))}

          <BuildingMarker
            building={questBoardMarker}
            onClick={onOpenQuests}
          />
        </div>
      </div>

      <TownHud
        isQuestsOpen={isQuestsOpen}
        onOpenQuests={onOpenQuests}
        onCloseQuests={onCloseQuests}
      />

      <Modal
        isOpen={Boolean(selectedBuilding)}
        onClose={() => setSelectedBuilding(null)}
        eyebrow="SANCTUARY BUILDING"
        title={selectedBuilding?.name ?? ''}
        description={selectedBuilding?.description}
      >
        <Paper tone="soft" padding={18}>
          <div className="building-preview">
            <span className="building-preview__eyebrow">INTERFACE PREVIEW</span>
            <p>
              This is where the {selectedBuilding?.name} interface will live.
              Its dedicated screen has not been implemented yet.
            </p>
            <div className="building-preview__progress">
              <span>Building interface</span>
              <ProgressBar value={0} max={1} />
              <span>Planned</span>
            </div>
          </div>
        </Paper>
      </Modal>
    </section>
  )
}

export default TownView
