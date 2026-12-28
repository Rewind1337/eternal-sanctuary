import { Sprite } from '../data/spriteDatabase.jsx'
import { resourceTier } from '../data/resources.js'
import Tooltip from './Tooltip.jsx'
import './ItemSlot.scss'

const compact = new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:2})

export default function ItemSlot({item,selected=false,onClick,view='grid',art}) {
  const tier = resourceTier(item)
  const Element = onClick ? 'button' : 'div'
  return <Tooltip className="item-slot-tooltip" content={<span className="item-tooltip-detail">{art??<Sprite name={item.sprite} size={48}/>}<strong>{item.name}</strong><small>{item.rarity ?? 'Tier '+tier} · {item.category ?? 'Resource'}</small><span>{item.description}</span><span>Quantity: {item.amount == null ? 'TBD' : item.amount.toLocaleString()}</span>{item.ownedAmount!=null&&item.ownedAmount!==item.amount&&<span>Owned: {item.ownedAmount.toLocaleString()}</span>}{item.sources&&<span>Sources: {item.sources}</span>}{item.uses&&item.uses!==item.description&&<span>Uses: {item.uses}</span>}{item.xp && <span>Grants {item.xp} Hero XP</span>}</span>}><Element type={onClick ? 'button' : undefined} className={'item-slot item-slot--'+view+' item-slot--tier-'+tier+(selected?' is-selected':'')} tabIndex={onClick ? undefined : 0} aria-pressed={onClick ? selected : undefined} onClick={onClick}>
    <span className="item-slot__art">{art??<Sprite name={item.sprite} size={view === "compact" ? 30 : view === "list" ? 42 : 56}/>}</span>
    <span className="item-slot__name">{item.name}</span>
    <strong className="item-slot__quantity">{item.amount == null ? 'TBD' : compact.format(item.amount)}</strong>
  </Element></Tooltip>
}
