import appIcon from '../../assets/branding/app-icon-192.webp'
import Button from '../../components/Button.jsx'
import './PlaygroundHeader.scss'

function PlaygroundHeader({ isRoadmapOpen, onToggleRoadmap, onOpenAssets, onOpenCombatLab, onOpenDeveloperTools }) {
  return (
    <header className="playground-header">
      <div className="playground-brand">
        <span className="brand-mark" aria-hidden="true">
          <img src={appIcon} alt="" width="30" height="30" style={{ objectFit: 'contain' }} />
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

      <div className="playground-header__actions">
      <Button variant="secondary" size="small" onClick={onOpenDeveloperTools}>Dev options</Button>
      <Button variant="secondary" size="small" onClick={onOpenCombatLab}>Combat lab</Button>
      <Button variant="secondary" size="small" onClick={onOpenAssets}>Asset catalogue</Button>
      <Button
        className="roadmap-toggle"
        variant="secondary"
        size="small"
        icon="☷"
        aria-expanded={isRoadmapOpen}
        aria-controls="playground-roadmap"
        onClick={onToggleRoadmap}
      >
        Project roadmap
      </Button>
      </div>
    </header>
  )
}

export default PlaygroundHeader
