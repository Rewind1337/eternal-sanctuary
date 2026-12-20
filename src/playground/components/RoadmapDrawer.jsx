import ProgressBar from '../../components/ProgressBar.jsx'
import SideDrawer from '../../components/SideDrawer.jsx'
import { roadmapSections } from '../data/roadmap.js'
import './RoadmapDrawer.scss'

function RoadmapDrawer({ isOpen, onClose }) {
  const allItems = roadmapSections.flatMap((section) => section.items)
  const completedItems = allItems.filter((item) => item.done).length
  const remainingItems = allItems.length - completedItems
  const completion = Math.round((completedItems / allItems.length) * 100)

  return (
    <SideDrawer
      id="playground-roadmap"
      isOpen={isOpen}
      onClose={onClose}
      side="right"
      eyebrow="DEVELOPMENT OVERVIEW"
      title="Project roadmap"
      description="A living checklist of prototype surfaces, connected systems and deferred work for Eternal Sanctuary."
      width="min(480px, 100vw)"
    >
      <div className="roadmap-content">
        <section className="roadmap-progress">
          <div className="roadmap-progress__heading">
            <span>Roadmap items implemented</span>
            <strong>{completedItems} done · {remainingItems} remaining</strong>
          </div>
          <ProgressBar
            value={completedItems}
            max={allItems.length}
            label="Overall component roadmap progress"
          />
          <span className="roadmap-progress__footnote">
            {completion}% of listed tasks completed. A finished prototype screen does not imply its economy, persistence or final gameplay rules are connected.
          </span>
        </section>

        <div className="roadmap-legend">
          <span>
            <i className="roadmap-legend__dot roadmap-legend__dot--done" />
            Done within the listed scope
          </span>
          <span>
            <i className="roadmap-legend__dot roadmap-legend__dot--planned" />
            Planned / not implemented
          </span>
        </div>

        <div className="roadmap-sections">
          {roadmapSections.map((section) => {
            const sectionDone = section.items.filter((item) => item.done).length

            return (
              <section className="roadmap-section" key={section.id}>
                <div className="roadmap-section__heading">
                  <div>
                    <h3>{section.title}</h3>
                    <p>{section.description}</p>
                  </div>
                  <span className="roadmap-section__count">
                    {sectionDone}/{section.items.length}
                  </span>
                </div>

                <ul>
                  {section.items.map((item) => (
                    <li
                      className={
                        item.done
                          ? 'roadmap-item roadmap-item--done'
                          : 'roadmap-item'
                      }
                      key={item.id}
                    >
                      <span className="roadmap-item__marker">
                        {item.done ? '✓' : ''}
                      </span>
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </SideDrawer>
  )
}

export default RoadmapDrawer
