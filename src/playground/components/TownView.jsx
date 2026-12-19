import { useEffect, useRef, useState } from 'react'
import { buildings, missionBoardMarker, TOWN_WIDTH } from '../data/buildings.js'
import BuildingMarker from './BuildingMarker.jsx'
import TownHud from './TownHud.jsx'

const EDGE_ZONE = 100
const MAX_EDGE_SPEED = 520
const SPEED_CURVE = 1.65

function getInitialPanOffset(viewportWidth) {
  return Math.max(0, (TOWN_WIDTH - viewportWidth) / 2)
}

function TownView() {
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth)
  const [panOffset, setPanOffset] = useState(() =>
    getInitialPanOffset(window.innerWidth),
  )
  const viewportRef = useRef(null)
  const worldRef = useRef(null)
  const panOffsetRef = useRef(panOffset)
  const pointerXRef = useRef(null)

  const canPan = viewportWidth < TOWN_WIDTH

  useEffect(() => {
    function handleResize() {
      const nextWidth = window.innerWidth
      const maxPan = Math.max(0, TOWN_WIDTH - nextWidth)
      const nextOffset = Math.min(maxPan, panOffsetRef.current)

      panOffsetRef.current = nextOffset
      setViewportWidth(nextWidth)
      setPanOffset(nextOffset)

      if (worldRef.current) {
        worldRef.current.style.transform =
          'translate3d(-' + nextOffset + 'px, 0, 0)'
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    const viewport = viewportRef.current

    if (!viewport || !canPan) {
      return undefined
    }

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
      let direction = 0
      let intensity = 0

      if (pointerX !== null && pointerX < EDGE_ZONE) {
        direction = -1
        intensity = (EDGE_ZONE - pointerX) / EDGE_ZONE
      } else if (
        pointerX !== null &&
        pointerX > viewportWidth - EDGE_ZONE
      ) {
        direction = 1
        intensity = (pointerX - (viewportWidth - EDGE_ZONE)) / EDGE_ZONE
      }

      if (direction === 0) {
        animationFrame = null
        previousFrameTime = 0
        return
      }

      const speed = MAX_EDGE_SPEED * Math.pow(intensity, SPEED_CURVE)
      const maxPan = Math.max(0, TOWN_WIDTH - viewportWidth)
      const nextOffset = Math.max(
        0,
        Math.min(
          maxPan,
          panOffsetRef.current + direction * speed * deltaSeconds,
        ),
      )

      if (nextOffset === panOffsetRef.current) {
        animationFrame = null
        previousFrameTime = 0
        return
      }

      panOffsetRef.current = nextOffset

      if (worldRef.current) {
        worldRef.current.style.transform =
          'translate3d(-' + nextOffset + 'px, 0, 0)'
      }

      animationFrame = window.requestAnimationFrame(updatePan)
    }

    function handleMouseMove(event) {
      pointerXRef.current = event.clientX

      if (animationFrame === null) {
        animationFrame = window.requestAnimationFrame(updatePan)
      }
    }

    viewport.addEventListener('mousemove', handleMouseMove)
    viewport.addEventListener('mouseleave', stopPanning)

    return () => {
      stopPanning()
      viewport.removeEventListener('mousemove', handleMouseMove)
      viewport.removeEventListener('mouseleave', stopPanning)
    }
  }, [canPan, viewportWidth])

  const worldStyle = {
    width: TOWN_WIDTH,
    transform: 'translate3d(-' + panOffset + 'px, 0, 0)',
  }

  return (
    <section className="town-view" aria-label="Sanctuary town panorama">
      <div className="town-viewport" ref={viewportRef}>
        <div
          className={[
            'town-world',
            canPan ? 'town-world--pannable' : 'town-world--centered',
          ].join(' ')}
          ref={worldRef}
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

          <BuildingMarker building={missionBoardMarker} />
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
