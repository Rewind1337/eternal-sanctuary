import { useState } from 'react'
import Button from '../../components/Button.jsx'
import Modal from '../../components/Modal.jsx'
import Paper from '../../components/Paper.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { demoHarbourActivities } from '../data/demoHarbourActivities.js'
import './EventsWidget.scss'

export default function EventsWidget({initiallyOpen=false}={}) {
  const [open,setOpen] = useState(initiallyOpen)
  const events = [{id:'wisdom-week',name:'Wisdom Week',description:'A proposed experience bonus for hero training and campaign battles.',rewardPreview:'Increased Hero XP',sprite:'resources:experience-tome'},...demoHarbourActivities.events.map(event=>({...event,sprite:'interface_rewards:calendar'}))]
  return <>
    <Button className="town-hud__shortcut" variant="hud" icon={<Sprite name="interface_rewards:calendar" size={25}/>} aria-haspopup="dialog" aria-expanded={open} onClick={()=>setOpen(true)}>Events</Button>
    <Modal isOpen={open} onClose={()=>setOpen(false)} title="Sanctuary events" size="large" icon="interface_rewards:calendar" description="Example event overview · effects and schedules are not live yet.">
      <div className="events-overview">{events.map(event=><Paper tone="soft" key={event.id} className="events-overview__entry"><Sprite name={event.sprite} size={66}/><div><h3>{event.name}</h3><p>{event.description}</p><small>{event.rewardPreview}</small></div></Paper>)}</div>
    </Modal>
  </>
}
