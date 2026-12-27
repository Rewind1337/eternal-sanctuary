import EventsWidget from './EventsWidget.jsx'
import CurrencyWidget from './CurrencyWidget.jsx'
import InventoryWidget from './InventoryWidget.jsx'
import MailboxWidget from './MailboxWidget.jsx'
import ProfileWidget from './ProfileWidget.jsx'
import QuestsWidget from './QuestsWidget.jsx'
import SanctuaryWidget from './SanctuaryWidget.jsx'
import SettingsWidget from './SettingsWidget.jsx'
import { useGame } from '../../game/state/GameContext.js'
import './TownHud.scss'

function TownHud({ isQuestsOpen, onOpenQuests, onCloseQuests, tutorialActive=false, tutorialMailbox=false, visualMailbox=false }) {
  const { state } = useGame()
  const currencies = [
    { id: 'aether', label: 'Aether', value: state.resources.aether.toLocaleString(), icon: 'aether' },
    { id: 'starseals', label: 'Starseals', value: (state.resources.starseal??0).toLocaleString(), icon: 'starseal' },
    { id: 'scrolls', label: 'Summoning Scrolls', value: state.resources.summonToken.toLocaleString(), icon: 'summoning-scroll' },
    { id: 'energy', label: 'Expedition Energy', value: state.resources.expeditionEnergy + ' / ' + state.resources.expeditionEnergyCap, icon: 'expedition-energy' },
  ]
  return (
    <div className={"town-hud"+(tutorialActive?" tutorial-hud":"")+(tutorialMailbox?" tutorial-hud--mailbox":"")} data-town-ui aria-label="Town interface preview">
      <div inert={tutorialActive?true:undefined}><ProfileWidget /></div>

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
        <div inert={tutorialActive?true:undefined}><InventoryWidget /></div>
        <div inert={tutorialActive&&!tutorialMailbox?true:undefined}><MailboxWidget tutorialTarget={tutorialMailbox} initiallyOpen={visualMailbox}/></div>
        <div inert={tutorialActive?true:undefined}><EventsWidget/></div>
      </nav>

      <div className="town-hud__bottom-widgets" inert={tutorialActive?true:undefined}>
        <SanctuaryWidget />
        <QuestsWidget
          isOpen={isQuestsOpen}
          onOpen={onOpenQuests}
          onClose={onCloseQuests}
        />
      </div>

      <div inert={tutorialActive?true:undefined}><SettingsWidget /></div>
    </div>
  )
}

export default TownHud
