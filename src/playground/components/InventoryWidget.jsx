import { useState } from 'react'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import SideDrawer from '../../components/SideDrawer.jsx'
import './InventoryWidget.scss'

const inventoryItems = [
  { id: 'aether', name: 'Aether', amount: '12,450', category: 'currency', icon: '✧' },
  { id: 'wisps', name: 'Experience Wisps', amount: '24', category: 'growth', icon: '✦' },
  { id: 'tomes', name: 'Experience Tomes', amount: '6', category: 'growth', icon: '▤' },
  { id: 'dust', name: 'Tempering Dust', amount: '2,400', category: 'equipment', icon: '◆' },
  { id: 'sigils', name: 'Remembrance Sigils', amount: '18', category: 'summoning', icon: '◈' },
  { id: 'verdant', name: 'Verdant Essence', amount: '8', category: 'growth', icon: '❋' },
  { id: 'tidal', name: 'Tidal Essence', amount: '5', category: 'growth', icon: '≈' },
  { id: 'tokens', name: 'Summon Tokens', amount: '3', category: 'summoning', icon: '✧' },
]

const filters = [
  { id: 'all', label: 'All' },
  { id: 'currency', label: 'Currency' },
  { id: 'growth', label: 'Growth' },
  { id: 'equipment', label: 'Equipment' },
  { id: 'summoning', label: 'Summoning' },
]

function InventoryWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState('all')

  const visibleItems = inventoryItems.filter(
    (item) => activeFilter === 'all' || item.category === activeFilter,
  )

  return (
    <>
      <Button
        variant="hud"
        size="medium"
        icon="▦"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
      >
        Inventory
      </Button>

      <SideDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        side="left"
        eyebrow="YOUR BELONGINGS"
        title="Inventory"
        description="A quick overview of the resources gathered on your journey."
      >
        <div className="inventory-drawer">
          <div className="inventory-drawer__filters">
            {filters.map((filter) => (
              <Button
                key={filter.id}
                size="small"
                variant={activeFilter === filter.id ? 'primary' : 'quiet'}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
              </Button>
            ))}
          </div>

          <div className="inventory-drawer__items">
            {visibleItems.map((item) => (
              <Paper className="inventory-item" tone="soft" key={item.id}>
                <span className="inventory-item__icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="inventory-item__name">{item.name}</span>
                <strong>{item.amount}</strong>
              </Paper>
            ))}
          </div>

          <p className="inventory-drawer__note">
            Placeholder quantities for layout and interaction testing only.
          </p>
        </div>
      </SideDrawer>
    </>
  )
}

export default InventoryWidget
