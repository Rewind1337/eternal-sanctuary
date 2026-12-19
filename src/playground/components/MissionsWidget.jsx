import { useState } from 'react'

const missionCategories = [
  {
    id: 'daily',
    icon: '☼',
    title: 'Daily Missions',
    description: 'Short tasks that refresh each day.',
  },
  {
    id: 'weekly',
    icon: '◷',
    title: 'Weekly Missions',
    description: 'Longer goals that progress throughout the week.',
  },
  {
    id: 'achievements',
    icon: '✧',
    title: 'Achievements',
    description: 'Long-term milestones across your journey.',
  },
]

function MissionsWidget() {
  const [isOpen, setIsOpen] = useState(false)

  function closeMissions() {
    setIsOpen(false)
  }

  return (
    <>
      <button
        className="missions-widget"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <span className="missions-widget__icon" aria-hidden="true">
          ☷
        </span>
        <span className="missions-widget__copy">
          <span className="missions-widget__title">Missions</span>
          <span className="missions-widget__description">
            Daily, weekly & achievements
          </span>
        </span>
        <span className="missions-widget__arrow" aria-hidden="true">
          ›
        </span>
      </button>

      {isOpen && (
        <div className="missions-dialog-layer">
          <button
            className="missions-dialog-backdrop"
            type="button"
            aria-label="Close missions"
            onClick={closeMissions}
          />

          <section
            className="missions-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="missions-dialog-title"
          >
            <div className="missions-dialog__header">
              <div>
                <span className="missions-dialog__eyebrow">
                  SANCTUARY NOTICEBOARD
                </span>
                <h2
                  className="missions-dialog__title"
                  id="missions-dialog-title"
                >
                  Missions
                </h2>
              </div>

              <button
                className="missions-dialog__close"
                type="button"
                aria-label="Close missions"
                onClick={closeMissions}
              >
                ×
              </button>
            </div>

            <p className="missions-dialog__intro">
              Your daily tasks, weekly goals and long-term achievements will
              be gathered here.
            </p>

            <div className="missions-dialog__categories">
              {missionCategories.map((category) => (
                <div
                  className="missions-dialog__category"
                  key={category.id}
                >
                  <span
                    className="missions-dialog__category-icon"
                    aria-hidden="true"
                  >
                    {category.icon}
                  </span>
                  <span className="missions-dialog__category-copy">
                    <strong>{category.title}</strong>
                    <span>{category.description}</span>
                  </span>
                </div>
              ))}
            </div>

            <p className="missions-dialog__note">
              Placeholder destination only. Mission progress and rewards are
              not implemented yet.
            </p>
          </section>
        </div>
      )}
    </>
  )
}

export default MissionsWidget
