import Button from '../../components/Button.jsx'
import CurrencyWidget from './CurrencyWidget.jsx'
import InventoryWidget from './InventoryWidget.jsx'
import MailboxWidget from './MailboxWidget.jsx'
import ProfileWidget from './ProfileWidget.jsx'
import QuestsWidget from './QuestsWidget.jsx'
import SanctuaryWidget from './SanctuaryWidget.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import SettingsWidget from './SettingsWidget.jsx'
import { useGame } from '../../game/state/GameContext.js'
import './TownHud.scss'

function TownHud({ isQuestsOpen, onOpenQuests, onCloseQuests, onOpenEvents }) {
  const { state } = useGame()
  const currencies = [
    { id: 'aether', label: 'Aether', value: state.resources.aether.toLocaleString(), icon: 'aether' },
    { id: 'wisps', label: 'Experience Wisps', value: state.resources.experienceWisp.toLocaleString(), icon: 'experience-wisp' },
    { id: 'energy', label: 'Expedition Energy', value: state.resources.expeditionEnergy + ' / ' + state.resources.expeditionEnergyCap, icon: 'expedition-energy' },
  ]
  return (
    <div className="town-hud" data-town-ui aria-label="Town interface preview">
      <ProfileWidget />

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
        <InventoryWidget />
        <MailboxWidget />
        <Button
          className="town-hud__shortcut"
          variant="hud"
          icon={<Sprite name="interface_rewards:calendar" size={25} />}
          onClick={onOpenEvents}
        >
          Events
        </Button>
      </nav>

      <div className="town-hud__bottom-widgets">
        <SanctuaryWidget />
        <QuestsWidget
          isOpen={isQuestsOpen}
          onOpen={onOpenQuests}
          onClose={onCloseQuests}
        />
      </div>

      <SettingsWidget />
    </div>
  )
}

export default TownHud
