import { useEffect, useRef, useState } from 'react'
import { buildings, TOWN_WIDTH } from '../data/buildings.js'
import BuildingMarker from './BuildingMarker.jsx'
import MissionBoardMarker from './MissionBoardMarker.jsx'
import TownHud from './TownHud.jsx'

const EDGE_ZONE = 100
const MAX_EDGE_SPEED = 520
const SPEED_CURVE = 1.65

function TownView() {
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth)
  const [panOffset, setPanOffset] = useState(0)
  const panOffsetRef = useRef(0)
  const pointerXRef = useRef(null)

  const canPan = viewportWidth < TOWN_WIDTH

  useEffect(() => {
    function handleResize() {
      const nextWidth = window.innerWidth
      setViewportWidth(nextWidth)

      const maxPan = Math.max(0, TOWN_WIDTH - nextWidth)
      const nextOffset = nextWidth >= TOWN_WIDTH
        ? 0
        : Math.max(-maxPan, Math.min(0, panOffsetRef.current))

      panOffsetRef.current = nextOffset
      setPanOffset(nextOffset)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    let animationFrame = null
    let previousFrameTime = 0

    function stopPanning() {
      pointerXRef.current = null
      previousFrameTime = 0

      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame)
        animationFrame = null
      }
    }

    function updatePan(timestamp) {
      if (previousFrameTime === 0) {
        previousFrameTime = timestamp
      }

      const deltaSeconds = Math.min(
        (timestamp - previousFrameTime) / 1000,
        0.05,
      )
      previousFrameTime = timestamp

      const pointerX = pointerXRef.current

      if (pointerX !== null && canPan) {
        let direction = 0
        let intensity = 0

        if (pointerX < EDGE_ZONE) {
          direction = -1
          intensity = (EDGE_ZONE - pointerX) / EDGE_ZONE
        } else if (pointerX > viewportWidth - EDGE_ZONE) {
          direction = 1
          intensity = (pointerX - (viewportWidth - EDGE_ZONE)) / EDGE_ZONE
        }

        if (direction !== 0) {
          const speed = MAX_EDGE_SPEED * Math.pow(intensity, SPEED_CURVE)
          const maxPan = TOWN_WIDTH - viewportWidth
          const nextOffset = Math.max(
            -maxPan,
            Math.min(0, panOffsetRef.current + direction * speed * deltaSeconds),
          )

          if (nextOffset !== panOffsetRef.current) {
            panOffsetRef.current = nextOffset
            setPanOffset(nextOffset)
          }

          animationFrame = window.requestAnimationFrame(updatePan)
          return
        }
      }

      animationFrame = null
      previousFrameTime = 0
    }

    function startPanning() {
      if (canPan && animationFrame === null) {
        animationFrame = window.requestAnimationFrame(updatePan)
      }
    }

    function handleMouseMove(event) {
      pointerXRef.current = event.clientX
      startPanning()
    }

    function handleMouseLeave() {
      stopPanning()
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      stopPanning()
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [canPan, viewportWidth])

  const worldStyle = {
    width: TOWN_WIDTH,
    transform: 'translate3d(' + panOffset + 'px, 0, 0)',
  }

  return (
    <section className="town-view" aria-label="Sanctuary town panorama">
      <div className="town-viewport">
        <div
          className={[
            'town-world',
            canPan ? 'town-world--pannable' : 'town-world--centered',
          ].join(' ')}
          style={worldStyle}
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
            <BuildingMarker key={building.id} building={building} />
          ))}

          <MissionBoardMarker />
        </div>

        <TownHud />

        {canPan && (
          <>
            <div
              className="edge-pan-hint edge-pan-hint--left"
              aria-hidden="true"
            />
            <div
              className="edge-pan-hint edge-pan-hint--right"
              aria-hidden="true"
            />
            <div className="pan-instruction" aria-live="polite">
              Move your mouse to either edge to explore
            </div>
          </>
        )}

        {!canPan && (
          <div className="pan-instruction pan-instruction--static">
            Full panorama view
          </div>
        )}

        <div className="town-view__prototype-tag">
          <span />
          Placeholder landscape · Fixed building positions
        </div>
      </div>
    </section>
  )
}

export default TownView
