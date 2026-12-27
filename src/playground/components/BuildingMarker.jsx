import { cx } from '../../utility/cx.js'
import { Sprite } from '../../data/spriteDatabase.jsx'
import './BuildingMarker.scss'

function BuildingMarker({ building, onClick, tutorialTarget = false, newlyUnlocked = false }) {
  const markerStyle = {
    left: building.x,
    top: building.y,
    '--building-color': building.color,
    '--marker-size': building.size + 'px',
  }

  return (
    <button
      className={cx(
        'building-marker',
        tutorialTarget && 'tutorial-target',
        newlyUnlocked && 'building-marker--new',
        building.unlocked
          ? 'building-marker--unlocked'
          : 'building-marker--locked',
        building.landmark && 'building-marker--landmark',
        building.compact && 'building-marker--compact',
      )}
      style={markerStyle}
      type="button"
      data-building={building.id}
      data-tutorial-target={tutorialTarget ? "building" : undefined}
      aria-disabled={!building.unlocked && !building.eligible}
      tabIndex={building.unlocked || building.eligible ? 0 : -1}
      onClick={() => {
        if (building.unlocked || building.eligible) onClick?.()
      }}
      aria-label={
        building.name + (building.unlocked ? '' : ', locked')
      }
    >
      <span className="building-marker__ground" aria-hidden="true" />
      <span className="building-marker__orb" aria-hidden="true">
        <span className="building-marker__shine" />
        <span className="building-marker__icon">
          <Sprite name={'buildings:' + building.id} size={building.size} />
        </span>
        {building.landmark && (
          <span className="building-marker__beacon">✦</span>
        )}
        {!building.unlocked && <span className="building-marker__lock">◈</span>}
      </span>

      <span className="building-marker__name">{building.name}</span>
      {!building.unlocked && (
        <span className="building-marker__unlock">
          {building.eligible ? 'Ready to open' : 'Unlock: '+building.unlock}
        </span>
      )}
    </button>
  )
}

export default BuildingMarker
