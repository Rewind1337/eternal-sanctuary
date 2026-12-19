import Button from '../../components/Button.jsx'
import './PlaygroundHeader.scss'

function PlaygroundHeader({ isRoadmapOpen, onToggleRoadmap }) {
  return (
    <header className="playground-header">
      <div className="playground-brand">
        <span className="brand-mark" aria-hidden="true">
          ✦
        </span>
        <div className="brand-copy">
          <span className="brand-name font-accent">Eternal Sanctuary</span>
          <span className="brand-context">UI Playground</span>
        </div>
      </div>

      <div className="playground-header__current">
        <span className="header-status-dot" />
        <span>Sanctuary Town View</span>
        <span className="header-divider">/</span>
        <span className="header-subtle">Prototype</span>
      </div>

      <Button
        className="roadmap-toggle"
        variant="secondary"
        size="small"
        icon="☷"
        aria-expanded={isRoadmapOpen}
        aria-controls="playground-roadmap"
        onClick={onToggleRoadmap}
      >
        Component roadmap
      </Button>
    </header>
  )
}

export default PlaygroundHeader
