import Button from '../../components/Button.jsx'
import CurrencyWidget from './CurrencyWidget.jsx'
import InventoryWidget from './InventoryWidget.jsx'
import MailboxWidget from './MailboxWidget.jsx'
import ProfileWidget from './ProfileWidget.jsx'
import QuestsWidget from './QuestsWidget.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import './TownHud.scss'

const currencies = [
  { id: 'aether', label: 'Aether', value: '12,450', icon: 'aether' },
  { id: 'wisps', label: 'Experience Wisps', value: '24', icon: 'experience-wisp' },
  { id: 'energy', label: 'Expedition Energy', value: '8 / 10', icon: 'expedition-energy' },
]

function TownHud({ isQuestsOpen, onOpenQuests, onCloseQuests }) {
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
          icon={<Sprite name="actions:events" size={17} />}
          disabled
          title="Events are not implemented yet"
        >
          Events
        </Button>
      </nav>

      <QuestsWidget
        isOpen={isQuestsOpen}
        onOpen={onOpenQuests}
        onClose={onCloseQuests}
      />

      <Button
        className="town-hud__settings"
        variant="hud"
        icon={<Sprite name="actions:settings" size={17} />}
        disabled
        title="Settings are not implemented yet"
      >
        Settings
      </Button>
    </div>
  )
}

export default TownHud
