import { roadmapSections } from '../data/roadmap.js'

function RoadmapDrawer({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <button
          className="roadmap-backdrop"
          type="button"
          aria-label="Close component roadmap"
          onClick={onClose}
        />
      )}

      <aside
        id="playground-roadmap"
        className={[
          'roadmap-drawer',
          isOpen ? 'roadmap-drawer--open' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-labelledby="roadmap-title"
        aria-hidden={!isOpen}
      >
        <div className="roadmap-drawer__header">
          <div>
            <span className="eyebrow">PLAYGROUND INDEX</span>
            <h2 id="roadmap-title">Component roadmap</h2>
            <p>Everything planned for the game interface.</p>
          </div>
          <button
            className="roadmap-close"
            type="button"
            onClick={onClose}
            aria-label="Close roadmap"
            tabIndex={isOpen ? 0 : -1}
          >
            ×
          </button>
        </div>

        <div className="roadmap-drawer__legend">
          <span className="legend-dot legend-dot--active" />
          Active prototype
          <span className="legend-dot legend-dot--planned" />
          Planned
        </div>

        <div className="roadmap-drawer__sections">
          {roadmapSections.map((section) => (
            <section className="roadmap-section" key={section.id}>
              <div className="roadmap-section__heading">
                <h3>{section.title}</h3>
                {section.id === 'sanctuary' ? (
                  <span className="roadmap-status roadmap-status--active">
                    In progress
                  </span>
                ) : (
                  <span className="roadmap-status">Planned</span>
                )}
              </div>
              <p>{section.description}</p>
              <ul>
                {section.items.map((item, index) => (
                  <li
                    className={
                      section.id === 'sanctuary' && index < 3
                        ? 'roadmap-item roadmap-item--active'
                        : 'roadmap-item'
                    }
                    key={item}
                  >
                    <span className="roadmap-item__marker" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </aside>
    </>
  )
}

export default RoadmapDrawer
