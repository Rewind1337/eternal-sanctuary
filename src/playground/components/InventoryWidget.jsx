import { useState } from 'react'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import Modal from '../../components/Modal.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import SegmentedControl from '../../components/SegmentedControl.jsx'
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
        icon={<Sprite name="actions:inventory" size={17} />}
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
      >
        Inventory
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        eyebrow="YOUR BELONGINGS"
        title="Inventory"
        description="A quick overview of the resources gathered on your journey."
        size="large"
      >
        <div className="inventory-modal">
          <SegmentedControl
            value={activeFilter}
            onChange={setActiveFilter}
            options={filters.map((filter) => ({
              value: filter.id,
              label: filter.label,
            }))}
            size="small"
            ariaLabel="Inventory categories"
          />

          <div className="inventory-modal__items">
            {visibleItems.map((item) => (
              <Paper className="inventory-item" tone="soft" key={item.id}>
                <span className="inventory-item__icon" aria-hidden="true">
                  <Sprite name={'resources:' + item.id} size={19} />
                </span>
                <span className="inventory-item__name">{item.name}</span>
                <strong>{item.amount}</strong>
              </Paper>
            ))}
          </div>

          <p className="inventory-modal__note">
            Placeholder quantities for layout and interaction testing only.
          </p>
        </div>
      </Modal>
    </>
  )
}

export default InventoryWidget
