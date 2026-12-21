import { Sprite } from '../data/spriteDatabase.jsx'
import './IconOrb.scss'
export default function IconOrb({name,label, size=36, iconSize=26, tone='neutral', className=''}) {
  return <span className={'icon-orb icon-orb--'+tone.toLowerCase()+' '+className} style={{'--orb-size':size+'px'}} title={label}><Sprite name={name} size={iconSize}/></span>
}
