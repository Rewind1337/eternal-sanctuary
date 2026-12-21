import ItemSlot from './ItemSlot.jsx'
import { getResource } from '../data/resources.js'
import './RewardItems.scss'

export default function RewardItems({ rewards = [], note }) {
  return <div className="reward-items">{rewards.map(({id,amount}) => {
    const resource = getResource(id)
    return resource ? <ItemSlot key={id} item={{...resource,amount}}/> : <span key={id}>{id}</span>
  })}{note && <small className="reward-items__note">{note}</small>}</div>
}
