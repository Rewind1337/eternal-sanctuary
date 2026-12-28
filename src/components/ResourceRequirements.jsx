import { getResource } from '../data/resources.js'
import Tooltip from './Tooltip.jsx'
import { Sprite } from '../data/spriteDatabase.jsx'
import './ResourceRequirements.scss'

// Display-only: transaction eligibility and spending remain in the game rules.
export default function ResourceRequirements({ requirements, balances, className = '' }) {
  if (!requirements?.length) return null
  return <div className={'resource-requirements ' + className}>
    {requirements.map(({ id, amount, name, icon, owned }) => {
      const resource = getResource(id)
      const available = owned ?? (balances ? balances[resource?.resourceKey ?? id] ?? 0 : undefined)
      const ready = available === undefined ? undefined : available >= amount
      return <div key={id} className="resource-requirement" data-ready={ready} title={ready === undefined ? undefined : ready ? 'Requirement met' : 'Insufficient resources'}>
        {icon ?? (resource?.sprite && <Tooltip content={<><strong>{resource.name}</strong><p>{resource.description}</p></>}><Sprite name={resource.sprite} size={28}/></Tooltip>)}
        <div><span className="resource-requirement__name">{name ?? resource?.name ?? id}</span>
          <strong>{available !== undefined && <span className="resource-requirement__owned">{available.toLocaleString()} / </span>}{amount.toLocaleString()}</strong>
          {ready !== undefined && <small>{ready ? 'Ready' : 'Insufficient'}</small>}
        </div>
      </div>
    })}
  </div>
}
