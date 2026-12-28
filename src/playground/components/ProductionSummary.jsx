import { getResource } from '../../data/resources.js'
import { Sprite } from '../../data/spriteDatabase.jsx'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import { useGame } from '../../game/state/GameContext.js'
import { usePlaygroundClock } from '../../game/state/usePlaygroundClock.js'
import { buildingProductionGroups, formatProductionAmount } from '../data/productionPresentation.js'
import './ProductionSummary.scss'

// Shared compact resource display with independent collection groups. Display only;
// the caller supplies the existing collection action(s) and availability.
export function ProductionSummary({ groups, onCollect, controls, note, title }) {
  return <Paper tone="soft" padding={10} className="production-summary" aria-label="Production summary">
    {title && <h4 className="production-summary__title">{title}</h4>}
    {controls && <div className="production-summary__controls">{controls}</div>}
    {groups.map(group => <div key={group.id} className="production-summary__group">
      <div className="production-summary__outputs">
        {group.entries.map(entry => {
          const resource = getResource(entry.resourceId)
          const name = entry.name ?? resource?.name ?? entry.resourceId
          return <div key={entry.id} className="production-summary__output">
            {entry.art??<Sprite name={entry.sprite ?? resource?.sprite} size={34}/>}
            <div className="production-summary__values">
              <strong>{name}</strong>
              <div><span><b>{formatProductionAmount(entry.stored)}</b> stored</span><span>{formatProductionAmount(entry.rate)}/h</span><span title={entry.outputLabel?undefined:"Production over 12 hours at the current rate"}>{entry.outputLabel??(formatProductionAmount(entry.output)+" / 12h")}</span></div>
            </div>
          </div>
        })}
      </div>
      <Button size="small" disabled={!group.canCollect} onClick={() => onCollect(group)}>{group.label}</Button>
    </div>)}
    {note && <p className="production-summary__note">{note}</p>}
  </Paper>
}

export default function BuildingProductionSummary({ buildingId, title }) {
  const { state, dispatch } = useGame()
  const { now } = usePlaygroundClock()
  const groups = buildingProductionGroups(state, buildingId, now)
  if (!groups.length) return null
  const fractional = groups.some(group => group.entries.some(entry => entry.fractional))
  return <ProductionSummary title={title} groups={groups} onCollect={group => group.actions.forEach(action => dispatch(action))} note={fractional ? 'Bank fractional progress before storage fills. Collect whole units when ready; the remainder is retained.' : undefined}/>
}
