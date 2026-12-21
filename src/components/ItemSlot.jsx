import { Sprite } from '../data/spriteDatabase.jsx'
import { resourceTier } from '../data/resources.js'
import './ItemSlot.scss'

export default function ItemSlot({item,selected=false,onClick,view='grid'}) {
  const tier = resourceTier(item)
  const Element = onClick ? 'button' : 'div'
  return <Element type={onClick ? 'button' : undefined} className={'item-slot item-slot--'+view+' item-slot--tier-'+tier+(selected?' is-selected':'')} aria-pressed={onClick ? selected : undefined} title={item.name+' · '+item.amount.toLocaleString()+' owned\n'+item.description} onClick={onClick}>
    <span className="item-slot__art"><Sprite name={item.sprite} size={56}/></span>
    <span className="item-slot__name">{item.name}</span>
    <strong className="item-slot__quantity">{item.amount.toLocaleString()}</strong>
  </Element>
}
