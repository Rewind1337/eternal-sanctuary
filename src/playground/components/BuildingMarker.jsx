function BuildingMarker({ building }) {
  const markerStyle = {
    left: building.x,
    top: building.y,
    '--building-color': building.color,
    '--marker-size': building.size + 'px',
  }

  const markerClass = [
    'building-marker',
    building.unlocked ? 'building-marker--unlocked' : 'building-marker--locked',
    building.landmark ? 'building-marker--landmark' : '',
    building.compact ? 'building-marker--compact' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={markerClass}
      style={markerStyle}
      role="img"
      aria-label={
        building.name + (building.unlocked ? '' : ', locked')
      }
    >
      <div className="building-marker__ground" />
      <div className="building-marker__orb">
        <span className="building-marker__shine" />
        {building.landmark && (
          <span className="building-marker__beacon" aria-hidden="true">
            ✦
          </span>
        )}
        {!building.unlocked && (
          <span className="building-marker__lock" aria-hidden="true">
            ◈
          </span>
        )}
      </div>

      <span className="building-marker__name">{building.name}</span>
      {!building.unlocked && (
        <span className="building-marker__unlock">
          Unlock: {building.unlock}
        </span>
      )}
    </div>
  )
}

export default BuildingMarker
