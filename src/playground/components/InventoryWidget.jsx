import { equipmentById, equipmentRarityOrder } from '../../game/data/equipmentRoster.js'
import { EquipmentDetail } from './EquipmentPanel.jsx'
import { useMemo, useState } from 'react'
import { Search, Package } from 'lucide-react'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import Modal from '../../components/Modal.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import SegmentedControl from '../../components/SegmentedControl.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import { useToast } from '../../components/ToastContext.js'
import { demoHeroes } from '../data/demoHeroes.js'
import { useGame } from '../../game/state/GameContext.js'
import { resources } from '../../data/resources.js'
import ItemSlot from '../../components/ItemSlot.jsx'
import './InventoryWidget.scss'


const filters = [
  { value: 'all', label: 'All' },
  { value: 'currency', label: 'Currency' },
  { value: 'summoning', label: 'Summoning' },
  { value: 'manuals', label: 'Manuals' },
  { value: 'growth', label: 'Growth' },
  { value: 'equipment', label: 'Equipment' },
  { value: 'activity', label: 'Activity' },
  { value: 'aspects', label: 'Aspects' },
]


function InventoryWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const { state, dispatch } = useGame()
  const availableHeroes = demoHeroes.filter(hero => state.heroes.ownedHeroIds.includes(hero.id))
  const items = useMemo(() => [...resources.map(item => ({ ...item, amount: state.resources[item.resourceKey] ?? 0 })),...(state.equipment?.instances??[]).map(gear=>({id:gear.id,name:equipmentById[gear.definitionId].name,category:'equipment',sprite:equipmentById[gear.definitionId].spriteId,amount:1,gear,rarity:gear.rarity,tier:equipmentRarityOrder.indexOf(gear.rarity)+1,description:equipmentById[gear.definitionId].primary+' · '+equipmentById[gear.definitionId].slot+' · Level '+gear.itemLevel+' · +'+gear.enhancement,sources:'Forge crafting and combat rewards',uses:'Equip on a hero with matching Primary Attribute'}))], [state.resources,state.equipment])
  const [view, setView] = useState('grid')
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('Name')
  const [selectedId, setSelectedId] = useState('aether')
  const [targetHeroId, setTargetHeroId] = useState(demoHeroes[0].id)
  const targetHero = availableHeroes.find(hero => hero.id === targetHeroId) ?? availableHeroes[0]
  const [xpUsed, setXpUsed] = useState(0)
  const addToast = useToast()

  const visibleItems = useMemo(() => items
    .filter(item => (item.amount > 0 || state.acquiredResources?.includes(item.resourceKey)) && (activeFilter === 'all' || item.category === activeFilter) && item.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortBy === 'Quantity' ? b.amount - a.amount : a.name.localeCompare(b.name)),
  [items, activeFilter, search, sortBy, state.acquiredResources])
  const selectedItem = visibleItems.find(item => item.id === selectedId) ?? visibleItems[0]

  function useExperienceItem() {
    if (!selectedItem?.xp || selectedItem.amount < 1 || !targetHero || state.heroes.levels[targetHero.id] >= 100) return
    dispatch({ type: 'hero/use-experience', payload: { heroId: targetHero.id, resource: selectedItem.resourceKey } })
    setXpUsed(value => value + selectedItem.xp)
    addToast({ title: selectedItem.name + ' used', description: selectedItem.xp.toLocaleString() + ' stored XP assigned to ' + targetHero.name + '. Automatic level conversion awaits the XP curve.' })
  }

  return (
    <>
      <Button variant="hud" size="medium" icon={<Sprite name="actions:inventory" size={17} />} onClick={() => setIsOpen(true)} aria-haspopup="dialog">
        Inventory
      </Button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} eyebrow="YOUR BELONGINGS" title="Inventory" description="Browse your resources and equipment." size="wide">
        <div className="inventory-modal">
          <div className="inventory-modal__toolbar">
            <label className="building-search"><Search size={16}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search inventory"/></label>
            <label className="building-field">Sort<select value={sortBy} onChange={event => setSortBy(event.target.value)}><option>Name</option><option>Quantity</option></select></label>
          </div>
          <SegmentedControl value={activeFilter} onChange={setActiveFilter} options={filters} size="small" ariaLabel="Inventory categories"/>
          <SegmentedControl value={view} onChange={setView} options={[{value:"grid",label:"Grid"},{value:"list",label:"List"}]} size="small" ariaLabel="Inventory layout"/>
          <div className="inventory-layout">
            <div className={"inventory-modal__items inventory-modal__items--"+view}>
              {visibleItems.length ? visibleItems.map(item => (
                <ItemSlot key={item.id} item={item} selected={selectedItem?.id === item.id} onClick={()=>setSelectedId(item.id)} view={view}/>
              )) : <EmptyState icon={<Search size={18}/>} title="No items found" description="Try another search or category." size="compact"/>}
            </div>
            {selectedItem && <Paper tone="ornate" className="inventory-detail">{selectedItem.gear?<EquipmentDetail item={selectedItem.gear}/>:<>
              <span className="building-eyebrow">{selectedItem.category.toUpperCase()}</span>
              <span className="inventory-detail__icon"><Sprite name={selectedItem.sprite} size={76}/></span>
              <h3 className="font-accent">{selectedItem.name}</h3>
              <strong>{selectedItem.amount.toLocaleString()} in inventory</strong>
              <p>{selectedItem.description}</p>
              {selectedItem.xp ? <>
                <label className="building-field">Use on hero<select value={targetHero?.id ?? ''} disabled={!availableHeroes.length} onChange={event => setTargetHeroId(event.target.value)}>{availableHeroes.map(hero => <option key={hero.id} value={hero.id}>{hero.name} — {hero.title}</option>)}</select></label>
                <div className="inventory-detail__effect">Effect preview: +{selectedItem.xp.toLocaleString()} Hero XP</div>
                <Button size="small" disabled={selectedItem.amount < 1 || !targetHero || state.heroes.levels[targetHero.id] >= 100} onClick={useExperienceItem}>Use one item</Button>
              </> : <p className="inventory-modal__note">No direct use action is defined for this item in the current preview.</p>}
            </>}</Paper>}
          </div>
          
          <div className="inventory-modal__footer"><span><Package size={14}/> Example XP used this session: {xpUsed.toLocaleString()}</span></div>
        </div>
      </Modal>
    </>
  )
}

export default InventoryWidget

