import { Sprite } from '../../data/spriteDatabase.jsx'
import { buildingResourceBalances } from '../data/buildingResourceBalances.js'
import './BuildingResourceStrip.scss'

export default function BuildingResourceStrip({buildingId,resources,overrides,preview=false}) {
  const balances = buildingResourceBalances(buildingId,resources,overrides)
  if (!balances.length) return null
  return <div className="building-resource-strip" role="group" aria-label="Building resource balances">
    {balances.map(({key,name,sprite,amount})=><span className="building-resource-strip__entry" key={key} title={name} aria-label={name+': '+amount.toLocaleString()}>
      <Sprite name={sprite} size={26}/>{balances.length===1&&<span>{name}</span>}<strong>{amount.toLocaleString()}</strong>
    </span>)}
    {preview&&<small>Preview balance · not saved</small>}
  </div>
}
