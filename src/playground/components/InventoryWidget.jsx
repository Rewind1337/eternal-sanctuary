import { equipmentById, equipmentRarityOrder } from '../../game/data/equipmentRoster.js'
import { EquipmentDetail } from './EquipmentPanel.jsx'
import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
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
import { HeroFragment } from './HeroPresentation.jsx'
import { heroShardItems } from '../../game/data/heroShardInventory.js'
import ItemSlot from '../../components/ItemSlot.jsx'
import './InventoryWidget.scss'


const filters = [
  { value: 'all', label: 'All' },
  { value: 'currency', label: 'Currency' },
  { value: 'summoning', label: 'Summoning' },
  { value: 'manuals', label: 'Manuals' },
  { value: 'growth', label: 'Growth' },
  { value: 'hero-shards', label: 'Hero Shards' },
  { value: 'equipment', label: 'Equipment' },
  { value: 'activity', label: 'Activity' },
  { value: 'aspects', label: 'Aspects' },
]


function InventoryWidget({initiallyOpen=false,initialFilter='all',initialView='grid',initialItemId='aether'}={}) {
  const [isOpen, setIsOpen] = useState(initiallyOpen)
  const { state, dispatch } = useGame()
  const availableHeroes = demoHeroes.filter(hero => state.heroes.ownedHeroIds.includes(hero.id))
  const items = useMemo(() => [...heroShardItems(state.heroes.fragments),...resources.filter(item=>item.id!=='hero-shard').map(item => ({ ...item, amount: state.resources[item.resourceKey] ?? 0 })),...(state.equipment?.instances??[]).map(gear=>({id:gear.id,name:equipmentById[gear.definitionId].name,category:'equipment',sprite:equipmentById[gear.definitionId].spriteId,amount:1,gear,rarity:gear.rarity,tier:equipmentRarityOrder.indexOf(gear.rarity)+1,description:equipmentById[gear.definitionId].primary+' · '+equipmentById[gear.definitionId].slot+' · Level '+gear.itemLevel+' · +'+gear.enhancement,sources:'Forge crafting and combat rewards',uses:'Equip on a hero with matching Primary Attribute'}))], [state.resources,state.equipment,state.heroes.fragments])
  const [view, setView] = useState(initialView)
  const [activeFilter, setActiveFilter] = useState(initialFilter)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('Name')
  const [selectedId, setSelectedId] = useState(initialItemId)
  const [targetHeroId, setTargetHeroId] = useState(demoHeroes[0].id)
  const targetHero = availableHeroes.find(hero => hero.id === targetHeroId) ?? availableHeroes[0]
  const addToast = useToast()

  const visibleItems = useMemo(() => items
    .filter(item => (item.amount > 0 || state.acquiredResources?.includes(item.resourceKey)) && (activeFilter === 'all' || item.category === activeFilter) && item.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortBy === 'Quantity' ? b.amount - a.amount : a.name.localeCompare(b.name)),
  [items, activeFilter, search, sortBy, state.acquiredResources])
  const selectedItem = visibleItems.find(item => item.id === selectedId) ?? visibleItems[0]

  function useExperienceItem() {
    if (!selectedItem?.xp || selectedItem.amount < 1 || !targetHero || state.heroes.levels[targetHero.id] >= 100) return
    dispatch({ type: 'hero/use-experience', payload: { heroId: targetHero.id, resource: selectedItem.resourceKey } })
    addToast({ title: selectedItem.name + ' used', description: selectedItem.xp.toLocaleString() + ' Hero XP assigned to ' + targetHero.name + '.' })
  }

  return (
    <>
      <Button variant="hud" size="medium" icon={<Sprite name="actions:inventory" size={17} />} onClick={() => setIsOpen(true)} aria-haspopup="dialog">
        Inventory
      </Button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} eyebrow="YOUR BELONGINGS" title="Inventory" description="Browse your resources and equipment." size="wide">
        <div className="inventory-modal">
          <div className="inventory-modal__toolbar">
            <label className="building-search"><Search size={16}/><input aria-label="Search inventory" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search inventory"/></label>
            <label className="building-field">Sort<select value={sortBy} onChange={event => setSortBy(event.target.value)}><option>Name</option><option>Quantity</option></select></label>
          </div>
          <SegmentedControl value={activeFilter} onChange={setActiveFilter} options={filters} size="small" ariaLabel="Inventory categories"/>
          <SegmentedControl value={view} onChange={setView} options={[{value:"grid",label:"Grid"},{value:"list",label:"List"}]} size="small" ariaLabel="Inventory layout"/>
          <div className="inventory-layout">
            <div className={"inventory-modal__items inventory-modal__items--"+view}>
              {visibleItems.length ? visibleItems.map(item => (
                <ItemSlot key={item.id} item={item} selected={selectedItem?.id === item.id} onClick={()=>setSelectedId(item.id)} view={view} art={item.heroId?<HeroFragment hero={demoHeroes.find(h=>h.id===item.heroId)} size={view==="list"?42:48}/>:undefined}/>
              )) : <EmptyState icon={<Search size={18}/>} title="No items found" description="Try another search or category." size="compact"/>}
            </div>
            {selectedItem && <Paper tone="ornate" className="inventory-detail">{selectedItem.gear?<EquipmentDetail item={selectedItem.gear}/>:<>
              <span className="building-eyebrow">{(filters.find(filter=>filter.value===selectedItem.category)?.label??selectedItem.category).toUpperCase()}</span>
              <span className="inventory-detail__icon">{selectedItem.heroId?<HeroFragment hero={demoHeroes.find(h=>h.id===selectedItem.heroId)} size={76}/>:<Sprite name={selectedItem.sprite} size={76}/>}</span>
              <h3 className="font-accent">{selectedItem.name}</h3>
              <strong>{selectedItem.amount.toLocaleString()} in inventory</strong>
              <p>{selectedItem.description}</p>
              {selectedItem.xp ? <>
                <label className="building-field">Use on hero<select value={targetHero?.id ?? ''} disabled={!availableHeroes.length} onChange={event => setTargetHeroId(event.target.value)}>{availableHeroes.map(hero => <option key={hero.id} value={hero.id}>{hero.name} — {hero.title}</option>)}</select></label>
                <div className="inventory-detail__effect">Effect preview: +{selectedItem.xp.toLocaleString()} Hero XP</div>
                <Button size="small" disabled={selectedItem.amount < 1 || !targetHero || state.heroes.levels[targetHero.id] >= 100} onClick={useExperienceItem}>Use one item</Button>
              </> : <p className="inventory-modal__note">{selectedItem.uses}</p>}
            </>}</Paper>}
          </div>
          
          
        </div>
      </Modal>
    </>
  )
}

export default InventoryWidget

