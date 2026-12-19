import { useState } from 'react'
import MissionsWidget from './MissionsWidget.jsx'

const resources = [
  { id: 'aethermarks', label: 'Aethermarks', value: '12,450', icon: '✧' },
  { id: 'wisps', label: 'Experience Wisps', value: '24', icon: '✦' },
  { id: 'energy', label: 'Expedition Energy', value: '8 / 10', icon: '◉' },
]

function ResourceChip({ resource }) {
  return (
    <div className="resource-chip" title={resource.label}>
      <span className="resource-chip__icon" aria-hidden="true">
        {resource.icon}
      </span>
      <span className="resource-chip__value">{resource.value}</span>
      <span className="resource-chip__label">{resource.label}</span>
    </div>
  )
}

function TownHud() {
  return (
    <div className="town-hud" aria-label="Town interface preview">
      <div className="town-hud__left-stack">
        <section className="profile-widget" aria-label="Player profile">
          <div className="profile-widget__avatar">ES</div>
          <div className="profile-widget__copy">
            <span className="profile-widget__name">Sanctuary Keeper</span>
            <span className="profile-widget__level">Account Level 1</span>
          </div>
          <div className="profile-widget__progress">
            <span />
          </div>
        </section>

        <MissionsWidget />
      </div>

      <section className="resource-widget" aria-label="Resources">
        {resources.map((resource) => (
          <ResourceChip key={resource.id} resource={resource} />
        ))}
      </section>

      <section className="town-shortcuts" aria-label="Town shortcuts">
        <button className="shortcut-button" type="button" disabled>
          <span aria-hidden="true">✉</span>
          <span>Mailbox</span>
        </button>
        <button className="shortcut-button" type="button" disabled>
          <span aria-hidden="true">✧</span>
          <span>Events</span>
        </button>
      </section>

      <button
        className="settings-shortcut"
        type="button"
        aria-label="Settings placeholder"
        disabled
      >
        <span aria-hidden="true">⚙</span>
        <span>Settings</span>
      </button>
    </div>
  )
}

export default TownHud
