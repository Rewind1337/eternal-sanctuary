import { useMemo, useState } from 'react'
import { Search, Package } from 'lucide-react'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import Modal from '../../components/Modal.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import SegmentedControl from '../../components/SegmentedControl.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import { useToast } from '../../components/ToastProvider.jsx'
import { demoHeroes } from '../data/demoHeroes.js'
import { useGame } from '../../game/state/GameProvider.jsx'
import './InventoryWidget.scss'

const initialItems = [
  { id: 'aether', resourceKey: 'aether', name: 'Aether', amount: 12450, category: 'currency', sprite: 'resources:aether', description: 'The sanctuary’s main general-purpose currency.' },
  { id: 'experience-wisp', resourceKey: 'experienceWisp', name: 'Experience Wisps', amount: 24, category: 'growth', sprite: 'resources:experience-wisp', description: 'Small hero experience items.', xp: 1 },
  { id: 'experience-tome', resourceKey: 'experienceTome', name: 'Experience Tomes', amount: 6, category: 'growth', sprite: 'resources:experience-tome', description: 'Medium hero experience items.', xp: 25 },
  { id: 'experience-codex', resourceKey: 'experienceCodex', name: 'Experience Codices', amount: 2, category: 'growth', sprite: 'resources:experience-codex', description: 'Large hero experience items.', xp: 625 },
  { id: 'tempering-dust', resourceKey: 'temperingDust', name: 'Tempering Dust', amount: 2400, category: 'equipment', sprite: 'resources:tempering-dust', description: 'A material used for equipment improvement.' },
  { id: 'remembrance-sigil', resourceKey: 'remembranceSigil', name: 'Remembrance Sigils', amount: 18, category: 'currency', sprite: 'resources:remembrance-sigil', description: 'Currency obtained by converting Hero Shards at the Shrine.' },
  { id: 'hero-shard', resourceKey: 'heroShard', name: 'Hero Shards', amount: 48, category: 'growth', sprite: 'resources:hero-shard', description: 'Hero-specific fragments used for Rank Promotion and investment.' },
  { id: 'companion-feed', resourceKey: 'companionFeed', name: 'Companion Feed', amount: 340, category: 'growth', sprite: 'resources:companion-feed', description: 'A resource used to develop companions.' },
  { id: 'expedition-energy', resourceKey: 'expeditionEnergy', name: 'Expedition Energy', amount: 8, category: 'activity', sprite: 'resources:expedition-energy', description: 'Energy used to launch expeditions from the Harbour.' },
  { id: 'summon-token', resourceKey: 'summonToken', name: 'Summon Tokens', amount: 3, category: 'summoning', sprite: 'resources:summon-token', description: 'A sample summoning access item; final banner costs are not decided.' },
  { id: 'verdant-essence', resourceKey: 'verdantEssence', name: 'Verdant Essence', amount: 8, category: 'aspects', sprite: 'aspects:Verdant', description: 'A sample material associated with the Verdant Aspect.' },
  { id: 'tidal-essence', resourceKey: 'tidalEssence', name: 'Tidal Essence', amount: 5, category: 'aspects', sprite: 'aspects:Tidal', description: 'A sample material associated with the Tidal Aspect.' },
]

const filters = [
  { value: 'all', label: 'All' },
  { value: 'currency', label: 'Currency' },
  { value: 'growth', label: 'Growth' },
  { value: 'equipment', label: 'Equipment' },
  { value: 'summoning', label: 'Summoning' },
  { value: 'activity', label: 'Activity' },
  { value: 'aspects', label: 'Aspects' },
]

function InventoryWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const { state, dispatch } = useGame()
  const availableHeroes = demoHeroes.filter(hero => state.heroes.ownedHeroIds.includes(hero.id))
  const items = useMemo(() => initialItems.map(item => ({ ...item, amount: state.resources[item.resourceKey] ?? 0 })), [state.resources])
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('Name')
  const [selectedId, setSelectedId] = useState('aether')
  const [targetHeroId, setTargetHeroId] = useState(demoHeroes[0].id)
  const targetHero = availableHeroes.find(hero => hero.id === targetHeroId) ?? availableHeroes[0]
  const [xpUsed, setXpUsed] = useState(0)
  const addToast = useToast()

  const visibleItems = useMemo(() => items
    .filter(item => (activeFilter === 'all' || item.category === activeFilter) && item.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortBy === 'Quantity' ? b.amount - a.amount : a.name.localeCompare(b.name)),
  [items, activeFilter, search, sortBy])
  const selectedItem = items.find(item => item.id === selectedId) ?? visibleItems[0]

  function useExperienceItem() {
    if (!selectedItem?.xp || selectedItem.amount < 1 || !targetHero) return
    dispatch({ type: 'resource/consume', payload: { resource: selectedItem.resourceKey, amount: 1 } })
    setXpUsed(value => value + selectedItem.xp)
    addToast({ title: selectedItem.name + ' used', description: selectedItem.xp.toLocaleString() + ' example XP assigned to ' + targetHero.name + '. Hero progression is not connected to this inventory preview.' })
  }

  return (
    <>
      <Button variant="hud" size="medium" icon={<Sprite name="actions:inventory" size={17} />} onClick={() => setIsOpen(true)} aria-haspopup="dialog">
        Inventory
      </Button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} eyebrow="YOUR BELONGINGS" title="Inventory" description="Browse your resources, inspect stacks and preview usable items." size="large">
        <div className="inventory-modal">
          <div className="inventory-modal__toolbar">
            <label className="building-search"><Search size={16}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search inventory"/></label>
            <label className="building-field">Sort<select value={sortBy} onChange={event => setSortBy(event.target.value)}><option>Name</option><option>Quantity</option></select></label>
          </div>
          <SegmentedControl value={activeFilter} onChange={setActiveFilter} options={filters} size="small" ariaLabel="Inventory categories"/>
          <div className="inventory-layout">
            <div className="inventory-modal__items">
              {visibleItems.length ? visibleItems.map(item => (
                <button type="button" className={selectedItem?.id === item.id ? 'inventory-item is-selected' : 'inventory-item'} key={item.id} onClick={() => setSelectedId(item.id)}>
                  <span className="inventory-item__icon"><Sprite name={item.sprite} size={19}/></span>
                  <span className="inventory-item__name">{item.name}</span>
                  <strong>{item.amount.toLocaleString()}</strong>
                </button>
              )) : <EmptyState icon={<Search size={18}/>} title="No items found" description="Try another search or category." size="compact"/>}
            </div>
            {selectedItem && <Paper tone="soft" className="inventory-detail">
              <span className="building-eyebrow">{selectedItem.category.toUpperCase()}</span>
              <span className="inventory-detail__icon"><Sprite name={selectedItem.sprite} size={26}/></span>
              <h3 className="font-accent">{selectedItem.name}</h3>
              <strong>{selectedItem.amount.toLocaleString()} in inventory</strong>
              <p>{selectedItem.description}</p>
              {selectedItem.xp ? <>
                <label className="building-field">Use on hero<select value={targetHero?.id ?? ''} disabled={!availableHeroes.length} onChange={event => setTargetHeroId(event.target.value)}>{availableHeroes.map(hero => <option key={hero.id} value={hero.id}>{hero.name} — {hero.title}</option>)}</select></label>
                <div className="inventory-detail__effect">Effect preview: +{selectedItem.xp.toLocaleString()} Hero XP</div>
                <Button size="small" disabled={selectedItem.amount < 1 || !targetHero} onClick={useExperienceItem}>Use one item</Button>
              </> : <p className="inventory-modal__note">No direct use action is defined for this item in the current preview.</p>}
            </Paper>}
          </div>
          <p className="inventory-modal__note">All quantities are local example stacks. Using an Experience item records an XP preview only; it does not change a hero’s saved progression.</p>
          <div className="inventory-modal__footer"><span><Package size={14}/> Example XP used this session: {xpUsed.toLocaleString()}</span></div>
        </div>
      </Modal>
    </>
  )
}

export default InventoryWidget
