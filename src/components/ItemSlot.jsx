import { Sprite } from '../data/spriteDatabase.jsx'
import './ItemSlot.scss'

export default function ItemSlot({item,selected=false,onClick,view='grid'}) {
  const tier = item.tier ?? ({'experience-tome':2,'experience-codex':3,'summon-token':3,'remembrance-sigil':3}[item.id] ?? 1)
  const Element = onClick ? 'button' : 'div'
  return <Element type={onClick ? 'button' : undefined} className={'item-slot item-slot--'+view+' item-slot--tier-'+tier+(selected?' is-selected':'')} aria-pressed={onClick ? selected : undefined} title={item.name+' · '+item.amount.toLocaleString()+' owned\n'+item.description} onClick={onClick}>
    <span className="item-slot__art"><Sprite name={item.sprite} size={56}/></span>
    <span className="item-slot__name">{item.name}</span>
    <strong className="item-slot__quantity">{item.amount.toLocaleString()}</strong>
  </Element>
}
