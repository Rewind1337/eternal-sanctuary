import Modal from '../../components/Modal.jsx'
import { resources } from '../../data/resources.js'
import RewardItems from '../../components/RewardItems.jsx'
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  ArrowUpRight,
  Sparkles,
  Shield,
  Leaf,
  Gem,
  Hammer,
  PawPrint,
  BookOpen,
  CircleHelp,
  Lightbulb,
  Heart,
  Sprout,
  ShoppingBag,
  ScrollText,
  Compass,
  Crown,
  Target,
} from 'lucide-react'
import Paper from '../../components/Paper.jsx'
import Button from '../../components/Button.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import Tabs from '../../components/Tabs.jsx'
import SegmentedControl from '../../components/SegmentedControl.jsx'
import Badge from '../../components/Badge.jsx'
import { Sprite, getSpriteUrl, enemySpriteKey } from '../../data/spriteDatabase.jsx'
import { enemyRoster } from '../../game/data/enemyRoster.js'
import { demoHeroes } from '../data/demoHeroes.js'
import { demoEquipment } from '../data/demoEquipment.js'
import { demoPlants } from '../data/demoPlants.js'
import { demoHarbourActivities } from '../data/demoHarbourActivities.js'
import { demoArchiveEntries } from '../data/demoArchiveEntries.js'
import { demoAlchemyData } from '../data/demoAlchemyData.js'
import { demoCompanions } from '../data/demoCompanions.js'
import { useGame } from '../../game/state/GameContext.js'
import BattlePreview from './BattlePreview.jsx'
import { buildings } from '../data/buildings.js'
import EmptyState from '../../components/EmptyState.jsx'
import { useToast } from '../../components/ToastContext.js'
import { duplicateShardAmount, resolveExpeditionRewardPreview } from '../../game/data/rewardPolicies.js'
import { usePlaygroundClock } from '../../game/state/usePlaygroundClock.js'
import WorkspaceAssignmentPanel from './WorkspaceAssignmentPanel.jsx'
import HeroOverviewPanel from './HeroOverviewPanel.jsx'
import SkillUpgradeTrack from './SkillUpgradeTrack.jsx'
import { CompactHero, BreakthroughStars, SkillDescription, SkillArtwork, HeroOrb, HeroFragment } from './HeroPresentation.jsx'
import './BuildingWorkspace.scss'

const tabDefinitions = {
  'hero-hall': ['Roster', 'Overview', 'Skills', 'Training', 'Equipment', 'Teams', 'Showcase'],
  'summoning-hall': ['Banners', 'History', 'Rates'],
  forge: ['Inventory', 'Crafting', 'Enhancement', 'Refinement', 'Salvage'],
  conservatory: ['Garden', 'Market', 'Stock'],
  harbour: ['Campaign', 'Expeditions', 'Missions', 'Endless Descent', 'Aspect Towers', 'Events'],
  lighthouse: ['Beacon', 'Records'],
  'grand-archive': ['Catalogue', 'Discoveries', 'Reference'],
  'alchemical-laboratory': ['Conversion', 'Production'],
  'spirit-sanctuary': ['Companions', 'Hatching', 'Development'],
  shrine: ['Exchange', 'Shard Shop'],
}

const descriptions = {
  'hero-hall': 'Your heroes gather here. Review their abilities, strengthen them and prepare your teams.',
  'summoning-hall': 'Call new heroes to the sanctuary and review the banners available to you.',
  forge: 'Shape equipment, improve its quality and recover materials from unused pieces.',
  conservatory: 'Tend the garden, harvest useful plants and sell your stock when the market is favourable.',
  harbour: 'Set out from the coast. Campaign stages, expeditions and special activities begin here.',
  lighthouse: 'A quiet beacon watching over the coast. Its deeper purpose will be revealed later.',
  'grand-archive': 'A growing catalogue of the people, creatures and materials discovered beyond the sanctuary.',
  'alchemical-laboratory': 'Convert materials and choose one resource to produce passively.',
  'spirit-sanctuary': 'Discover companions, care for their growth and develop their abilities.',
  shrine: 'Turn Hero Shards into Remembrance Sigils and exchange them for chosen shards.',
}

function SectionHeading({ title, detail, action }) {
  return (
    <div className="building-section-heading">
      <div>
        <h3>{title}</h3>
        {detail && <p>{detail}</p>}
      </div>
      {action}
    </div>
  )
}

function StatCard({ label, value, icon }) {
  return (
    <Paper className="building-stat" tone="soft">
      <span className="building-stat__icon">{icon}</span>
      <span className="building-stat__label">{label}</span>
      <strong>{value}</strong>
    </Paper>
  )
}

function HeroHall({ tab }) {
  const { state: gameState, dispatch } = useGame()
  const ownedHeroIds = gameState.heroes.ownedHeroIds
  const [heroStates, setHeroStates] = useState(() => demoHeroes.map(hero => ({
    ...hero, level: 1, experience: 0, breakthroughs: 0, enhancements: [], basicSkillUpgrades: [], ultimateSkillUpgrades: [],
    equipment: { Weapon: 'Unassigned', Armour: 'Unassigned', Accessory: 'Unassigned', Relic: 'Unassigned' },
  })))
  const [selectedId, setSelectedId] = useState(() => ownedHeroIds[0] ?? 'tessa')
  const [search, setSearch] = useState('')
  const [rank, setRank] = useState('All')
  const [aspect, setAspect] = useState('All')
  const [sortBy, setSortBy] = useState('Name')
  const [trainingItem, setTrainingItem] = useState('Experience Tome')
  const [trainingItemsUsed, setTrainingItemsUsed] = useState({})
  const teamPreset = gameState.teams.activePresetId
  const teams = gameState.teams.presets
  const [draggedHero, setDraggedHero] = useState(null)
  const [showcaseId, setShowcaseId] = useState(() => gameState.profile.showcaseHeroId ?? ownedHeroIds[0] ?? 'tessa')
  const addToast = useToast()
  const ownedHeroStates = heroStates.filter(hero => ownedHeroIds.includes(hero.id))
  const selectedHeroBase = ownedHeroStates.find(hero => hero.id === selectedId) ?? ownedHeroStates[0] ?? heroStates[0]
  const selectedHero = {
    ...selectedHeroBase,
    level: gameState.heroes.levels[selectedHeroBase.id] ?? selectedHeroBase.level,
  }
  const ranks = ['All', 'C', 'B', 'A', 'S']
  const aspects = ['All', 'Verdant', 'Tidal', 'Machine', 'Hollow', 'Radiant']
  const experienceItems = [
    { name: 'Experience Wisp', value: 1, resource: 'experienceWisp' },
    { name: 'Experience Tome', value: 25, resource: 'experienceTome' },
    { name: 'Experience Codex', value: 625, resource: 'experienceCodex' },
  ].map(item => ({ ...item, stock: Math.max(0, gameState.resources[item.resource] - (trainingItemsUsed[item.resource] ?? 0)) }))
  const equipmentSlots = ['Weapon', 'Armour', 'Accessory', 'Relic']

  const filteredHeroes = useMemo(() => {
    const filtered = heroStates.filter(hero =>
      ownedHeroIds.includes(hero.id) &&
      (hero.name + ' ' + hero.title).toLowerCase().includes(search.toLowerCase()) &&
      (rank === 'All' || hero.rank === rank) &&
      (aspect === 'All' || hero.aspect === aspect)
    ).map(hero => ({
      ...hero,
      level: gameState.heroes.levels[hero.id] ?? hero.level,
    }))
    return filtered.sort((a, b) => {
      if (sortBy === 'Rank') return ['S', 'A', 'B', 'C'].indexOf(a.rank) - ['S', 'A', 'B', 'C'].indexOf(b.rank)
      if (sortBy === 'Speed') return b.speed - a.speed
      if (sortBy === 'Primary stat') return b[b.primary.toLowerCase()] - a[a.primary.toLowerCase()]
      return a.name.localeCompare(b.name)
    })
  }, [heroStates, ownedHeroIds, gameState.heroes.levels, search, rank, aspect, sortBy])

  function updateSelected(patch) {
    setHeroStates(current => current.map(hero => hero.id === selectedHero.id
      ? { ...hero, ...(typeof patch === 'function' ? patch(hero) : patch) }
      : hero))
  }

  function updateTeamSlot(slotIndex, heroId) {
    dispatch({
      type: 'team/set-slot',
      payload: { presetId: teamPreset, slotIndex, heroId: heroId || null },
    })
  }

  function renderRoster() {
    return (
      <div className="building-stack">
        <div className="building-roster-tools">
          <label className="building-search"><Search size={16} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search collected heroes" /></label>
          <div className="hero-filter-row">
            <SegmentedControl value={rank} onChange={setRank} options={ranks.map(value => ({ value, label: value }))} size="small" ariaLabel="Filter by rank" />
            <SegmentedControl value={aspect} onChange={setAspect} options={aspects.map(value => ({ value, label: value === 'All' ? 'All Aspects' : value }))} size="small" ariaLabel="Filter by Aspect" />
            <label className="building-field building-sort">Sort<select value={sortBy} onChange={event => setSortBy(event.target.value)}><option>Name</option><option>Rank</option><option>Speed</option><option>Primary stat</option></select></label>
          </div>
        </div>
        {filteredHeroes.length ? (
          <div className="hero-roster-grid">
            {filteredHeroes.map(hero => (
              <button key={hero.id} className={selectedId === hero.id ? 'hero-card is-selected' : 'hero-card'}
                onClick={() => setSelectedId(hero.id)} draggable
                onDragStart={() => setDraggedHero(hero.id)} onDragEnd={() => setDraggedHero(null)}
                aria-pressed={selectedId === hero.id}>
                <span className="hero-card__art" style={{'--preview-art': `url(${getSpriteUrl('background','hero-preview/'+hero.aspect.toLowerCase())})`}}><span className={'hero-card__portrait aspect-' + hero.aspect.toLowerCase()}><Sprite name={'heroes:' + hero.id + '/' + hero.id + '_circle'} size="100%" /></span><HeroOrb group="aspects" value={hero.aspect} position="aspect"/><HeroOrb group="attributes" value={hero.primary} position="primary"/><HeroOrb group="ranks" value={hero.rank} position="rank"/></span>
                <strong>{hero.name}</strong><small className="hero-card__title">{hero.title}</small>
                <BreakthroughStars count={hero.breakthroughs}/>
                <small>Lv. {hero.level}</small>
              </button>
            ))}
          </div>
        ) : <EmptyState icon={<Search size={20} />} title="No heroes found" description="Try a different name, Rank or Aspect filter." size="compact" action={<Button size="small" variant="quiet" onClick={() => { setSearch(''); setRank('All'); setAspect('All') }}>Clear filters</Button>} />}
        <p className="building-note">Showing {filteredHeroes.length} of {ownedHeroStates.length} collected heroes. The other documented heroes remain visible in the Summoning Hall and Archive until acquired.</p>
      </div>
    )
  }

  if (!ownedHeroStates.length && !['Roster','Teams'].includes(tab)) return <EmptyState title="No heroes collected yet" description="Summon a hero or unlock one with Developer Tools to use this section."/>

  if (tab === 'Overview') {
    const currentAssignment = gameState.sanctuary?.buildings?.find(building =>
      building.workspaces?.some(workspace => workspace.assignedHeroId === selectedHero.id)
    )
    const assignedBuildingName = currentAssignment
      ? buildings.find(building => building.id === currentAssignment.buildingId)?.name
      : null

    return (
      <div className="building-stack">
        <HeroOverviewPanel
          hero={selectedHero}
          ownedCount={ownedHeroStates.length}
          totalCount={demoHeroes.length}
          assignedBuildingName={assignedBuildingName}
          enhancementCount={selectedHero.enhancements.length}
        />
        {renderRoster()}
      </div>
    )
  }

  if (tab === 'Skills') {
    const basicTrackKey = 'basicSkillUpgrades'
    const ultimateTrackKey = 'ultimateSkillUpgrades'
    return (
      <div className="building-stack hero-skills-screen">
        <CompactHero hero={selectedHero}/>
        <SectionHeading title="Skill loadout" detail={selectedHero.name + ' · two skills used automatically during combat'} />
        <div className="hero-skills-screen__cards">
          {[
            ['BASIC ATTACK', selectedHero.basicSkill, 'Used when the Ultimate gauge is below its activation threshold.'],
            ['ULTIMATE', selectedHero.ultimateSkill, 'Automatically replaces the next Basic Attack when the gauge is ready.'],
          ].map(([label, skill, detail]) => (
            <Paper tone="soft" className="skill-preview" key={label}>
              <span className="building-eyebrow">{label}</span>
              <div className="skill-preview__header"><SkillArtwork hero={selectedHero} skill={skill}/><h3 className="font-accent">{skill.name}</h3></div>
              <p><SkillDescription text={skill.description}/></p>
              
              <small>{detail}</small>
            </Paper>
          ))}
        </div>
        <div className="hero-skills-screen__tracks">
          <SkillUpgradeTrack
            hero={selectedHero}
            skill={selectedHero.basicSkill}
            trackType={basicTrackKey}
            onPreviewNode={index => {
              updateSelected(hero => ({ basicSkillUpgrades: [...(hero.basicSkillUpgrades ?? []), index] }))
              addToast({ title: 'Basic Attack node previewed', description: 'This is a local UI preview only; no materials are consumed and the battle engine is unchanged.' })
            }}
          />
          <SkillUpgradeTrack
            hero={selectedHero}
            skill={selectedHero.ultimateSkill}
            trackType={ultimateTrackKey}
            onPreviewNode={index => {
              updateSelected(hero => ({ ultimateSkillUpgrades: [...(hero.ultimateSkillUpgrades ?? []), index] }))
              addToast({ title: 'Ultimate node previewed', description: 'This is a local UI preview only; no materials are consumed and the battle engine is unchanged.' })
            }}
          />
        </div>
        <p className="building-note">Both skills have independent eight-node tracks. The displayed node structure follows the current game design; resource costs and exact tuning values remain unfinished.</p>
      </div>
    )
  }

  if (tab === 'Training') {
    const item = experienceItems.find(entry => entry.name === trainingItem)
    const canBreakthrough = selectedHero.level > 0 && selectedHero.level % 10 === 0 && selectedHero.breakthroughs < selectedHero.level / 10
    const enhancementNodes = [
      { name: 'Primary Attribute I', effect: '+10% to the hero’s Primary Attribute', level: 40 },
      { name: 'Effect Accuracy', effect: '+10 percentage points Effect Accuracy', level: 40 },
      { name: 'Maximum Health', effect: '+10% Max Health', level: 60 },
      { name: 'Status Mastery', effect: '+1 Turn to applicable status effects', level: 60 },
      { name: 'Primary Attribute II', effect: '+10% to the hero’s Primary Attribute', level: 80 },
      { name: 'Effect Resistance', effect: '+10 percentage points Effect Resistance', level: 80 },
      { name: 'Defence', effect: '+10% Defence', level: 100 },
      { name: 'Ultimate Flow', effect: 'Improved Ultimate gauge generation', level: 100 },
    ]
    return (
      <div className="building-stack hero-training-screen">
        <SectionHeading title="Training and progression" detail="Current preview ceiling 100 · breakthroughs every ten levels · all heroes can reach S Rank." />
        <Paper tone="ornate" className="building-detail-card">
          <CompactHero hero={selectedHero}/>
          <div className="building-stat-grid"><StatCard label="Experience stored" value={selectedHero.experience.toLocaleString()} icon={<Sparkles size={16} />} /><StatCard label="Breakthroughs" value={selectedHero.breakthroughs + ' / 18'} icon={<ArrowUpRight size={16} />} /></div>
          <div className="training-controls">
            <label className="building-field">Experience item<select value={trainingItem} onChange={event => setTrainingItem(event.target.value)}>{experienceItems.map(entry => <option key={entry.name}>{entry.name}</option>)}</select></label>
            <div className="training-item-preview"><strong>+{item.value.toLocaleString()} XP</strong><small>Example item stock: {item.stock}</small></div>
            <Button disabled={item.stock < 1} onClick={() => { setTrainingItemsUsed(current => ({...current, [item.resource]:(current[item.resource]??0)+1})); updateSelected(hero => ({ experience: hero.experience + item.value })); addToast({ title: item.name + ' used', description: selectedHero.name + ' received ' + item.value.toLocaleString() + ' example XP.' }) }}>Use {item.name}</Button>
          </div>
          <div className="training-controls">
            <div><span className="building-eyebrow">LEVEL PREVIEW</span><p className="building-note">The exact XP curve is still being finalized; this previews level progression.</p></div>
            <Button disabled={selectedHero.level >= 100 || !ownedHeroIds.includes(selectedHero.id)} onClick={() => {
              const nextLevel = Math.min(100, selectedHero.level + 1)
              dispatch({ type: 'hero/set-level', payload: { heroId: selectedHero.id, level: nextLevel } })
              addToast({ title: 'Level increased', description: selectedHero.name + ' is now level ' + nextLevel + '. This level is saved locally.' })
            }}>Preview +1 level</Button>
          </div>
          <div className="breakthrough-track"><SectionHeading title="Breakthrough milestones" detail="A 10% base-stat increase at each milestone, as currently specified." />
            <BreakthroughStars count={selectedHero.breakthroughs}/>
            <Button size="small" disabled={!canBreakthrough} onClick={() => { updateSelected(hero => ({ breakthroughs: hero.breakthroughs + 1 })); addToast({ title: 'Breakthrough preview applied', description: 'The next 10% base-stat milestone was recorded locally.' }) }}>Apply breakthrough preview</Button>
          </div>
          <div className="hero-enhancement-track">
            <SectionHeading title="Hero enhancement" detail="Eight shared nodes in a fixed progression path. Two nodes unlock at each level gate." />
            <div className="hero-enhancement-list">
              {enhancementNodes.map((node, index) => {
                const unlocked = selectedHero.enhancements.includes(index)
                const available = selectedHero.level >= node.level && (index === 0 || selectedHero.enhancements.includes(index - 1))
                return <Paper tone="soft" className={unlocked ? 'hero-enhancement-node is-unlocked' : 'hero-enhancement-node'} key={node.name}>
                  <span className="hero-enhancement-node__number">{index + 1}</span>
                  <div><strong>{node.name}</strong><p>{node.effect}</p><small>Unlocks at Level {node.level}</small></div>
                  <Button size="small" variant={unlocked ? 'quiet' : 'secondary'} disabled={unlocked || !available}
                    onClick={() => { updateSelected(hero => ({ enhancements: [...hero.enhancements, index] })); addToast({ title: 'Enhancement unlocked', description: node.name + ' was added to this local hero preview.' }) }}>
                    {unlocked ? 'Unlocked' : 'Unlock'}
                  </Button>
                </Paper>
              })}
            </div>
          </div>
          <div className="promotion-preview"><div><span className="building-eyebrow">RANK PROMOTION</span><p>Every hero can eventually reach S Rank. Costs and required materials will be connected later.</p></div>
            <Button size="small" variant="secondary" disabled={selectedHero.rank === 'S'} onClick={() => { const nextRank = ['C', 'B', 'A', 'S'][['C', 'B', 'A', 'S'].indexOf(selectedHero.rank) + 1]; updateSelected({ rank: nextRank }); addToast({ title: 'Rank preview advanced', description: selectedHero.name + ' is now shown at ' + nextRank + ' Rank.' }) }}>Preview next Rank</Button>
          </div>
        </Paper>
        {renderRoster()}
      </div>
    )
  }

  if (tab === 'Equipment') {
    const equippedItems = equipmentSlots.map(slot => ({
      slot,
      item: demoEquipment.find(item => item.slot === slot && item.name === selectedHero.equipment[slot]) ?? null,
    }))
    const equipmentBonuses = equippedItems.reduce((totals, entry) => {
      if (!entry.item) return totals
      totals[entry.item.mainStat] = (totals[entry.item.mainStat] ?? 0) + entry.item.mainValue
      for (const secondary of entry.item.secondary) {
        totals[secondary.stat] = (totals[secondary.stat] ?? 0) + secondary.value
      }
      return totals
    }, {})
    const baseStats = {
      Power: selectedHero.power,
      Magic: selectedHero.magic,
      Focus: selectedHero.focus,
      Health: selectedHero.health,
      Defence: selectedHero.defence,
      Speed: selectedHero.speed,
      'Effect Accuracy': selectedHero.effectAccuracy ?? 0,
      'Effect Resistance': selectedHero.effectResistance ?? 0,
    }
    const equipmentStats = [
      { key: 'Power', icon: <Shield size={16} /> },
      { key: 'Magic', icon: <Sparkles size={16} /> },
      { key: 'Focus', icon: <Gem size={16} /> },
      { key: 'Health', icon: <Heart size={16} /> },
      { key: 'Defence', icon: <Shield size={16} /> },
      { key: 'Speed', icon: <ArrowUpRight size={16} /> },
      { key: 'Effect Accuracy', icon: <Target size={16} /> },
      { key: 'Effect Resistance', icon: <Shield size={16} /> },
    ]
    return (
      <div className="building-stack hero-equipment-screen">
        <CompactHero hero={selectedHero}/>
        <SectionHeading title="Equipment loadout" detail={selectedHero.name + ' · four slots · Weapon, Armour, Accessory and Relic'} />
        <div className="hero-equipment-screen__slots">
          {equipmentSlots.map(slot => {
            const item = equippedItems.find(entry => entry.slot === slot)?.item
            const choices = demoEquipment.filter(entry => entry.slot === slot)
            return (
              <Paper key={slot} tone="soft" className="equipment-slot-card">
                <div className="equipment-slot-card__header">
                  <span className="building-eyebrow">{slot.toUpperCase()}</span>
                  <Badge variant={item?.rarity === 'Epic' ? 'gold' : 'neutral'}>{item?.rarity ?? 'EMPTY SLOT'}</Badge>
                </div>
                <div className="equipment-slot-card__preview">
                  <span className="equipment-slot-card__placeholder"><Sprite name={'slots:slot-' + slot.toLowerCase()} size={64} /></span>
                  <div>
                    <strong>{item?.name ?? 'Unassigned'}</strong>
                    <small>{item ? 'Equipment Lv. ' + item.level : 'Choose an item for this slot'}</small>
                  </div>
                </div>
                {item ? (
                  <div className="equipment-slot-card__stats">
                    <span><strong>+{item.mainValue}</strong> {item.mainStat}</span>
                    {item.secondary.map(stat => <span key={stat.stat}><strong>+{stat.value}</strong> {stat.stat}</span>)}
                  </div>
                ) : <p className="equipment-slot-card__empty">No item currently equipped.</p>}
                <label className="building-field">Choose equipment
                  <select value={selectedHero.equipment[slot]} onChange={event => updateSelected(hero => ({ equipment: { ...hero.equipment, [slot]: event.target.value } }))}>
                    <option value="Unassigned">Unassigned</option>
                    {choices.map(choice => <option key={choice.id} value={choice.name}>{choice.name} · {choice.rarity}</option>)}
                  </select>
                </label>
              </Paper>
            )
          })}
        </div>

        <Paper tone="soft" className="equipment-comparison">
          <SectionHeading title="Projected stat bonuses" detail="The equipped items' main and secondary stats, shown separately from the hero's base values." />
          <div className="hero-equipment-screen__stat-grid">
            {equipmentStats.map(stat => {
              const bonus = equipmentBonuses[stat.key] ?? 0
              const base = baseStats[stat.key] ?? 0
              return (
                <div className="hero-equipment-stat" key={stat.key}>
                  <span>{stat.icon}</span>
                  <small>{stat.key}</small>
                  <strong>{Number(base).toLocaleString()} <em>+{bonus.toLocaleString()}</em></strong>
                </div>
              )
            })}
          </div>
          <p className="building-note">This is an equipment preview. Items are not stored in the shared game save and these bonuses are not applied to combat or profile power yet.</p>
        </Paper>
        {renderRoster()}
      </div>
    )
  }

  if (tab === 'Teams') {
    const team = teams[teamPreset]
    return (
      <div className="building-stack">
        <SectionHeading title="Team formation" detail="Five positions · two front, three back. Drag heroes from the roster into a slot or use the selectors." />
        <SegmentedControl value={teamPreset} onChange={presetId => dispatch({ type: 'team/set-active-preset', payload: presetId })} options={Object.keys(teams)} />
        <div className="formation-grid">{['F1', 'F2', 'B1', 'B2', 'B3'].map((slot, index) => {
          const hero = heroStates.find(item => item.id === team[index])
          return <Paper className="formation-slot" tone="soft" key={slot} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (draggedHero) updateTeamSlot(index, draggedHero); setDraggedHero(null) }}>
            <span>{slot}</span><strong>{hero ? hero.name + ' — ' + hero.title : 'Empty slot'}</strong>
            <label className="building-field">Assigned hero<select value={team[index] ?? ''} onChange={event => updateTeamSlot(index, event.target.value)}><option value="">Empty</option>{ownedHeroStates.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <small>{hero ? hero.aspect + ' · ' + hero.rank + ' Rank' : 'Drop a hero here'}</small>
          </Paper>
        })}</div>
        <div className="team-presets__actions"><Button size="small" onClick={() => addToast({ title: teamPreset + ' preset saved', description: 'This formation is saved in your local game save.' })}>Confirm {teamPreset} preset</Button></div>
        {renderRoster()}
      </div>
    )
  }

  if (tab === 'Showcase') {
    const showcase = ownedHeroStates.find(hero => hero.id === showcaseId) ?? ownedHeroStates[0] ?? heroStates[0]
    return <div className="building-stack"><SectionHeading title="Sanctuary showcase" detail="Choose the hero displayed on your player profile." />
      <label className="building-field">Showcase hero<select value={showcaseId} onChange={event => setShowcaseId(event.target.value)}>{ownedHeroStates.map(hero => <option key={hero.id} value={hero.id}>{hero.name} — {hero.title}</option>)}</select></label>
      <Paper tone="raised" className="showcase-preview"><span className={'hero-card__portrait aspect-' + showcase.aspect.toLowerCase()}><Sprite name={'heroes:' + (showcase.heroId ?? showcase.id ?? showcase.name.toLowerCase()) + '/' + (showcase.heroId ?? showcase.id ?? showcase.name.toLowerCase()) + '_portrait'} size="100%" /></span><span className="building-eyebrow">{showcase.aspect.toUpperCase()} · {showcase.rank} RANK</span><h3 className="font-accent">{showcase.name} — {showcase.title}</h3><p>{showcase.role}</p>
        <Button onClick={() => {
          dispatch({ type: 'profile/update', payload: { showcaseHeroId: showcase.id } })
          addToast({ title: 'Showcase updated', description: showcase.name + ' is now saved as your profile showcase hero.' })
        }}>Set as showcase hero</Button>
      </Paper>
    </div>
  }

  return renderRoster()
}

function SummoningHall({ tab }) {
  const addToast = useToast()
  const { state: gameState, dispatch } = useGame()
  const summons = gameState.gacha.totalSummons
  const hasAPlus = gameState.gacha.introAPlusObtained
  const hasS = gameState.gacha.introSObtained
  const ownedIds = gameState.heroes.ownedHeroIds
  const duplicateCounts = gameState.gacha.duplicateCounts
  const history = gameState.gacha.history
  const [results, setResults] = useState([])
  const [poolAspect, setPoolAspect] = useState('All')
  const [previewHeroId, setPreviewHeroId] = useState('solenne')
  const introductionActive = summons < 25
  const bannerName = introductionActive ? 'Introduction Banner' : 'Permanent Banner'
  const filteredPool = demoHeroes.filter(hero => poolAspect === 'All' || hero.aspect === poolAspect)
  const previewHero = demoHeroes.find(hero => hero.id === previewHeroId) ?? demoHeroes[0]
  const remainingIntro = Math.max(0, 25 - summons)

  function summon(requestedCount) {
    if (introductionActive && requestedCount === 10 && remainingIntro < 10) return
    const count = requestedCount
    let nextAPlus = hasAPlus
    let nextS = hasS
    const nextOwned = [...ownedIds]
    const generated = []

    for (let index = 0; index < count; index += 1) {
      const pullNumber = summons + index + 1
      const introPull = pullNumber <= 25
      const guaranteedRank = pullNumber === 10 || pullNumber === 20
        ? 'A'
        : pullNumber === 25 ? 'S' : null
      const rarityRoll = Math.random() * 100
      const rolledRank = rarityRoll < 45 ? 'C' : rarityRoll < 80 ? 'B' : rarityRoll < 99 ? 'A' : 'S'
      const selectedRank = guaranteedRank ?? rolledRank
      const pool = demoHeroes.filter(hero => hero.rank === selectedRank)
      const hero = pool[Math.floor(Math.random() * pool.length)] ?? demoHeroes[0]
      const isNew = !nextOwned.includes(hero.id)
      if (isNew) nextOwned.push(hero.id)
      if (['A', 'S'].includes(hero.rank)) nextAPlus = true
      if (hero.rank === 'S') nextS = true
      generated.push({
        id: pullNumber + '-' + hero.id,
        pullNumber,
        banner: introPull ? 'Introduction Banner' : 'Permanent Banner',
        heroId: hero.id,
        name: hero.name,
        title: hero.title,
        aspect: hero.aspect,
        rank: hero.rank,
        isNew,
      })
    }

    dispatch({
      type: 'gacha/record-pulls',
      payload: {
        count,
        introAPlusObtained: nextAPlus,
        introSObtained: nextS,
        pulls: generated,
      },
    })
    setResults(generated)
    addToast({
      title: 'Summon preview complete',
      description: generated.length + ' result' + (generated.length === 1 ? '' : 's') + ' added. ' + generated.filter(result => result.isNew).length + ' new heroes acquired.',
    })
  }

  if (tab === 'History') {
    return (
      <div className="building-stack">
        <SectionHeading title="Summon history" detail="The most recent 50 local preview results." />
        {history.length ? [...history].reverse().map(item => (
          <Paper tone="soft" key={item.id} className="history-row">
            <span className={'hero-card__portrait aspect-' + item.aspect.toLowerCase()}><Sprite name={'heroes:' + (item.heroId ?? item.id ?? item.name.toLowerCase()) + '/' + (item.heroId ?? item.id ?? item.name.toLowerCase()) + '_portrait'} size="100%" /></span>
            <span><strong>{item.name} — {item.title}</strong><small>{item.banner} · Pull {item.pullNumber} · {item.isNew ? 'New hero' : 'Duplicate'}</small></span>
            <Badge variant={item.rank === 'S' ? 'gold' : 'neutral'}>{item.rank}</Badge>
          </Paper>
        )) : <EmptyState icon={<Sparkles size={20} />} title="No summons yet" description="Your recent summon results will appear here." size="compact" />}
      </div>
    )
  }

  if (tab === 'Rates') {
    return (
      <div className="building-stack">
        <SectionHeading title="Rarity rates and introductory guarantees" detail="Normal pulls use the confirmed rarity distribution. Introductory milestone pulls are fixed." />
        <div className="building-stat-grid">
          <StatCard label="C Rank" value="45%" icon={<Shield size={16} />} />
          <StatCard label="B Rank" value="35%" icon={<Shield size={16} />} />
          <StatCard label="A Rank" value="19%" icon={<Shield size={16} />} />
          <StatCard label="S Rank" value="1%" icon={<Sparkles size={16} />} />
        </div>
        <Paper tone="soft" className="summon-guarantee">
          <div className="summon-guarantee__heading"><strong>Pull 10 · A-rank guaranteed</strong><Badge>{summons >= 10 ? 'Reached' : Math.min(summons, 10) + ' / 10'}</Badge></div>
          <ProgressBar value={Math.min(summons, 10)} max={10} />
          <p>The tenth introductory summon is always A-rank, even if an earlier pull was lucky.</p>
        </Paper>
        <Paper tone="soft" className="summon-guarantee">
          <div className="summon-guarantee__heading"><strong>Pull 20 · A-rank guaranteed</strong><Badge>{summons >= 20 ? 'Reached' : Math.min(summons, 20) + ' / 20'}</Badge></div>
          <ProgressBar value={Math.min(summons, 20)} max={20} />
          <p>The twentieth introductory summon is another guaranteed A-rank hero.</p>
        </Paper>
        <Paper tone="soft" className="summon-guarantee">
          <div className="summon-guarantee__heading"><strong>Pull 25 · S-rank guaranteed</strong><Badge>{summons >= 25 ? 'Reached' : Math.min(summons, 25) + ' / 25'}</Badge></div>
          <ProgressBar value={Math.min(summons, 25)} max={25} />
          <p>The final introductory summon, after the remaining five pulls, is always S-rank.</p>
        </Paper>
        <div className="building-stat-grid">
          <StatCard label="Total summons" value={summons} icon={<Sparkles size={16} />} />
          <StatCard label="Unique heroes" value={ownedIds.length + ' / 25'} icon={<Shield size={16} />} />
          <StatCard label="Duplicate copies" value={Object.values(duplicateCounts).reduce((sum, value) => sum + value, 0)} icon={<Gem size={16} />} />
        </div>
      </div>
    )
  }

  return (
    <div className="building-stack">
      <SectionHeading title={bannerName} detail={introductionActive
        ? 'The only available banner for the first 25 total summons.'
        : 'The permanent pool contains all heroes currently in the documented roster.'} />
      <Paper className="summon-banner" tone="raised">
        <div className="summon-banner__heading">
          <div><span className="building-eyebrow">{introductionActive ? 'WELCOME TO THE SANCTUARY' : 'THE SANCTUARY POOL'}</span><h3 className="font-accent">{introductionActive ? 'A New Light Awakens' : 'Call of the Sanctuary'}</h3></div>
          <Badge variant="gold">{introductionActive ? remainingIntro + ' intro pulls left' : 'Permanent'}</Badge>
        </div>
        <p>{introductionActive
          ? 'Meet the heroes of the sanctuary. A-rank heroes are fixed at pulls 10 and 20, followed by an S-rank hero at pull 25.'
          : 'The permanent banner now includes all 25 heroes in the current roster.'}</p>
        <div className="summon-banner__stats">
          <StatCard label="A-rank" value="Pull 10" icon={<Shield size={16} />} />
          <StatCard label="A-rank" value="Pull 20" icon={<Shield size={16} />} />
          <StatCard label="S-rank" value="Pull 25" icon={<Sparkles size={16} />} />
        </div>
        <div className="summon-actions">
          <Button onClick={() => summon(1)}>Summon ×1</Button>
          <Button disabled={introductionActive && remainingIntro < 10} onClick={() => summon(10)}>Summon ×10</Button>
        </div>
        <p className="building-note">Summon resource and costs remain undecided. Duplicate fragment quantities depend on the hero’s original rank; exact C/B/A/S amounts remain open. Non-guaranteed pulls use the 45% C / 35% B / 19% A / 1% S rarity rates; hero selection is random within the rolled tier.</p>
        <small>{Math.min(summons, 25)} / 25 introductory summons completed.</small>
      </Paper>

      <div className="summon-pool">
        <SectionHeading title="Hero pool preview" detail="Browse the documented heroes before summoning. The final featured-hero selection mechanic is not decided." />
        <SegmentedControl value={poolAspect} onChange={setPoolAspect}
          options={['All', 'Verdant', 'Tidal', 'Machine', 'Hollow', 'Radiant'].map(value => ({ value, label: value }))} size="small" />
        <div className="summon-pool-layout">
          <div className="summon-pool-grid">
            {filteredPool.map(hero => (
              <button key={hero.id} type="button" className={previewHeroId === hero.id ? 'summon-pool-card is-selected' : 'summon-pool-card'} onClick={() => setPreviewHeroId(hero.id)}>
                <span className={'hero-card__portrait aspect-' + hero.aspect.toLowerCase()}><Sprite name={'heroes:' + (hero.heroId ?? hero.id ?? hero.name.toLowerCase()) + '/' + (hero.heroId ?? hero.id ?? hero.name.toLowerCase()) + '_portrait'} size="100%" /></span>
                <strong>{hero.name}</strong><small>{hero.title}</small><Badge variant={hero.rank === 'S' ? 'gold' : 'neutral'}>{hero.rank}</Badge>
              </button>
            ))}
          </div>
          <Paper tone="soft" className="summon-hero-preview">
            <span className={'hero-card__portrait aspect-' + previewHero.aspect.toLowerCase()}><Sprite name={'heroes:' + (previewHero.heroId ?? previewHero.id ?? previewHero.name.toLowerCase()) + '/' + (previewHero.heroId ?? previewHero.id ?? previewHero.name.toLowerCase()) + '_portrait'} size="100%" /></span>
            <span className="building-eyebrow">{previewHero.aspect.toUpperCase()} · {previewHero.rank} RANK</span>
            <h3 className="font-accent">{previewHero.name} — {previewHero.title}</h3>
            <p>{previewHero.role}</p>
            <small>{previewHero.primary} · {previewHero.power} Power · {previewHero.magic} Magic · {previewHero.focus} Focus</small>
          </Paper>
        </div>
      </div>

      {results.length > 0 && (
        <div className="summon-results">
          <SectionHeading title="Latest results" detail="A first summon grants the complete hero. Later copies become Hero Shards." />
          <div className="summon-results__grid">
            {results.map(result => (
              <Paper tone="soft" key={result.id} className="summon-result-card" data-aspect={result.aspect.toLowerCase()} data-rank={result.rank}>
                <span className={'hero-card__portrait aspect-' + result.aspect.toLowerCase()}><Sprite name={'heroes:' + (result.heroId ?? result.id ?? result.name.toLowerCase()) + '/' + (result.heroId ?? result.id ?? result.name.toLowerCase()) + '_portrait'} size="100%" /></span>
                <Badge variant={result.rank === 'S' ? 'gold' : 'neutral'}>{result.rank} Rank</Badge>
                <strong>{result.name}</strong><small>{result.title}</small>
                <span className="summon-result-card__status">{result.isNew ? 'Hero acquired' : 'Duplicate · Hero Shards'}</span>
                {!result.isNew && <div className="summon-result-card__fragment"><HeroFragment hero={demoHeroes.find(hero => hero.id === result.heroId)} amount={duplicateShardAmount(result.heroId) ?? 'TBD'} size={58}/></div>}
              </Paper>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Forge({ tab }) {
  const addToast = useToast()
  const { state: gameState } = useGame()
  const [inventory, setInventory] = useState(() => demoEquipment.map(item => ({ ...item, favourite: false })))
  const [dustDelta, setDustDelta] = useState(0)
  const dust = Math.max(0, gameState.resources.temperingDust + dustDelta)
  const [selectedId, setSelectedId] = useState('dawnthread-blade')
  const [compareId, setCompareId] = useState('tideglass-spear')
  const [slotFilter, setSlotFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [salvageSelection, setSalvageSelection] = useState([])
  const [craftedCount, setCraftedCount] = useState(0)
  const [refinementPreview, setRefinementPreview] = useState(0)
  const selected = inventory.find(item => item.id === selectedId) ?? inventory[0]
  const comparison = inventory.find(item => item.id === compareId && item.slot === selected?.slot)
    ?? inventory.find(item => item.id !== selected?.id && item.slot === selected?.slot)
  const visibleInventory = inventory.filter(item =>
    (slotFilter === 'All' || item.slot === slotFilter) && item.name.toLowerCase().includes(search.toLowerCase())
  )
  const recipes = [
    { id: 'weapon', name: 'Workshop Weapon', slot: 'Weapon', cost: 300, itemId: 'copperbound-tool' },
    { id: 'armour', name: 'Warden Armour', slot: 'Armour', cost: 300, itemId: 'harbourguard-coat' },
    { id: 'accessory', name: 'Glasswork Accessory', slot: 'Accessory', cost: 300, itemId: 'tidepool-pendant' },
    { id: 'relic', name: 'Quiet Relic', slot: 'Relic', cost: 300, itemId: 'old-root-token' },
  ]

  function craft(recipe) {
    if (dust < recipe.cost) return
    const base = demoEquipment.find(item => item.id === recipe.itemId)
    const created = { ...base, id: base.id + '-crafted-' + (craftedCount + 1), level: 1, favourite: false }
    setDustDelta(value => value - recipe.cost)
    setInventory(current => [...current, created])
    setSelectedId(created.id)
    setCraftedCount(value => value + 1)
    addToast({ title: 'Equipment crafted', description: created.name + ' was added to the sample inventory.' })
  }

  function enhance() {
    if (!selected || dust < 150 || selected.level >= 20) return
    setInventory(current => current.map(item => item.id === selected.id ? { ...item, level: item.level + 1, mainValue: item.mainValue + 2 } : item))
    setDustDelta(value => value - 150)
    addToast({ title: 'Equipment enhanced', description: selected.name + ' reached Level ' + (selected.level + 1) + ' in this preview.' })
  }

  if (tab === 'Crafting') return (
    <div className="building-stack">
      <SectionHeading title="Craft equipment" detail="Recipe costs and material returns are illustrative. Dust starts from saved inventory, but preview crafting spending and equipment remain session-local." />
      <div className="forge-recipe-grid">{recipes.map(recipe => (
        <Paper tone="soft" key={recipe.id} className="forge-recipe">
          <span className="building-eyebrow">{recipe.slot.toUpperCase()} RECIPE</span><h3>{recipe.name}</h3>
          <p>Creates {demoEquipment.find(item => item.id === recipe.itemId).name}.</p>
          <div className="forge-recipe__cost"><Sprite name="resources:tempering-dust" size={15} /> Example cost: {recipe.cost} Dust</div>
          <Button size="small" disabled={dust < recipe.cost} onClick={() => craft(recipe)}>Craft sample item</Button>
        </Paper>
      ))}</div>
      <div className="building-stat-grid"><StatCard label="Tempering Dust" value={dust.toLocaleString()} icon={<Gem size={16} />} /><StatCard label="Crafted this session" value={craftedCount} icon={<Hammer size={16} />} /></div>
    </div>
  )

  if (tab === 'Enhancement') return (
    <div className="building-stack">
      <SectionHeading title="Enhance equipment" detail="The sample cost and stat increase are placeholders, not final balance values." />
      <SegmentedControl value={selectedId} onChange={setSelectedId} options={inventory.map(item => ({ value: item.id, label: item.name }))} size="small" />
      {selected ? <Paper tone="ornate" className="building-detail-card">
        <div className="hero-selected-panel__header"><div><span className="building-eyebrow">{selected.rarity.toUpperCase()} · {selected.slot.toUpperCase()}</span><h3 className="font-accent">{selected.name}</h3></div><Badge>Level {selected.level} / 20</Badge></div>
        <div className="building-stat-grid"><StatCard label={selected.mainStat} value={selected.mainValue} icon={<ArrowUpRight size={16} />} />{selected.secondary.map(stat => <StatCard key={stat.stat} label={stat.stat} value={stat.value} icon={<Sparkles size={16} />} />)}</div>
        <div className="forge-enhance-preview"><p>Next level preview</p><strong>{selected.mainStat}: {selected.mainValue} → {selected.mainValue + 2}</strong><small>Example cost: 150 Tempering Dust</small></div>
        <Button disabled={dust < 150 || selected.level >= 20} onClick={enhance}>Enhance · 150 Dust</Button>
      </Paper> : <EmptyState title="No equipment selected" description="Craft or collect an item first." />}
      <StatCard label="Tempering Dust" value={dust.toLocaleString()} icon={<Gem size={16} />} />
    </div>
  )

  if (tab === 'Refinement') return (
    <div className="building-stack">
      <SectionHeading title="Equipment refinement" detail="A placeholder for the future refinement system. Its tiers, costs and stat rules are intentionally not invented." />
      <Paper tone="ornate" className="building-detail-card">
        <span className="building-eyebrow">REFINEMENT PREVIEW</span><h3 className="font-accent">{selected?.name ?? 'Select equipment'}</h3>
        <p>Refinement will eventually provide another equipment progression layer. The exact rules are still deferred in the game design.</p>
        <div className="refinement-placeholder">{Array.from({ length: 4 }, (_, index) => <span key={index} className={index <= refinementPreview ? 'is-selected' : ''}>{index + 1}</span>)}</div>
        <Button variant="secondary" onClick={() => setRefinementPreview(value => (value + 1) % 4)}>Cycle visual preview</Button>
        <p className="building-note">This control changes only the preview indicator; it does not refine the item or consume materials.</p>
      </Paper>
    </div>
  )

  if (tab === 'Salvage') {
    const selectedItems = inventory.filter(item => salvageSelection.includes(item.id))
    const sampleReturn = selectedItems.length * 120
    return (
      <div className="building-stack">
        <SectionHeading title="Dismantle equipment" detail="Select unwanted equipment and review the illustrative material return before confirming." />
        <div className="forge-salvage-list">{inventory.map(item => (
          <label className="forge-salvage-row" key={item.id}>
            <input type="checkbox" checked={salvageSelection.includes(item.id)} onChange={event => setSalvageSelection(current => event.target.checked ? [...current, item.id] : current.filter(id => id !== item.id))} />
            <span><strong>{item.name}</strong><small>{item.slot} · {item.rarity} · Lv. {item.level}</small></span>
          </label>
        ))}</div>
        <Paper tone="soft" className="forge-salvage-summary"><span>{selectedItems.length} selected</span><strong>Example return: {sampleReturn} Tempering Dust</strong>
          <Button disabled={!selectedItems.length} onClick={() => {
            setInventory(current => current.filter(item => !salvageSelection.includes(item.id)))
            setDustDelta(value => value + sampleReturn)
            setSalvageSelection([])
            if (selectedItems.some(item => item.id === selectedId)) setSelectedId(inventory.find(item => !salvageSelection.includes(item.id))?.id ?? '')
            addToast({ title: 'Equipment dismantled', description: selectedItems.length + ' item(s) removed. The example Dust return was added.' })
          }}>Confirm dismantling</Button>
        </Paper>
        <p className="building-note">The sample yield is not a final salvage formula. Exact material returns and duplicate-item rules remain undecided.</p>
      </div>
    )
  }

  return (
    <div className="building-stack">
      <SectionHeading title="Equipment inventory" detail="Browse sample equipment, inspect stats and compare it with another item in the same slot." />
      <div className="building-roster-tools">
        <label className="building-search"><Search size={16} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search equipment" /></label>
        <SegmentedControl value={slotFilter} onChange={setSlotFilter} options={['All', 'Weapon', 'Armour', 'Accessory', 'Relic']} size="small" />
      </div>
      {visibleInventory.length ? (
        <div className="forge-inventory-layout">
          <div className="forge-inventory-grid">{visibleInventory.map(item => (
            <button key={item.id} type="button" className={selectedId === item.id ? 'equipment-item is-selected' : 'equipment-item'} onClick={() => setSelectedId(item.id)}>
              <span className="equipment-item__icon"><Sprite name="actions:equipment" size={20} /></span><strong>{item.name}</strong><small>{item.rarity} · Lv. {item.level}</small>
            </button>
          ))}</div>
          {selected && <Paper tone="soft" className="forge-item-detail">
            <span className="building-eyebrow">{selected.rarity.toUpperCase()} {selected.slot.toUpperCase()}</span><h3 className="font-accent">{selected.name}</h3><p>{selected.description}</p>
            <div className="building-stat-grid"><StatCard label={selected.mainStat} value={selected.mainValue} icon={<ArrowUpRight size={16} />} />{selected.secondary.map(stat => <StatCard key={stat.stat} label={stat.stat} value={stat.value} icon={<Sparkles size={16} />} />)}</div>
            <div className="forge-item-actions"><Button size="small" variant="quiet" onClick={() => setInventory(current => current.map(item => item.id === selected.id ? { ...item, favourite: !item.favourite } : item))}>{selected.favourite ? '★ Favourite' : '☆ Mark favourite'}</Button><Button size="small" onClick={() => addToast({ title: 'Equipment selected', description: selected.name + ' is ready to be assigned from the Hero Hall.' })}>Prepare to equip</Button></div>
          </Paper>}
        </div>
      ) : <EmptyState icon={<Search size={20} />} title="No equipment found" description="Try another search or equipment slot." size="compact" />}
      {selected && comparison && <Paper tone="soft" className="forge-comparison">
        <SectionHeading title="Compare equipment" detail="Same-slot comparison. Values are illustrative." />
        <label className="building-field">Compare against<select value={comparison.id} onChange={event => setCompareId(event.target.value)}>{inventory.filter(item => item.slot === selected.slot && item.id !== selected.id).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <div className="forge-comparison__columns">{[selected, comparison].map(item => <div key={item.id}><strong>{item.name}</strong><small>{item.rarity} · Level {item.level}</small><span>{item.mainStat}: {item.mainValue}</span>{item.secondary.map(stat => <span key={stat.stat}>{stat.stat}: {stat.value}</span>)}</div>)}</div>
      </Paper>}
      <StatCard label="Tempering Dust" value={dust.toLocaleString()} icon={<Gem size={16} />} />
    </div>
  )
}

const plantSpriteIds = { moonleaf: 1, 'glass-orchid': 2, sunroot: 3, 'tide-reed': 4 }
function plantStage(plant, readyAt, now) {
  const ratio = 1 - Math.max(0, readyAt - now) / (plant.growthSeconds * 1000)
  return ratio >= 1 ? 'mature' : ratio >= 2/3 ? 'growing' : ratio >= 1/3 ? 'sprout' : 'seed'
}
function PlantArt({plant,stage='mature',size=48}) {
  const id = plantSpriteIds[plant.id]
  return id ? <Sprite name={'plants:plant_'+id+'_'+stage} size={size}/> : <Leaf size={size}/>
}

function Conservatory({ tab }) {
  const addToast = useToast()
  const [plots, setPlots] = useState([
    { id: 1, plantId: null, readyAt: null },
    { id: 2, plantId: null, readyAt: null },
    { id: 3, plantId: null, readyAt: null },
    { id: 4, plantId: null, readyAt: null },
  ])
  const [selections, setSelections] = useState({ 1: 'moonleaf', 2: 'glass-orchid', 3: 'sunroot', 4: 'tide-reed' })
  const [stock, setStock] = useState({})
  const [wallet, setWallet] = useState({ Aether: 0, 'Experience Wisp': 0, 'Experience Tome': 0, 'Tempering Dust': 0 })
  const [sellQuantities, setSellQuantities] = useState({})
  const [marketFactors, setMarketFactors] = useState(() => Object.fromEntries(demoPlants.map(plant => [plant.id, 1])))
  const { now, readNow } = usePlaygroundClock()
  const [marketUpdatedAt, setMarketUpdatedAt] = useState(readNow)
  const [selectedPlantId, setSelectedPlantId] = useState('moonleaf')
  const selectedPlant = demoPlants.find(plant => plant.id === selectedPlantId) ?? demoPlants[0]

  useEffect(() => {
    if (now - marketUpdatedAt < 60 * 60 * 1000) return
    const timer = window.setTimeout(() => {
      setMarketFactors(Object.fromEntries(demoPlants.map(plant => [plant.id, Number((0.5 + Math.random() * 1.5).toFixed(2))])))
      setMarketUpdatedAt(now)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [now, marketUpdatedAt])

  function formatRemaining(milliseconds) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000))
    const minutes = Math.floor(seconds / 60)
    return minutes ? minutes + 'm ' + String(seconds % 60).padStart(2, '0') + 's' : seconds + 's'
  }

  function plantSeed(plotId) {
    const plant = demoPlants.find(item => item.id === selections[plotId]) ?? demoPlants[0]
    const readyAt = readNow() + plant.growthSeconds * 1000
    setPlots(current => current.map(plot => plot.id === plotId ? { ...plot, plantId: plant.id, readyAt } : plot))
    addToast({ title: plant.name + ' planted', description: 'This example crop will be ready in ' + formatRemaining(plant.growthSeconds * 1000) + '.' })
  }

  function harvest(plot) {
    const plant = demoPlants.find(item => item.id === plot.plantId)
    if (!plant || now < plot.readyAt) return
    setStock(current => ({ ...current, [plant.id]: (current[plant.id] ?? 0) + plant.yield }))
    setPlots(current => current.map(item => item.id === plot.id ? { ...item, plantId: null, readyAt: null } : item))
    addToast({ title: plant.name + ' harvested', description: '+' + plant.yield + ' ' + plant.name + ' added to your stock.' })
  }

  function refreshMarket() {
    setMarketFactors(Object.fromEntries(demoPlants.map(plant => [plant.id, Number((0.5 + Math.random() * 1.5).toFixed(2))])))
    setMarketUpdatedAt(readNow())
    addToast({ title: 'Market prices refreshed', description: 'The preview prices have been independently updated within the 50–200% range.' })
  }

  function sellStock(plant) {
    const available = stock[plant.id] ?? 0
    const amount = Math.min(available, Math.max(1, Number(sellQuantities[plant.id]) || 1))
    if (!amount) return
    const unitValue = Math.round(plant.baseValue * (marketFactors[plant.id] ?? 1))
    setStock(current => ({ ...current, [plant.id]: current[plant.id] - amount }))
    setWallet(current => ({ ...current, [plant.rewardType]: (current[plant.rewardType] ?? 0) + amount * unitValue }))
    addToast({ title: plant.name + ' sold', description: amount + ' stock exchanged for ' + (amount * unitValue).toLocaleString() + ' ' + plant.rewardType + '.' })
  }

  if (tab === 'Stock') {
    const totalStacks = demoPlants.reduce((sum, plant) => sum + (stock[plant.id] ?? 0), 0)
    return (
      <div className="building-stack">
        <SectionHeading title="Harvest stock" detail="Stored crops never spoil and have no strict storage cap." />
        <div className="building-stat-grid">
          <StatCard label="Total harvested items" value={totalStacks} icon={<Sprout size={16} />} />
          {Object.entries(wallet).map(([name, value]) => <StatCard key={name} label={name} value={value.toLocaleString()} icon={<Gem size={16} />} />)}
        </div>
        <div className="garden-stock-list">
          {demoPlants.map(plant => <Paper tone="soft" key={plant.id} className="garden-stock-row">
            <span className="garden-plant-icon"><PlantArt plant={plant} stage="mature" size={42}/></span>
            <div><strong>{plant.name}</strong><small>{plant.rewardType} · {plant.baseValue} base value</small></div>
            <Badge>{stock[plant.id] ?? 0} in stock</Badge>
          </Paper>)}
        </div>
      </div>
    )
  }

  if (tab === 'Market') {
    const stockedPlants = demoPlants.filter(plant => (stock[plant.id] ?? 0) > 0)
    return (
      <div className="building-stack">
        <SectionHeading title="Garden market" detail="Each crop has its own hourly market multiplier, ranging from 50% to 200% of its base value." action={<Button size="small" variant="quiet" onClick={refreshMarket}>Refresh preview prices</Button>} />
        <div className="market-refresh-note"><span>Market refreshes hourly</span><strong>Next rotation in {formatRemaining(60 * 60 * 1000 - (now - marketUpdatedAt))}</strong></div>
        {stockedPlants.length ? stockedPlants.map(plant => {
          const amount = stock[plant.id] ?? 0
          const factor = marketFactors[plant.id] ?? 1
          const unitValue = Math.round(plant.baseValue * factor)
          return <Paper tone="soft" className="market-row market-row--garden" key={plant.id}>
            <div className="market-row__info"><PlantArt plant={plant} stage="mature" size={54}/><strong>{plant.name}</strong><small>{amount} in stock · {plant.rewardType}</small><Badge variant={factor >= 1.5 ? 'gold' : 'neutral'}>{Math.round(factor * 100)}% of base</Badge><span>{unitValue} {plant.rewardType} per item</span></div>
            <div className="market-row__sell"><label className="building-field">Quantity<input type="number" min="1" max={amount} value={sellQuantities[plant.id] ?? 1} onChange={event => setSellQuantities(current => ({ ...current, [plant.id]: event.target.value }))} /></label><Button size="small" onClick={() => sellStock(plant)}>Sell stock</Button></div>
          </Paper>
        }) : <EmptyState icon={<ShoppingBag size={20} />} title="Nothing to sell yet" description="Harvest crops in the Garden tab and they will appear here." size="compact" />}
        <p className="building-note">Prices use sample base values and a local preview market. The 50–200% range and hourly update cadence follow the current design; crop values and price behaviour still need balancing.</p>
      </div>
    )
  }

  return (
    <div className="building-stack">
      <SectionHeading title="Garden plots" detail="Choose a crop for an empty plot, watch its growth timer and harvest it when ready." />
      <div className="garden-plant-catalogue">
        {demoPlants.map(plant => <button type="button" key={plant.id} className={selectedPlantId === plant.id ? 'garden-plant-card is-selected' : 'garden-plant-card'} onClick={() => setSelectedPlantId(plant.id)}>
          <span className="garden-plant-icon"><PlantArt plant={plant} stage="mature" size={78}/></span><strong>{plant.name}</strong><small>{plant.rewardType}</small><span>{plant.growthSeconds}s sample growth</span>
        </button>)}
      </div>
      <Paper tone="soft" className="garden-selected-plant">
        <PlantArt plant={selectedPlant} stage="mature" size={110}/><span className="building-eyebrow">SELECTED CROP</span><h3 className="font-accent">{selectedPlant.name}</h3>
        <p>{selectedPlant.description}</p><small>Example yield: {selectedPlant.yield} · Reward type: {selectedPlant.rewardType} · Base value: {selectedPlant.baseValue}</small>
      </Paper>
      <div className="garden-plots">
        {plots.map(plot => {
          const plant = demoPlants.find(item => item.id === plot.plantId)
          const ready = plant && now >= plot.readyAt
          return <Paper tone="soft" className="garden-plot" key={plot.id}>
            <span className="garden-plot__icon">{plant ? <PlantArt plant={plant} stage={plantStage(plant,plot.readyAt,now)} size={88}/> : <Sprout size={36}/>}</span><strong>Plot {plot.id}</strong>
            <span>{plant?.name ?? 'Empty plot'}</span>
            {plant ? <><small>{ready ? 'Ready to harvest' : 'Growing · ' + formatRemaining(plot.readyAt - now)}</small>
              {ready ? <Button size="small" onClick={() => harvest(plot)}>Harvest · +{plant.yield}</Button> : <ProgressBar value={plant.growthSeconds * 1000 - Math.max(0, plot.readyAt - now)} max={plant.growthSeconds * 1000} />}
            </> : <>
              <label className="building-field">Choose crop<select value={selections[plot.id]} onChange={event => setSelections(current => ({ ...current, [plot.id]: event.target.value }))}>{demoPlants.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
              <Button size="small" onClick={() => plantSeed(plot.id)}>Plant crop</Button>
            </>}
          </Paper>
        })}
      </div>
      <p className="building-note">Crop names, yields, base values, growth durations and plot count are example data because the final crop list and growth rules remain open.</p>
    </div>
  )
}

function Harbour({ tab }) {
  const addToast = useToast()
  const { now, readNow } = usePlaygroundClock()
  const [selectedStage, setSelectedStage] = useState(1)
  const { state: gameState, dispatch } = useGame()
  const maxUnlockedStage = gameState.campaign.maxUnlockedStage
  const clearedStages = gameState.campaign.clearedStages
  const activeTeamIds = gameState.teams.presets[gameState.teams.activePresetId] ?? []
  const activeTeam = activeTeamIds.filter(id => id && gameState.heroes.ownedHeroIds.includes(id))
  const [selectedExpeditionId, setSelectedExpeditionId] = useState(demoHarbourActivities.expeditions[0].id)
  const [assignedHeroes, setAssignedHeroes] = useState(() => ['tessa', 'corin'].filter(id => gameState.heroes.ownedHeroIds.includes(id)))
  const [activeExpeditions, setActiveExpeditions] = useState([])
  const [activeOperations, setActiveOperations] = useState([])
  const [tower, setTower] = useState('Verdant')
  const [eventId, setEventId] = useState(demoHarbourActivities.events[0].id)
  const [eventProgress, setEventProgress] = useState(Object.fromEntries(demoHarbourActivities.events.map(event => [event.id, event.progress])))
  const ownedHeroes = demoHeroes.filter(hero => gameState.heroes.ownedHeroIds.includes(hero.id))
  const [depth, setDepth] = useState(1)
  const [bestDepth, setBestDepth] = useState(1)
  const [battleOpen, setBattleOpen] = useState(false)
  const [rewardReveal,setRewardReveal] = useState(null)


  function formatRemaining(milliseconds) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000))
    const minutes = Math.floor(seconds / 60)
    return minutes ? minutes + 'm ' + String(seconds % 60).padStart(2, '0') + 's' : seconds + 's'
  }

  function toggleAssignedHero(heroId) {
    setAssignedHeroes(current => current.includes(heroId)
      ? current.filter(id => id !== heroId)
      : current.length < 5 ? [...current, heroId] : current)
  }

  function dispatchExpedition() {
    const expedition = demoHarbourActivities.expeditions.find(item => item.id === selectedExpeditionId)
    if (!expedition || !assignedHeroes.length) return
    const dispatched = {
      id: readNow(),
      expeditionId: expedition.id,
      name: expedition.name,
      heroIds: [...assignedHeroes],
      readyAt: readNow() + expedition.durationSeconds * 1000,
      rewardPreview: expedition.rewardPreview,
      rewards: expedition.rewards,
      bonus: expedition.bonus,
    }
    setActiveExpeditions(current => [...current, dispatched])
    setAssignedHeroes([])
    addToast({ title: 'Expedition dispatched', description: dispatched.name + ' departed with ' + dispatched.heroIds.length + ' hero(es).' })
  }

  function claimExpedition(expedition) {
    if (now < expedition.readyAt) return
    setActiveExpeditions(current => current.filter(item => item.id !== expedition.id))
    setRewardReveal({name:expedition.name,rewards:resolveExpeditionRewardPreview(expedition),note:expedition.rewardPreview})
  }

  function acceptOperation(operation) {
    const accepted = { ...operation, instanceId: readNow(), readyAt: readNow() + operation.durationSeconds * 1000 }
    setActiveOperations(current => [...current, accepted])
    addToast({ title: 'Operation accepted', description: operation.name + ' has been added to your active operations.' })
  }

  function claimOperation(operation) {
    if (now < operation.readyAt) return
    setActiveOperations(current => current.filter(item => item.instanceId !== operation.instanceId))
    addToast({ title: 'Operation completed', description: operation.name + ' is ready to claim. Reward values remain illustrative.' })
  }

  if (tab === 'Missions') {
    return (
      <div className="building-stack">
        <SectionHeading title="Harbour operations" detail="Accept short field operations and collect their example rewards." />
        <div className="expedition-list">{demoHarbourActivities.operations.map(operation => (
          <Paper tone="soft" className="expedition-card" key={operation.id}>
            <div><strong>{operation.name}</strong><small>{operation.description}</small><span className="building-note">Example duration: {operation.durationSeconds}s · {operation.rewardPreview}</span></div>
            <Button size="small" onClick={() => acceptOperation(operation)}>Accept</Button>
          </Paper>
        ))}</div>
        <SectionHeading title="Active operations" detail="Local timers continue while the Harbour interface remains open." />
        {activeOperations.length ? activeOperations.map(operation => {
          const ready = now >= operation.readyAt
          return <Paper tone="soft" className="active-activity-row" key={operation.instanceId}>
            <div><strong>{operation.name}</strong><small>{ready ? 'Ready to claim' : 'In progress · ' + formatRemaining(operation.readyAt - now)}</small></div>
            <Button size="small" disabled={!ready} onClick={() => claimOperation(operation)}>Claim</Button>
          </Paper>
        }) : <EmptyState icon={<ScrollText size={20} />} title="No active operations" description="Accept an operation above to begin." size="compact" />}
      </div>
    )
  }

  if (tab === 'Expeditions') {
    const expedition = demoHarbourActivities.expeditions.find(item => item.id === selectedExpeditionId) ?? demoHarbourActivities.expeditions[0]
    return (
      <div className="building-stack">
        <SectionHeading title="Expedition board" detail="Choose a destination and assign up to five heroes. Durations and rewards are sample values." />
        <div className="expedition-list">{demoHarbourActivities.expeditions.map(item => (
          <button type="button" className={selectedExpeditionId === item.id ? 'expedition-choice is-selected' : 'expedition-choice'} key={item.id} onClick={() => setSelectedExpeditionId(item.id)}>
            <span className="building-eyebrow">{item.durationSeconds}s SAMPLE</span><strong>{item.name}</strong><small>{item.description}</small><RewardItems rewards={item.rewards} note={item.rewardPreview}/>
          </button>
        ))}</div>
        <Paper tone="ornate" className="expedition-assignment">
          <SectionHeading title="Assign expedition team" detail={assignedHeroes.length + ' / 5 selected'} />
          <div className="expedition-hero-list">{ownedHeroes.map(hero => (
            <label key={hero.id} className="expedition-hero-option">
              <input type="checkbox" checked={assignedHeroes.includes(hero.id)} onChange={() => toggleAssignedHero(hero.id)} disabled={!assignedHeroes.includes(hero.id) && assignedHeroes.length >= 5} />
              <span className={'hero-card__portrait aspect-' + hero.aspect.toLowerCase()}><Sprite name={'heroes:' + (hero.heroId ?? hero.id ?? hero.name.toLowerCase()) + '/' + (hero.heroId ?? hero.id ?? hero.name.toLowerCase()) + '_portrait'} size="100%" /></span>
              <span><strong>{hero.name}</strong><small>{hero.aspect} · {hero.rank} Rank</small></span>
            </label>
          ))}</div>
          <div className="expedition-selected-summary"><span><strong>{expedition.name}</strong><small>{expedition.durationSeconds}s example duration · {expedition.rewardPreview}</small></span><Button disabled={!assignedHeroes.length} onClick={dispatchExpedition}>Dispatch {assignedHeroes.length} hero(es)</Button></div>
        </Paper>
        <SectionHeading title="Active expeditions" detail="Claim each return when its local countdown finishes." />
        {rewardReveal && <Modal isOpen onClose={()=>setRewardReveal(null)} title="Expedition returned" eyebrow="HARBOUR" accent="var(--building-harbour)" size="compact"><div className="expedition-reward-reveal"><Sprite name="interface_rewards:chest_silver" size={146}/><h3 className="font-accent">{rewardReveal.name}</h3><SectionHeading title="Guaranteed rewards"/><RewardItems rewards={rewardReveal.rewards.guaranteed} note={rewardReveal.note}/><SectionHeading title="Bonus materials"/>{rewardReveal.rewards.configured ? rewardReveal.rewards.bonus.length ? <RewardItems rewards={rewardReveal.rewards.bonus}/> : <p>No bonus this expedition.</p> : <p className="building-note">One shared bonus roll per expedition. Chance and material amounts are not yet authored.</p>}<p className="building-note">Reward illustration only. Final quantities and resource delivery are not connected.</p><Button onClick={()=>setRewardReveal(null)}>Continue</Button></div></Modal>}
        {activeExpeditions.length ? activeExpeditions.map(item => {
          const ready = now >= item.readyAt
          return <Paper tone="soft" className="active-activity-row" key={item.id}>
            <div><strong><Sprite name="interface_rewards:chest_silver" size={28}/> {item.name}</strong><small>{item.heroIds.map(id => demoHeroes.find(hero => hero.id === id)?.name).join(', ')}</small><small>{ready ? 'Ready to claim' : 'Returning in ' + formatRemaining(item.readyAt - now)}</small></div>
            <Button size="small" disabled={!ready} onClick={() => claimExpedition(item)}>Claim</Button>
          </Paper>
        }) : <EmptyState icon={<Compass size={20} />} title="No active expeditions" description="Choose a destination and dispatch a team to get started." size="compact" />}
      </div>
    )
  }

  if (tab === 'Endless Descent') {
    return (
      <div className="building-stack">
        <SectionHeading title="The Endless Descent" detail="A permanent, repeatable depth challenge. Each depth is intended to be more difficult than the last." />
        <div className="building-stat-grid"><StatCard label="Current depth" value={depth} icon={<ArrowUpRight size={16} />} /><StatCard label="Best depth" value={bestDepth} icon={<Crown size={16} />} /></div>
        <Paper tone="raised" className="descent-preview">
          <span className="building-eyebrow">CURRENT CHALLENGE</span><h3 className="font-accent">Depth {depth}</h3>
          <p>Prepare your current five-hero team for the next encounter. Enemy scaling and reward checkpoints remain to be designed.</p>
          <Button onClick={() => { setDepth(value => value + 1); setBestDepth(value => Math.max(value, depth + 1)); addToast({ title: 'Depth preview advanced', description: 'You reached Depth ' + (depth + 1) + ' in the local preview.' }) }}>Preview next depth</Button>
        </Paper>
        <p className="building-note">This only advances the depth counter. Combat, defeat rules, retry behaviour and reward checkpoints are not connected.</p>
      </div>
    )
  }

  if (tab === 'Aspect Towers') {
    const towerHeroes = demoHeroes.filter(hero => hero.aspect === tower)
    const schedule = demoHarbourActivities.towers.find(item => item.aspect === tower)
    return (
      <div className="building-stack">
        <SectionHeading title="Aspect Towers" detail="Only heroes matching the tower's Aspect may enter. One tower is featured per weekday; all five open on weekends." />
        <SegmentedControl value={tower} onChange={setTower} options={demoHarbourActivities.towers.map(item => item.aspect)} />
        <Paper tone="soft" className="tower-preview" data-aspect={tower.toLowerCase()} style={{'--tower-art':`url(${getSpriteUrl('background','hero-preview/'+tower.toLowerCase())})`}}>
          <span className="building-eyebrow"><Sprite name={"aspects:"+tower} size={38}/> {tower.toUpperCase()} TOWER</span><h3 className="font-accent">Trial of {tower}</h3>
          <p>{schedule.day} rotation · Weekend availability: all towers</p>
          <div className="tower-hero-grid">{towerHeroes.map(hero => <span key={hero.id} className="tower-hero-chip"><span className={'hero-card__portrait aspect-' + hero.aspect.toLowerCase()}><Sprite name={'heroes:' + (hero.heroId ?? hero.id ?? hero.name.toLowerCase()) + '/' + (hero.heroId ?? hero.id ?? hero.name.toLowerCase()) + '_portrait'} size="100%" /></span><strong>{hero.name}</strong><small>{hero.rank} Rank</small></span>)}</div>
          <Button onClick={() => addToast({ title: tower + ' Tower selected', description: 'Only these five ' + tower + ' heroes are eligible for this tower preview.' })}>Preview eligible team</Button>
        </Paper>
        <div className="tower-week-schedule">{demoHarbourActivities.towers.map(item => <div key={item.aspect} data-aspect={item.aspect.toLowerCase()}><Sprite name={"aspects:"+item.aspect} size={30}/><span>{item.day.slice(0, 3)}</span><strong>{item.aspect}</strong></div>)}<div><span>Sat / Sun</span><strong>All towers</strong></div></div>
        <p className="building-note">Floor structure, weekly reset behaviour, attempt limits and rewards remain open design decisions.</p>
      </div>
    )
  }

  if (tab === 'Events') {
    const event = demoHarbourActivities.events.find(item => item.id === eventId) ?? demoHarbourActivities.events[0]
    const progress = eventProgress[event.id] ?? 0
    return (
      <div className="building-stack">
        <SectionHeading title="Sanctuary events" detail="Limited-time activities and event stories. These are sample event cards, not live scheduled events." />
        <SegmentedControl value={eventId} onChange={setEventId} options={demoHarbourActivities.events.map(item => ({ value: item.id, label: item.name }))} />
        <Paper tone="soft" className="event-preview">
          <span className="building-eyebrow"><Sprite name="interface_rewards:calendar" size={30}/> EVENT PREVIEW</span><h3 className="font-accent">{event.name}</h3><p>{event.description}</p>
          <div className="event-progress-heading"><span>Milestone progress</span><strong>{progress} / {event.milestones}</strong></div>
          <ProgressBar value={progress} max={event.milestones} />
          <p className="building-note">Reward preview: {event.rewardPreview}</p>
          <Button size="small" disabled={progress >= event.milestones} onClick={() => { setEventProgress(current => ({ ...current, [event.id]: Math.min(event.milestones, progress + 1) })); addToast({ title: 'Event progress advanced', description: 'One illustrative milestone was added.' }) }}>Advance demo progress</Button>
        </Paper>
      </div>
    )
  }

  const idleCampaign = gameState.campaign.idle
  const idleElapsedMs = Math.max(0, now - idleCampaign.lastCollectedAt)
  const idleElapsedMinutes = Math.floor(idleElapsedMs / 60000)
  const pendingIdleAether = idleElapsedMinutes * idleCampaign.aetherPerMinute
  const idleRewardReady = idleElapsedMinutes >= 15
  const stageInfo = demoHarbourActivities.campaignStages.find(item => item.stage === selectedStage)
  const isBossStage = stageInfo.boss
  const canPreviewFormation = stageInfo.formationKnown
  if (battleOpen) {
    return <BattlePreview stage={stageInfo} teamIds={activeTeamIds.map(id => activeTeam.includes(id) ? id : null)} sandbox={battleOpen === "sandbox"} onExit={() => setBattleOpen(false)} onClear={() => {
      dispatch({ type: 'campaign/clear-stage', payload: selectedStage })
      setBattleOpen(false)
      addToast({ title: 'Stage cleared', description: 'Stage ' + selectedStage + ' was won in prototype combat.' })
    }} />
  }
  return (
    <div className="building-stack">
      <SectionHeading title="Campaign" detail="Chapter 1 · Ten authored stages · Wave counts shown where specified." />
      <section className="campaign-idle-section">
        <SectionHeading title="Offline campaign rewards" detail="Your campaign continues to gather Aether while you are away." />
        <Paper tone="soft" className="campaign-idle-card">
          <div className="campaign-idle-card__overview"><Sprite name="interface_rewards:chest_bronze" size={84} className="campaign-idle-card__chest"/>
            <span className="building-eyebrow">ONGOING CAMPAIGN</span>
            <h3 className="font-accent">Chapter {idleCampaign.chapter}</h3>
            <p>Currently idling in Chapter {idleCampaign.chapter}, earning <strong>{idleCampaign.aetherPerMinute.toLocaleString()} Aether / minute</strong>.</p>
          </div>
          <div className="campaign-idle-card__footer">
            <div className="campaign-idle-card__amount">
              <span>Uncollected Aether</span>
              <RewardItems rewards={[{id:"aether",amount:pendingIdleAether}]}/>
              <small>{idleElapsedMinutes} minute(s) accumulated</small>
            </div>
            {idleRewardReady ? (
              <Button onClick={() => {
                dispatch({ type: 'campaign/collect-idle', payload: { now } })
                addToast({ title: 'Campaign rewards collected', description: pendingIdleAether.toLocaleString() + ' Aether collected from Chapter ' + idleCampaign.chapter + '.' })
              }}>Collect</Button>
            ) : (
              <span className="campaign-idle-card__timer">Collect available in {formatRemaining(15 * 60 * 1000 - idleElapsedMs)}</span>
            )}
          </div>
        </Paper>
      </section>
      <div className="campaign-header" data-aspect={demoHarbourActivities.chapter.aspect.toLowerCase()}>
        <div><span className="building-eyebrow"><Sprite name={"aspects:"+demoHarbourActivities.chapter.aspect} size={26}/> CURRENT CHAPTER</span><h3 className="font-accent">Chapter 1 — The Quiet Outskirts</h3></div>
        <Badge>{clearedStages.length} / 10 cleared</Badge>
      </div>
      <div className="campaign-stages">{demoHarbourActivities.campaignStages.map(item => (
        <Button key={item.stage} size="small" variant={selectedStage === item.stage ? 'selected' : clearedStages.includes(item.stage) ? 'primary' : 'quiet'}
          disabled={item.stage > maxUnlockedStage} onClick={() => setSelectedStage(item.stage)}>
          {item.stage}{item.stage > maxUnlockedStage ? <Sprite name="interface_rewards:lock" size={18}/> : item.boss ? ' ★' : ''}
        </Button>
      ))}</div>
      <Paper tone="ornate" className="stage-preview" data-aspect={demoHarbourActivities.chapter.aspect.toLowerCase()}>
        <span className="building-eyebrow">CHAPTER 1 · STAGE {selectedStage}{isBossStage ? ' · BOSS STAGE' : ''}</span>
        <h3 className="font-accent">{isBossStage ? 'A Guardian at the Threshold' : 'Sanctuary Outskirts'}</h3>
        <p>{stageInfo.waves ? stageInfo.waves + ' waves · ' : 'Wave count not yet specified · '}{canPreviewFormation ? stageInfo.enemiesPerWave + ' enemies per wave' : 'Enemy formation not yet specified'}</p>
        <div className="stage-wave-preview">{stageInfo.waves ? Array.from({ length: stageInfo.waves }, (_, waveIndex) => (
          <div className="stage-wave" key={waveIndex}><span>WAVE {waveIndex + 1}</span>
            {canPreviewFormation ? <div className="stage-enemy-row">{Array.from({ length: stageInfo.enemiesPerWave }, (_, enemyIndex) => <span className={isBossStage && waveIndex === stageInfo.waves - 1 && enemyIndex === 0 ? 'stage-enemy is-boss' : 'stage-enemy'} key={enemyIndex}>{isBossStage && waveIndex === stageInfo.waves - 1 && enemyIndex === 0 ? 'Boss' : 'Enemy'}</span>)}</div> : <small>Formation to be authored</small>}
          </div>
        )) : <EmptyState icon={<CircleHelp size={18} />} title="Wave structure to be authored" description="The enemy count and number of waves for Stages 9–10 are still undecided." size="compact" />}</div>
        <div className="stage-rewards"><span><Sprite name={"interface_rewards:chest_"+(isBossStage?"gold":"silver")} size={36}/> Reward preview</span><RewardItems rewards={[{id:"aether"},{id:"experience-wisp"},{id:"faint-verdant-shard"}]} note="Illustrative reward types; quantities TBD."/></div>
        <Button disabled={!canPreviewFormation || selectedStage > maxUnlockedStage || clearedStages.includes(selectedStage) || activeTeam.length === 0} onClick={() => setBattleOpen('campaign')}>{clearedStages.includes(selectedStage) ? 'Stage cleared' : !canPreviewFormation ? 'Formation not authored' : activeTeam.length === 0 ? 'Assign a team in Hero Hall' : 'Enter battle'}</Button>
        <Button variant="quiet" disabled={activeTeam.length === 0} onClick={() => setBattleOpen('sandbox')}>5-enemy combat sandbox</Button>
      </Paper>
      <p className="building-note">Stages 1–8 follow the documented enemy ramp. Stages 9–10 have no finalized enemy counts; Stage 10 remains a Boss Stage. Rewards are examples, not final values. Combat runs with temporary roster opponents and base stats; the sandbox never advances campaign progress.</p>
    </div>
  )
}

function Lighthouse({ tab }) {
  return <div className="building-stack"><SectionHeading title={tab==='Records'?'Beacon records':'The quiet beacon'} detail="The Lighthouse is separate from the Harbour and has a later, distinct purpose."/><Paper tone="soft" className="lighthouse-preview"><span className="lighthouse-preview__icon"><Lightbulb size={38}/></span><h3 className="font-accent">A light beyond the mist</h3><p>The beacon watches the coast, but its deeper function has not yet been revealed. It is intentionally reserved for a future system.</p><BadgeLike label="Future building content"/></Paper></div>
}

function BadgeLike({label}) { return <span className="building-badge">{label}</span> }

function archiveArtwork(category, entry) {
  if (!entry.discovered) return 'interface_rewards:lock'
  switch (category) {
    case 'Heroes': return 'heroes:'+entry.id+'/'+entry.id+'_portrait'
    case 'Enemies': return 'enemies:'+enemySpriteKey(entry,'portrait')
    case 'Buildings': return 'buildings:'+entry.id
    case 'Aspects': return 'aspects:'+entry.name
    case 'Statuses': return 'status-icons:'+entry.name
    case 'Materials': return entry.sprite ?? 'resources:'+entry.id.replace(/^material-/,'')
    case 'Equipment': return 'slots:slot-'+entry.metadata.split(' · ')[0].toLowerCase()
    case 'Companions': return 'companions:'+entry.aspect?.toLowerCase()+'_circle'
    default: return null
  }
}
function ArchiveArt({category,entry,size=42}) {
  const sprite = category === 'Enemies' && entry.discovered && size >= 128 ? 'enemies:'+enemySpriteKey(entry,'full') : archiveArtwork(category,entry)
  if (!sprite) return <BookOpen size={size}/>
  const [group,key] = sprite.split(':')
  return getSpriteUrl(group,key) ? <Sprite name={sprite} size={size}/> : <BookOpen size={size}/>
}
function Archive({ tab }) {
  const {state:gameState} = useGame()
  const [category, setCategory] = useState('Heroes')
  const [filterMode, setFilterMode] = useState('All')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState('tessa')
  const allowedCategories = tab === 'Reference'
    ? ['Aspects', 'Statuses', 'Materials']
    : ['Heroes', 'Enemies', 'Equipment', 'Companions', 'Aspects', 'Statuses', 'Materials', 'Buildings']

  const activeCategory = allowedCategories.includes(category) ? category : allowedCategories[0]

  const categories = {
    Heroes: demoHeroes.map(hero => ({
      id: hero.id,
      aspect: hero.aspect,
      name: hero.name + ' — ' + hero.title,
      description: hero.role,
      metadata: hero.aspect + ' · ' + hero.rank + ' Rank · ' + hero.primary,
      details: 'Power ' + hero.power + ' · Magic ' + hero.magic + ' · Focus ' + hero.focus + ' · Health ' + hero.health + ' · Defence ' + hero.defence + ' · Speed ' + hero.speed,
      skills: hero.basicSkill.name + ' · ' + hero.ultimateSkill.name,
      discovered: tab !== 'Discoveries' || gameState.heroes.ownedHeroIds.includes(hero.id),
    })),
    Enemies: enemyRoster.map(enemy => ({...enemy, description: enemy.role, metadata: enemy.aspect+' · '+enemy.classification, details: 'Power '+enemy.power+' · Magic '+enemy.magic+' · Focus '+enemy.focus+' · Health '+enemy.health+' · Defence '+enemy.defence+' · Speed '+enemy.speed, skills: [enemy.skills.basic?.name, enemy.skills.ultimate?.name, enemy.passive?.name].filter(Boolean).join(' · '), discovered: tab !== 'Discoveries'})),
    Equipment: demoEquipment.map(item => ({
      id: item.id,
      name: item.name,
      description: item.description,
      metadata: item.slot + ' · ' + item.rarity + ' · Level ' + item.level,
      details: item.mainStat + ' +' + item.mainValue + ' · ' + item.secondary.map(stat => stat.stat + ' +' + stat.value).join(' · '),
      discovered: true,
    })),
    Companions: demoCompanions.map(companion=>({...companion,metadata:companion.aspect+' · '+companion.role,discovered:tab!=='Discoveries'})),
    Aspects: demoArchiveEntries.aspects,
    Statuses: demoArchiveEntries.statuses,
    Materials: resources.map(resource=>({id:'material-'+resource.id,name:resource.name,description:resource.description,metadata:resource.category,details:[resource.sources && 'Sources: '+resource.sources,resource.uses && 'Uses: '+resource.uses].filter(Boolean).join(' · '),sprite:resource.sprite,discovered:true})),
    Buildings: buildings.map(building => ({
      id: building.id,
      name: building.name,
      description: building.description,
      metadata: building.unlocked ? 'Sanctuary building · Available in this preview' : 'Sanctuary building · Locked in this preview',
      details: building.unlock + ' unlock phase',
      discovered: true,
    })),
  }

  const entries = (categories[activeCategory] ?? []).filter(entry =>
    (filterMode === 'All' || (filterMode === 'Discovered' ? entry.discovered : !entry.discovered)) &&
    (entry.discovered ? entry.name + ' ' + (entry.metadata ?? '') : 'Undiscovered entry').toLowerCase().includes(query.toLowerCase())
  )
  const selectedEntry = entries.find(entry => entry.id === selectedId) ?? entries[0]
  const detail = tab === 'Discoveries'
    ? 'Browse recorded entries and silhouettes that have not yet been discovered.'
    : tab === 'Reference'
      ? 'A quick reference for Aspects, status effects and important materials.'
      : 'An informative catalogue of the sanctuary and the world beyond it.'

  return (
    <div className="building-stack">
      <SectionHeading title={tab === 'Discoveries' ? 'Discoveries' : tab === 'Reference' ? 'Field reference' : 'World catalogue'} detail={detail} />
      <div className="archive-toolbar">
        <SegmentedControl value={activeCategory} onChange={setCategory} options={allowedCategories} size="small" />
        {tab === 'Discoveries' && <SegmentedControl value={filterMode} onChange={setFilterMode} options={['All', 'Discovered', 'Undiscovered']} size="small" />}
      </div>
      <label className="building-search"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={'Search ' + activeCategory.toLowerCase()} /></label>
      <div className="archive-layout">
        <div className="archive-list">
          {entries.length ? entries.map(entry => (
            <button type="button" className={selectedEntry?.id === entry.id ? 'archive-entry is-selected' : 'archive-entry'} key={entry.id} onClick={() => setSelectedId(entry.id)}>
              <span className="archive-entry__icon"><ArchiveArt entry={entry} category={activeCategory} size={38}/></span>
              <span><strong>{entry.discovered ? entry.name : "Undiscovered entry"}</strong><small>{entry.discovered ? entry.metadata : "Unknown"}</small></span>
              <Badge variant={entry.discovered ? 'neutral' : 'gold'}>{entry.discovered ? 'Recorded' : 'Unknown'}</Badge>
            </button>
          )) : <EmptyState icon={<Search size={18} />} title="No entries found" description="Try another search or category filter." size="compact" />}
        </div>
        {selectedEntry && <Paper tone="soft" className="archive-detail" data-aspect={selectedEntry.discovered?(selectedEntry.aspect??(activeCategory==="Aspects"?selectedEntry.name:undefined))?.toLowerCase():undefined}>
          <div className="archive-detail__header">
            <span className="building-eyebrow">{activeCategory.toUpperCase()}</span>
            <Badge variant={selectedEntry.discovered ? 'neutral' : 'gold'}>{selectedEntry.discovered ? 'Recorded' : 'Undiscovered'}</Badge>
          </div>
          <div className="archive-detail__art"><ArchiveArt entry={selectedEntry} category={activeCategory} size={128}/></div><h3 className="font-accent">{selectedEntry.discovered ? selectedEntry.name : 'Undiscovered silhouette'}</h3>
          <p>{selectedEntry.discovered ? selectedEntry.description : "Discover this entry to reveal its information."}</p>
          {selectedEntry.discovered && selectedEntry.metadata && <small>{selectedEntry.metadata}</small>}
          {selectedEntry.discovered && selectedEntry.details && <div className="archive-detail__facts">{selectedEntry.details}</div>}
          {selectedEntry.discovered && selectedEntry.skills && <div className="archive-detail__facts"><strong>Skills</strong>{selectedEntry.skills}</div>}
          {!selectedEntry.discovered && <p className="building-note">This entry will reveal its full details when the player discovers it in the game.</p>}
        </Paper>}
      </div>
      <p className="building-note">The Archive is an information-first compendium. Unknown enemy and companion entries are generic silhouettes, not invented content.</p>
    </div>
  )
}

function Alchemy({ tab }) {
  const addToast = useToast()
  const { now, readNow } = usePlaygroundClock()
  const [productionStartedAt, setProductionStartedAt] = useState(readNow)
  const [selectedOutputId, setSelectedOutputId] = useState('experience-wisp')
  const [stored, setStored] = useState({})
  const [selectedRecipeId, setSelectedRecipeId] = useState(demoAlchemyData.recipes[0].id)
  const selectedOutput = demoAlchemyData.outputs.find(item => item.id === selectedOutputId) ?? demoAlchemyData.outputs[0]
  const selectedRecipe = demoAlchemyData.recipes.find(item => item.id === selectedRecipeId) ?? demoAlchemyData.recipes[0]
  const rateMilliseconds = selectedOutput.rateSeconds * 1000
  const elapsed = Math.max(0, now - productionStartedAt)
  const produced = productionStartedAt ? Math.floor(elapsed / rateMilliseconds) : 0
  const nextUnitProgress = productionStartedAt ? (elapsed % rateMilliseconds) / rateMilliseconds * 100 : 0
  const nextUnitRemaining = productionStartedAt ? rateMilliseconds - (elapsed % rateMilliseconds) : rateMilliseconds



  function formatDuration(milliseconds) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000))
    const minutes = Math.floor(seconds / 60)
    return minutes ? minutes + 'm ' + String(seconds % 60).padStart(2, '0') + 's' : seconds + 's'
  }

  function selectOutput(nextId) {
    if (nextId === selectedOutputId) return
    if (produced > 0) setStored(current => ({ ...current, [selectedOutputId]: (current[selectedOutputId] ?? 0) + produced }))
    setSelectedOutputId(nextId)
    setProductionStartedAt(now)
  }

  function collectProduction() {
    if (!produced) return
    setStored(current => ({ ...current, [selectedOutputId]: (current[selectedOutputId] ?? 0) + produced }))
    setProductionStartedAt(now)
    addToast({ title: 'Production collected', description: produced + ' ' + selectedOutput.name + ' added to your local storage.' })
  }

  if (tab === 'Conversion') {
    return (
      <div className="building-stack">
        <SectionHeading title="Transmutation recipes" detail="The Laboratory will convert resource materials, not craft potions. Recipe inputs and outputs are still being designed." />
        <div className="alchemy-recipe-list">{demoAlchemyData.recipes.map(recipe => (
          <button type="button" className={selectedRecipeId === recipe.id ? 'alchemy-recipe is-selected' : 'alchemy-recipe'} key={recipe.id} onClick={() => setSelectedRecipeId(recipe.id)}>
            <span className="building-eyebrow">RECIPE FAMILY</span><strong>{recipe.name}</strong><small>{recipe.description}</small><Badge>{recipe.status}</Badge>
          </button>
        ))}</div>
        <Paper tone="soft" className="alchemy-recipe-detail">
          <span className="building-eyebrow">RECIPE DETAILS</span><h3 className="font-accent">{selectedRecipe.name}</h3>
          <p>{selectedRecipe.description}</p>
          <div className="alchemy-recipe-io"><div><small>INPUTS</small><strong>{selectedRecipe.inputs}</strong></div><span>→</span><div><small>OUTPUT</small><strong>{selectedRecipe.output}</strong></div></div>
          <Button disabled>Recipe not yet defined</Button>
        </Paper>
        <p className="building-note">No recipe costs or conversion ratios are invented here. This screen establishes the recipe browsing structure only.</p>
      </div>
    )
  }

  return (
    <div className="building-stack">
      <SectionHeading title="Passive production" detail="Choose one unlocked material or resource. Only the selected output accumulates at its own rate." />
      <div className="alchemy-output-grid">{demoAlchemyData.outputs.map(output => (
        <button type="button" key={output.id} disabled={!output.unlocked}
          className={selectedOutputId === output.id ? 'alchemy-output is-selected' : 'alchemy-output'}
          onClick={() => selectOutput(output.id)}>
          <span className="alchemy-output__icon"><Sprite name={'resources:'+output.id} size={46} /></span>
          <strong>{output.name}</strong><small>{output.unlocked ? output.rateLabel : 'Unlock later'}</small>
          <Badge variant={output.unlocked ? 'neutral' : 'gold'}>{output.unlocked ? 'Available' : 'Locked'}</Badge>
          <span className="alchemy-output__stored">Stored: {(stored[output.id] ?? 0).toLocaleString()}</span>
        </button>
      ))}</div>
      <Paper tone="raised" className="alchemy-production-panel">
        <div className="hero-selected-panel__header"><div><span className="building-eyebrow">CURRENT PRODUCTION TARGET</span><h3 className="font-accent">{selectedOutput.name}</h3></div><Badge variant="gold">Active</Badge></div>
        <p>{selectedOutput.description}</p>
        <div className="alchemy-production-panel__rate"><span>{selectedOutput.rateLabel}</span><strong>{produced.toLocaleString()} ready to collect</strong></div>
        <ProgressBar value={nextUnitProgress} max={100} />
        <small>Next unit in {formatDuration(nextUnitRemaining)}</small>
        <Button disabled={!produced} onClick={collectProduction}>Collect {produced} {selectedOutput.name}</Button>
      </Paper>
      <div className="building-stat-grid">{demoAlchemyData.outputs.filter(output => output.unlocked).map(output => <StatCard key={output.id} label={output.name} value={(stored[output.id] ?? 0).toLocaleString()} icon={<Sprite name={'resources:'+output.id} size={24}/>} />)}</div>
      <p className="building-note">Production rates shown here are example values for the local prototype. Actual rates, unlock conditions, storage behaviour and offline accumulation rules remain undecided.</p>
    </div>
  )
}

function Spirits({ tab }) {
  const addToast = useToast()
  const { state: gameState } = useGame()
  const [ownedIds, setOwnedIds] = useState(() => gameState.playground.scenario === 'fresh' ? [] : ['mossling', 'tidekit'])
  const [selectedId, setSelectedId] = useState('mossling')
  const [selectedAspect, setSelectedAspect] = useState('Verdant')
  const [feedSpent, setFeedSpent] = useState(0)
  const feed = Math.max(0, gameState.resources.companionFeed - feedSpent)
  const [levels, setLevels] = useState(() => gameState.playground.scenario === 'fresh' ? {} : { mossling: 12, tidekit: 4, 'clockwork-mote': 1 })
  const selected = demoCompanions.find(companion => companion.id === selectedId) ?? demoCompanions[0]
  const hatchPreview = demoCompanions.find(companion => companion.aspect === selectedAspect)
  const owned = demoCompanions.filter(companion => ownedIds.includes(companion.id))

  function hatchCompanion() {
    if (!hatchPreview) return
    if (ownedIds.includes(hatchPreview.id)) {
      addToast({ title: 'Companion already discovered', description: 'Duplicate hatching and compensation rules have not been designed yet.' })
      return
    }
    setOwnedIds(current => [...current, hatchPreview.id])
    setSelectedId(hatchPreview.id)
    addToast({ title: 'New companion discovered', description: hatchPreview.name + ' joined your collection.' })
  }

  function levelUp() {
    if (feed < 25) return
    setFeedSpent(value => value + 25)
    setLevels(current => ({ ...current, [selectedId]: (current[selectedId] ?? 1) + 1 }))
    addToast({ title: selected.name + ' developed', description: 'Companion level increased by one in this preview.' })
  }

  if (tab === 'Hatching') {
    return (
      <div className="building-stack">
        <SectionHeading title="Discover a companion" detail="Choose an Aspect-aligned sample egg and preview the companion it contains. Hatch rates and duplicate rules remain undecided." />
        <SegmentedControl value={selectedAspect} onChange={setSelectedAspect} options={demoCompanions.map(companion => companion.aspect)} />
        {hatchPreview ? <Paper tone="raised" className="companion-hatch-preview" data-aspect={hatchPreview.aspect.toLowerCase()}>
          <span className={'companion-card__orb aspect-' + hatchPreview.aspect.toLowerCase()}><Sprite name={"companions:"+hatchPreview.aspect.toLowerCase()+"_full"} size="100%"/></span>
          <span className="building-eyebrow">{hatchPreview.aspect.toUpperCase()} COMPANION</span>
          <h3 className="font-accent">{hatchPreview.name}</h3>
          <p>{hatchPreview.description}</p>
          <Badge>{ownedIds.includes(hatchPreview.id) ? 'Already discovered' : 'New discovery preview'}</Badge>
          <Button disabled={ownedIds.includes(hatchPreview.id)} onClick={hatchCompanion}>{ownedIds.includes(hatchPreview.id) ? 'Already in collection' : 'Hatch sample companion'}</Button>
        </Paper> : <EmptyState title="No sample egg defined" description="This Aspect's companion concepts have not been added to the prototype yet." />}
        <p className="building-note">This is a deterministic preview, not a random summon. Egg items, hatch chances, resource costs and duplicate compensation are not yet designed.</p>
      </div>
    )
  }

  if (!owned.length) return <EmptyState title="No companions discovered" description="Visit Hatching to discover your first companion."/>

  if (tab === 'Development') {
    return (
      <div className="building-stack">
        <SectionHeading title="Companion development" detail="Companions can be developed with Companion Feed. They do not have hunger or maintenance timers." />
        <div className="companion-grid">{owned.map(companion => (
          <button type="button" key={companion.id} className={selectedId === companion.id ? 'companion-card is-selected' : 'companion-card'} onClick={() => setSelectedId(companion.id)}>
            <span className={'companion-card__orb aspect-' + companion.aspect.toLowerCase()}><Sprite name={"companions:"+companion.aspect.toLowerCase()+"_circle"} size="100%"/></span><strong>{companion.name}</strong><small>{companion.aspect} · Lv. {levels[companion.id] ?? 1}</small>
          </button>
        ))}</div>
        <Paper tone="soft" className="companion-development-panel" data-aspect={selected.aspect.toLowerCase()}>
          <div className="hero-selected-panel__header"><div><span className="building-eyebrow">{selected.aspect.toUpperCase()} · {selected.role.toUpperCase()}</span><h3 className="font-accent">{selected.name}</h3></div><Badge variant="gold">Lv. {levels[selected.id] ?? 1}</Badge></div>
          <div className="companion-showcase"><Sprite name={"companions:"+selected.aspect.toLowerCase()+"_full"} size={150}/><p>{selected.description}</p></div>
          <StatCard label="Companion Feed" value={feed.toLocaleString()} icon={<Sprite name="resources:companion-feed" size={26}/>} />
          <Button disabled={feed < 25} onClick={levelUp}>Preview level up · 25 Feed</Button>
          <div className="companion-abilities">
            <SectionHeading title="Abilities" detail="Ability management structure; final companion abilities are not designed yet." />
            {!selected.abilities.length && <span className="building-note">Ability details are not defined yet.</span>}{selected.abilities.map((ability,index) => <Paper tone="raised" key={ability.name} className="companion-ability-row"><span>{index+1}</span><div><strong>{ability.name}</strong><small>{ability.description}</small></div><Badge>Preview</Badge></Paper>)}
          </div>
        </Paper>
        <p className="building-note">Feed starts from saved inventory; preview spending and levels are session-local. Companion attributes, caps, abilities and upgrades remain open.</p>
      </div>
    )
  }

  return (
    <div className="building-stack">
      <SectionHeading title="Companion collection" detail={owned.length + ' discovered · select a companion to inspect its current profile.'} />
      {owned.length ? <div className="companion-grid">{owned.map(companion => (
        <button type="button" key={companion.id} className={selectedId === companion.id ? 'companion-card is-selected' : 'companion-card'} onClick={() => setSelectedId(companion.id)}>
          <span className={'companion-card__orb aspect-' + companion.aspect.toLowerCase()}><Sprite name={"companions:"+companion.aspect.toLowerCase()+"_circle"} size="100%"/></span><strong>{companion.name}</strong><small>{companion.aspect} · Lv. {levels[companion.id] ?? 1}</small>
        </button>
      ))}</div> : <EmptyState icon={<PawPrint size={20} />} title="No companions discovered" description="Visit the Hatching section to discover your first companion." />}
      <Paper tone="soft" className="companion-development-panel" data-aspect={selected.aspect.toLowerCase()}>
        <span className="building-eyebrow">SELECTED COMPANION</span><div className="companion-profile-heading"><span className={'companion-card__orb aspect-' + selected.aspect.toLowerCase()}><Sprite name={"companions:"+selected.aspect.toLowerCase()+"_portrait"} size="100%"/></span><div><h3 className="font-accent">{selected.name}</h3><small>{selected.aspect} · {selected.role}</small></div></div>
        <div className="companion-showcase"><Sprite name={"companions:"+selected.aspect.toLowerCase()+"_full"} size={150}/><p>{selected.description}</p></div>
        <StatCard label="Current level" value={levels[selected.id] ?? 1} icon={<Sparkles size={16} />} />
        <p className="building-note">Companions are collection and development units. No hunger or upkeep mechanic is planned.</p>
      </Paper>
    </div>
  )
}

function Shrine({ tab }) {
  const addToast = useToast()
  const { state: gameState } = useGame()
  const [shardsDelta, setShardsDelta] = useState(0)
  const [sigilsDelta, setSigilsDelta] = useState(0)
  const shards = Math.max(0, gameState.resources.heroShard + shardsDelta)
  const sigils = Math.max(0, gameState.resources.remembranceSigil + sigilsDelta)
  const [quantity, setQuantity] = useState(10)
  const [heroId, setHeroId] = useState(demoHeroes[0].id)
  const [shardBalances, setShardBalances] = useState({})
  const selectedHero = demoHeroes.find(hero => hero.id === heroId) ?? demoHeroes[0]
  const sampleConversionRate = 10
  const sampleShopCost = 5
  const convertedSigils = Math.floor(quantity / sampleConversionRate)

  if (tab === 'Shard Shop') {
    return (
      <div className="building-stack">
        <SectionHeading title="Selected-hero shard shop" detail="Choose a hero and exchange Remembrance Sigils for their Hero Shards." />
        <label className="building-field">Choose hero<select value={heroId} onChange={event => setHeroId(event.target.value)}>{demoHeroes.map(hero => <option key={hero.id} value={hero.id}>{hero.name} — {hero.title}</option>)}</select></label>
        <Paper tone="soft" className="shrine-hero-preview">
          <span className={'hero-card__portrait aspect-' + selectedHero.aspect.toLowerCase()}><Sprite name={'heroes:' + (selectedHero.heroId ?? selectedHero.id ?? selectedHero.name.toLowerCase()) + '/' + (selectedHero.heroId ?? selectedHero.id ?? selectedHero.name.toLowerCase()) + '_portrait'} size="100%" /></span>
          <div><strong>{selectedHero.name} — {selectedHero.title}</strong><small>{selectedHero.aspect} · {selectedHero.rank} Rank</small></div>
          <HeroFragment hero={selectedHero} amount={shardBalances[heroId] ?? 0} size={64}/>
        </Paper>
        <Paper tone="soft" className="shrine-exchange-card">
          <div className="building-stat-grid"><StatCard label="Remembrance Sigils" value={sigils} icon={<Sprite name="resources:remembrance-sigil" size={26}/>} /><StatCard label="Selected hero shards" value={shardBalances[heroId] ?? 0} icon={<Sparkles size={16} />} /></div>
          <p>Example shop offer: 10 {selectedHero.name} Shards for 5 Remembrance Sigils.</p>
          <Button disabled={sigils < sampleShopCost} onClick={() => {
            setSigilsDelta(value => value - sampleShopCost)
            setShardBalances(current => ({ ...current, [heroId]: (current[heroId] ?? 0) + 10 }))
            addToast({ title: 'Hero Shards purchased', description: '10 shards for ' + selectedHero.name + ' were added to this preview.' })
          }}>Purchase 10 shards · 5 Sigils</Button>
        </Paper>
        <p className="building-note">The shop price and exchange economy are illustrative placeholders. Final conversion ratios, shard prices and purchase limits remain undecided.</p>
      </div>
    )
  }

  return (
    <div className="building-stack">
      <SectionHeading title="Remembrance exchange" detail="Choose how many common Hero Shards to convert. The game never reserves shards automatically for Promotion." />
      <div className="building-stat-grid"><StatCard label="Common Hero Shards" value={shards} icon={<Gem size={16} />} /><StatCard label="Remembrance Sigils" value={sigils} icon={<Sprite name="resources:remembrance-sigil" size={26}/>} /></div>
      <Paper tone="soft" className="shrine-exchange-card">
        <label className="building-field">Shards to convert<input type="number" min="10" max={shards} step="1" value={quantity} onChange={event => setQuantity(Math.max(10, Math.min(shards, Number(event.target.value) || 10)))} /></label>
        <div className="shrine-conversion-preview"><strong>{quantity} Hero Shards</strong><span>→</span><strong>{convertedSigils} Remembrance Sigils</strong></div>
        <p>Example conversion rate: {sampleConversionRate} Hero Shards → 1 Remembrance Sigil.</p>
        <Button disabled={shards < quantity || quantity < sampleConversionRate} onClick={() => {
          const amount = Math.floor(quantity / sampleConversionRate) * sampleConversionRate
          const reward = amount / sampleConversionRate
          setShardsDelta(value => value - amount)
          setSigilsDelta(value => value + reward)
          setQuantity(Math.max(10, Math.min(shards - amount, 10)))
          addToast({ title: 'Hero Shards converted', description: amount + ' shards became ' + reward + ' Remembrance Sigils in this preview.' })
        }}>Confirm exchange</Button>
      </Paper>
      <p className="building-note">The conversion ratio is a placeholder. Balances start from saved inventory; preview exchanges are session-local until shard ownership and conversion rules are finalized.</p>
    </div>
  )
}

function BuildingWorkspace({ building, initialTab }) {
  const tabs = [...(tabDefinitions[building.id] ?? ['Overview']), 'Workspaces']
  const [activeTab,setActiveTab]=useState(() => initialTab ?? tabs[0])
  const title = building.name
  let content
  if (activeTab === 'Workspaces') {
    content = <WorkspaceAssignmentPanel building={building} />
  } else {
    switch(building.id) {
    case 'hero-hall': content=<HeroHall tab={activeTab}/>; break
    case 'summoning-hall': content=<SummoningHall tab={activeTab}/>; break
    case 'forge': content=<Forge tab={activeTab}/>; break
    case 'conservatory': content=<Conservatory tab={activeTab}/>; break
    case 'harbour': content=<Harbour tab={activeTab}/>; break
    case 'lighthouse': content=<Lighthouse tab={activeTab}/>; break
    case 'grand-archive': content=<Archive tab={activeTab}/>; break
    case 'alchemical-laboratory': content=<Alchemy tab={activeTab}/>; break
    case 'spirit-sanctuary': content=<Spirits tab={activeTab}/>; break
    case 'shrine': content=<Shrine tab={activeTab}/>; break
    default: content=<p>Building content is being prepared.</p>
    }
  }
  return <div className="building-workspace" data-building={building.id} style={{'--facility-accent':building.color}}>
    <Paper tone="ornate" className="building-workspace__intro"><div><span className="building-eyebrow">{building.name}</span><p>{descriptions[building.id] ?? building.description}</p></div><Sprite name={"buildings:"+building.id} className="building-workspace__decoration" size={88}/></Paper>
    <hr className="ornate-separator" />
    <Tabs tabs={tabs} value={activeTab} onChange={setActiveTab} ariaLabel={title+' sections'}/>
    <div className="building-workspace__content" role="tabpanel">{content}</div>
    
  </div>
}

export default BuildingWorkspace
