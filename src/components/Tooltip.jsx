import { cloneElement, isValidElement, useId, useRef, useState, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../utility/cx.js'
import { tooltipPosition } from './tooltipPosition.js'
import './Tooltip.scss'
export default function Tooltip({children,content,placement='top',className}){
 const id=useId(), anchor=useRef(null), bubble=useRef(null)
 const [hover,setHover]=useState(false),[focus,setFocus]=useState(false)
 const open=hover||focus
 useLayoutEffect(()=>{
  if(!open)return
  const update=()=>{
   if(!anchor.current||!bubble.current)return
   const a=anchor.current.getBoundingClientRect(), b=bubble.current.getBoundingClientRect()
   const p=tooltipPosition(a,b,window.innerWidth,window.innerHeight,placement)
   Object.assign(bubble.current.style,{left:p.x+'px',top:p.y+'px',visibility:a.bottom<=0||a.top>=window.innerHeight?'hidden':'visible'})
  }
  update()
  window.addEventListener('resize',update)
  window.addEventListener('scroll',update,true)
  const observer=new ResizeObserver(update)
  observer.observe(anchor.current);observer.observe(bubble.current)
  return ()=>{window.removeEventListener('resize',update);window.removeEventListener('scroll',update,true);observer.disconnect()}
 },[open,placement,content])
 const trigger=isValidElement(children)?cloneElement(children,{'aria-describedby':[children.props['aria-describedby'],open?id:null].filter(Boolean).join(' ')}):children
 return <span ref={anchor} className={cx('ui-tooltip','ui-tooltip--'+placement,className)} onPointerEnter={()=>setHover(true)} onPointerLeave={()=>setHover(false)} onFocus={()=>setFocus(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(false)}} onKeyDown={e=>{if(e.key==='Escape'){setHover(false);setFocus(false)}}}>{trigger}{open&&createPortal(<span ref={bubble} className="ui-tooltip__content ui-tooltip__floating" id={id} role="tooltip">{content}</span>,document.body)}</span>
}
