import { useState } from 'react'
import EventsWidget from './EventsWidget.jsx'
import CurrencyWidget from './CurrencyWidget.jsx'
import InventoryWidget from './InventoryWidget.jsx'
import MailboxWidget from './MailboxWidget.jsx'
import ProfileWidget from './ProfileWidget.jsx'
import QuestsWidget from './QuestsWidget.jsx'
import SanctuaryWidget from './SanctuaryWidget.jsx'
import SettingsWidget from './SettingsWidget.jsx'
import { useGame } from '../../game/state/GameContext.js'
import { visualInventoryItemId } from '../data/visualTesting.js'
import './TownHud.scss'

function TownHud({ isQuestsOpen, onOpenQuests, onCloseQuests, tutorialActive=false, tutorialMailbox=false, visualMailbox=false, visualStep }) {
  const { state } = useGame()
  const [visualQuestsOpen,setVisualQuestsOpen]=useState(visualStep?.globalPanel==='quests')
  const panel=visualStep?.globalPanel
  const currencies = [
    { id: 'aether', label: 'Aether', value: state.resources.aether.toLocaleString(), icon: 'aether' },
    { id: 'starseals', label: 'Starseals', value: (state.resources.starseal??0).toLocaleString(), icon: 'starseal' },
    { id: 'scrolls', label: 'Summoning Scrolls', value: state.resources.summonToken.toLocaleString(), icon: 'summoning-scroll' },
    { id: 'energy', label: 'Expedition Energy', value: state.resources.expeditionEnergy + ' / ' + state.resources.expeditionEnergyCap, icon: 'expedition-energy' },
  ]
  return (
    <div className={"town-hud"+(tutorialActive?" tutorial-hud":"")+(tutorialMailbox?" tutorial-hud--mailbox":"")} data-town-ui aria-label="Town interface preview">
      <div inert={tutorialActive?true:undefined}><ProfileWidget initiallyOpen={panel==='profile'}/></div>

      <section className="town-hud__currencies" aria-label="Currencies and resources">
        {currencies.map((currency) => (
          <CurrencyWidget
            key={currency.id}
            icon={currency.icon}
            label={currency.label}
            value={currency.value}
          />
        ))}
      </section>

      <nav className="town-hud__actions" aria-label="Town shortcuts">
        <div inert={tutorialActive?true:undefined}><InventoryWidget initiallyOpen={panel==='inventory'} initialFilter={panel==='inventory'?visualStep.globalTab:undefined} initialView={visualStep?.inventoryView} initialItemId={panel==='inventory'?visualInventoryItemId(visualStep,state):undefined}/></div>
        <div inert={tutorialActive&&!tutorialMailbox?true:undefined}><MailboxWidget tutorialTarget={tutorialMailbox} initiallyOpen={visualMailbox||panel==='mailbox'}/></div>
        <div inert={tutorialActive?true:undefined}><EventsWidget initiallyOpen={panel==='events'}/></div>
      </nav>

      <div className="town-hud__bottom-widgets" inert={tutorialActive?true:undefined}>
        <SanctuaryWidget initiallyOpen={panel==='sanctuary'} initialTab={panel==='sanctuary'?visualStep.globalTab:undefined}/>
        <QuestsWidget
          isOpen={visualStep?visualQuestsOpen:isQuestsOpen}
          onOpen={visualStep?()=>setVisualQuestsOpen(true):onOpenQuests}
          onClose={visualStep?()=>setVisualQuestsOpen(false):onCloseQuests}
          initialTab={panel==='quests'?visualStep.globalTab:undefined}
        />
      </div>

      <div inert={tutorialActive?true:undefined}><SettingsWidget initiallyOpen={panel==='settings'} initialTab={panel==='settings'?visualStep.globalTab:undefined} preview={Boolean(visualStep)}/></div>
    </div>
  )
}

export default TownHud
