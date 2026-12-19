function MissionBoardMarker() {
  return (
    <div className="mission-board-marker" role="img" aria-label="Mission Board">
      <div className="mission-board-marker__post" />
      <div className="mission-board-marker__sign">
        <span className="mission-board-marker__pin">✦</span>
        <span className="mission-board-marker__title">MISSIONS</span>
        <span className="mission-board-marker__lines">
          <i />
          <i />
          <i />
        </span>
      </div>
      <span className="mission-board-marker__label">Mission Board</span>
    </div>
  )
}

export default MissionBoardMarker
