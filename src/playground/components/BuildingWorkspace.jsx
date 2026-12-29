import { summonRates, summonPity, summonProgress, nextSummonRates, rollSummonRank, advanceSummonPity, summonBatchLimit } from '../../game/data/summoning.js'
import { tutorialStep } from '../../game/data/tutorial.js'
import { introductionStep } from '../../game/data/buildingIntroductions.js'
import { townShopOffers, shopOfferAvailability, shopResourceChoices, shopResetCountdown } from '../../game/data/townShop.js'
import { accrueGarden, gardenSpeed, gardenPlotCapacity } from '../../game/data/conservatory.js'
import { featureTabs } from '../../game/data/featureUnlocks.js'
import { formationUnlockMilestones, unlockedFormationSlots } from '../../game/data/formationUnlocks.js'
import { expeditionOfferCount, expeditionRerollCost } from '../../game/data/expeditionOffers.js'
import { economy, rewardBonus } from '../../game/data/prototypeEconomy.js'
import { energySnapshot, formatEnergyDuration } from '../../game/data/expeditionEnergy.js'
import { workforceMultiplier } from '../../game/data/passiveProduction.js'
import BuildingUpgradePanel from './BuildingUpgradePanel.jsx'
import {availableBossAspects} from '../../game/data/prototypeEconomy.js'
import {bossChallengeStatus,makeBossStage,bossDifficultyCap,dailyBossFarmLimit} from '../../game/data/bossChallenges.js'
import { promotionCosts, aspectMaterialId, heroUpgradeRequirements, heroBreakthroughRequirements } from '../../game/data/prototypeEconomy.js'
import { deriveOwnedHeroStats, xpRequired, progression } from '../../game/data/progression.js'
import { enhancementNodes } from '../data/heroUpgradePresentation.js'
import { RosterHeroCard, HeroSkillCard, UnitAbilityIcons, SkillDescription } from './HeroPresentation.jsx'
import SummonReveal, { SummonResultCard } from './SummonReveal.jsx'
import { createEncounterWaves } from '../../game/combat/battleSession.js'
import { FORMATION_ORDER } from '../../game/combat/combatEngine.js'
import Modal from '../../components/Modal.jsx'
import { resources, getResource } from '../../data/resources.js'
import { findAssetUrl } from '../../data/assetIndex.js'
import RewardItems from '../../components/RewardItems.jsx'
import ResourceRequirements from '../../components/ResourceRequirements.jsx'
import ResourceExchangePreview from '../../components/ResourceExchangePreview.jsx'
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  ArrowUpRight,
  Sparkles,
  Shield,
  Leaf,
  Gem,
  PawPrint,
  BookOpen,

  Sprout,
  Compass,
  Crown,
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
import Forge, { HeroEquipment, WeaponEffectText, RarityMark } from './EquipmentPanel.jsx'
import { equipmentRoster, equipmentSets, getEquipmentWeaponProcChance } from '../../game/data/equipmentRoster.js'
import { statLabel, statSprite } from '../../game/data/equipment.js'
import { buildingAccess, buildingUnlockRules } from '../../game/data/buildingWorkspaces.js'
import { unitAbilities } from '../../data/skillArtwork.js'
import { demoPlants, plantSpriteIds } from '../data/demoPlants.js'
import { demoHarbourActivities, campaignChapters, chapterClears, chapterAvailable, chapterStageLimit } from '../data/demoHarbourActivities.js'
import { demoArchiveEntries } from '../data/demoArchiveEntries.js'
import { reactionReference } from '../data/reactionReference.js'
import { archiveMatches, previewCompanionOwnedIds } from '../data/archivePresentation.js'
import SelectableProductionPanel from './SelectableProductionPanel.jsx'
import { demoCompanions } from '../data/demoCompanions.js'
import { useGame } from '../../game/state/GameContext.js'
import BattlePreview from './BattlePreview.jsx'
import { buildings } from '../data/buildings.js'
import EmptyState from '../../components/EmptyState.jsx'
import { useToast } from '../../components/ToastContext.js'
import { expeditionDefinition, normalizeExpeditionPackage, expeditionGearPreview, expeditionBonusChance } from '../../game/data/expeditionRewards.js'
import { usePlaygroundClock } from '../../game/state/usePlaygroundClock.js'
import WorkspaceAssignmentPanel from './WorkspaceAssignmentPanel.jsx'
import HeroOverviewPanel from './HeroOverviewPanel.jsx'
import SkillUpgradeTrack from './SkillUpgradeTrack.jsx'
import { CompactHero, BreakthroughStars, HeroFragment } from './HeroPresentation.jsx'
import BuildingResourceStrip from './BuildingResourceStrip.jsx'
import '../../components/ProgressionPath.scss'
import './BuildingWorkspace.scss'

const tabDefinitions = {
  'trading-post':['Daily','Weekly','Monthly'],
  'hero-hall': ['Roster', 'Teams'],
  'summoning-hall': ['Banners', 'History', 'Rates'],
  forge: ['Inventory', 'Crafting', 'Enhancement', 'Rarity Upgrade', 'Salvage'],
  conservatory: ['Garden', 'Market', 'Stock'],
  harbour: ['Campaign', 'Expeditions', 'Boss Challenges', 'Endless Descent', 'Aspect Towers', 'Events'],
  lighthouse: ['Beacon', 'Records'],
  'grand-archive': ['Catalogue', 'Bestiary', 'Discoveries', 'Reference'],
  'alchemical-laboratory': ['Conversion', 'Production'],
  'spirit-sanctuary': ['Companions', 'Development'],
  shrine: ['Exchange', 'Shard Shop'],
}

const descriptions = {
  'hero-hall': 'Your heroes gather here. Review their abilities, strengthen them and prepare your teams.',
  'summoning-hall': 'Call new heroes to the sanctuary and review the banners available to you.',
  forge: 'Shape equipment, improve its quality and recover materials from unused pieces.',
  conservatory: 'Tend the garden, harvest useful plants and sell your stock when the market is favourable.',
  harbour: 'Set out from the coast. Campaign stages, expeditions and special activities begin here.',
  lighthouse: 'Manage Expedition Energy, storage and regeneration for Harbour dispatches.',
  'grand-archive': 'A growing catalogue of the people, creatures and materials discovered beyond the sanctuary.',
  'alchemical-laboratory': 'Choose and collect one passive production output. Material conversion is planned.',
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

function HeroHall({ tab: hallTab,initialDetailTab,visualStep }) {
  const { state: gameState, dispatch } = useGame()
  const ownedHeroIds = gameState.heroes.ownedHeroIds
  const [heroStates] = useState(() => demoHeroes.map(hero => ({
    ...hero, level: 1, experience: 0, breakthroughs: 0, enhancements: [], basicSkillUpgrades: [], ultimateSkillUpgrades: [],
  })))
  const [detailTab,setDetailTab]=useState(initialDetailTab??null)
  const detailTabs=featureTabs(gameState,'hero-hall',['Overview','Skills','Training','Equipment'])
  const safeDetailTab=detailTabs.some(t=>t.value===detailTab&&!t.disabled)?detailTab:'Overview'
  const tab=detailTab?safeDetailTab:hallTab
  const [selectedId, setSelectedId] = useState(() => ownedHeroIds[0] ?? 'tessa')
  const [search, setSearch] = useState('')
  const [rank, setRank] = useState('All')
  const [aspect, setAspect] = useState('All')
  const [sortBy, setSortBy] = useState('Name')
  const [trainingItem, setTrainingItem] = useState('Experience Tome')
  const teamPreset = gameState.teams.activePresetId
  const teams = gameState.teams.presets
  const [draggedHero, setDraggedHero] = useState(null)
  const [teamSelection, setTeamSelection] = useState(null)
  const availableSlots = unlockedFormationSlots(gameState)
  const selectedSlot = teamSelection?.preset === teamPreset && teamSelection.index < availableSlots ? teamSelection.index : null
  const addToast = useToast()
  const ownedHeroStates = heroStates.filter(hero => ownedHeroIds.includes(hero.id))
  const selectedHeroBase = ownedHeroStates.find(hero => hero.id === selectedId) ?? ownedHeroStates[0] ?? heroStates[0]
  const selectedHero = {
    ...deriveOwnedHeroStats(selectedHeroBase,gameState),
    ...gameState.heroes.upgradePreviews?.[selectedHeroBase.id],
    level: gameState.heroes.levels[selectedHeroBase.id] ?? selectedHeroBase.level,
    experience: gameState.heroes.experience?.[selectedHeroBase.id] ?? 0,
  }
  const affordable = requirements => Boolean(requirements?.every(({id,amount}) => (gameState.resources[resources.find(item=>item.id===id)?.resourceKey]??0)>=amount))
  const ranks = ['All', 'C', 'B', 'A', 'S']
  const aspects = ['All', 'Verdant', 'Tidal', 'Machine', 'Hollow', 'Radiant']
  const experienceItems = [
    { name: 'Experience Wisp', value: 100, resource: 'experienceWisp' },
    { name: 'Experience Tome', value: 2500, resource: 'experienceTome' },
    { name: 'Experience Codex', value: 62500, resource: 'experienceCodex' },
  ].map(item => ({ ...item, stock: gameState.resources[item.resource] }))

  const filteredHeroes = useMemo(() => {
    const filtered = heroStates.filter(hero =>
      ownedHeroIds.includes(hero.id) &&
      (hero.name + ' ' + hero.title).toLowerCase().includes(search.toLowerCase()) &&
      (rank === 'All' || (gameState.heroes.ranks?.[hero.id]??hero.rank) === rank) &&
      (aspect === 'All' || hero.aspect === aspect)
    ).map(hero => ({
      ...deriveOwnedHeroStats(hero,gameState),
      ...gameState.heroes.upgradePreviews?.[hero.id],
      level: gameState.heroes.levels[hero.id] ?? hero.level,
    }))
    return filtered.sort((a, b) => {
      if (sortBy === 'Rank') return ['S', 'A', 'B', 'C'].indexOf(a.rank) - ['S', 'A', 'B', 'C'].indexOf(b.rank)
      if (sortBy === 'Speed') return b.speed - a.speed
      if (sortBy === 'Primary stat') return b[b.primary.toLowerCase()] - a[a.primary.toLowerCase()]
      return a.name.localeCompare(b.name)
    })
  }, [heroStates, ownedHeroIds, gameState, search, rank, aspect, sortBy])

  function updateTeamSlot(slotIndex, heroId) {
    dispatch({
      type: 'team/set-slot',
      payload: { presetId: teamPreset, slotIndex, heroId: heroId || null },
    })
  }

  function renderRoster(team = null) {
    return (
      <div className="building-stack hero-hall-roster" data-team-roster={Boolean(team)} data-roster-size={ownedHeroStates.length <= 8 ? "small" : "large"}>
        <SectionHeading title="Collected heroes" detail={`${ownedHeroStates.length} of ${demoHeroes.length} heroes collected`}/>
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
              <div key={hero.id} className="hero-hall-roster__entry"><RosterHeroCard hero={hero} glossPreview={hero.id===visualStep?.glossHero?visualStep.glossPreview:undefined} selected={team ? team.includes(hero.id) : detailTab!==null&&selectedId===hero.id} onClick={()=>{if(team && selectedSlot!==null){updateTeamSlot(selectedSlot,hero.id)}else{setSelectedId(hero.id);setDetailTab('Overview')}}} onDragStart={()=>setDraggedHero(hero.id)} onDragEnd={()=>setDraggedHero(null)}/>{team && team.includes(hero.id) && <small className="hero-hall-roster__assignment">Assigned · {['F1','F2','B1','B2','B3'][team.indexOf(hero.id)]}</small>}</div>
            ))}
          </div>
        ) : <EmptyState icon={<Search size={20} />} title="No heroes found" description="Try a different name, Rank or Aspect filter." size="compact" action={<Button size="small" variant="quiet" onClick={() => { setSearch(''); setRank('All'); setAspect('All') }}>Clear filters</Button>} />}
        <p className="building-note">Showing {filteredHeroes.length} of {ownedHeroStates.length} collected heroes. The other documented heroes remain visible in the Summoning Hall and Archive until acquired.</p>
      </div>
    )
  }

  function renderTeams() {
    const team = teams[teamPreset]
    const slotLabels = ['F1', 'F2', 'B1', 'B2', 'B3']
    const selectSlot = index => setTeamSelection({preset:teamPreset,index})
    return <div className="building-stack hero-hall-teams">
      <SectionHeading title={<><Sprite name="actions:hero-team" size={28}/> Team formation</>} detail="Select a formation slot and choose a hero, or drag a hero onto a slot."/>
      <SegmentedControl value={teamPreset} onChange={presetId => {setTeamSelection(null);dispatch({type:'team/set-active-preset',payload:presetId})}} options={Object.keys(teams)}/>
      <div className="hero-hall-team-layout">
        <Paper tone="soft" className="hero-hall-team-editor">
          <div className="hero-hall-team-heading"><h3>{teamPreset}</h3><span>{team.slice(0,availableSlots).filter(Boolean).length} / {availableSlots} assigned</span></div>
          <div className="formation-grid hero-hall-formation">{slotLabels.map((slot,index)=>{
            const base = ownedHeroStates.find(item=>item.id===team[index])
            const hero = base && {...deriveOwnedHeroStats(base,gameState),...gameState.heroes.upgradePreviews?.[base.id],level:gameState.heroes.levels[base.id]??base.level}
            const active=selectedSlot===index
            const locked=index>=availableSlots
            const milestone=formationUnlockMilestones[index]
            return <div className={'formation-slot'+(active?' is-selected':'')+(locked?' is-locked':'')} key={slot} onDragOver={event=>{if(!locked)event.preventDefault()}} onDrop={event=>{event.preventDefault();if(!locked&&draggedHero){updateTeamSlot(index,draggedHero);selectSlot(index)}setDraggedHero(null)}}>
              <span>{slot.startsWith('F')?'Front':'Back'} · {slot}</span>
              {locked?<div className="hero-card formation-empty formation-locked"><Sprite name="interface_rewards:lock" size={32}/><strong>Locked</strong><small>Clear {milestone?.join('-')}</small></div>:hero?<RosterHeroCard hero={hero} selected={active} onClick={()=>selectSlot(index)}/>:<button type="button" className="hero-card formation-empty" aria-pressed={active} onClick={()=>selectSlot(index)}>＋<strong>Empty slot</strong><small>Choose a hero</small></button>}
              <label className="building-field"><span className="formation-select-label">Assign {slot}</span><select disabled={locked} value={locked?'':team[index]??''} onChange={event=>{selectSlot(index);updateTeamSlot(index,event.target.value)}}><option value="">Empty</option>{ownedHeroStates.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            </div>
          })}</div>
          <div className="team-presets__actions"><Button size="small" variant="quiet" disabled={selectedSlot===null||selectedSlot>=availableSlots||!team[selectedSlot]} onClick={()=>updateTeamSlot(selectedSlot,null)}>{selectedSlot===null?"Remove hero":"Remove "+slotLabels[selectedSlot]}</Button><Button size="small" onClick={()=>addToast({title:teamPreset+' preset saved',description:'This formation is saved in your local game save.'})}>Confirm {teamPreset} preset</Button></div>
        </Paper>
        <div className="hero-hall-team-roster"><p className="building-note" role="status">{selectedSlot===null?'Select a formation slot to assign a hero.': 'Assigning '+slotLabels[selectedSlot]+' · choose a hero from the roster.'}</p>{renderRoster(team)}</div>
      </div>
    </div>
  }

  function renderContent(){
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
      </div>
    )
  }

  if (tab === 'Skills') {
    const basicTrackKey = 'basicSkillUpgrades'
    const ultimateTrackKey = 'ultimateSkillUpgrades'
    return (
      <div className="building-stack hero-skills-screen">
        <CompactHero hero={selectedHero}/>
        <SectionHeading title="Skill loadout" detail={selectedHero.name + ' · Basic Attack and Ultimate · manual or automatic combat'} />
        <div className="hero-skills-screen__cards">
          {[
            ['BASIC ATTACK', selectedHero.basicSkill, 'Used when the Ultimate gauge is below its activation threshold.'],
            ['ULTIMATE', selectedHero.ultimateSkill, 'Available when the Ultimate gauge is ready; Auto mode selects it automatically.'],
          ].map(([label, skill, detail]) => (
            <HeroSkillCard key={label} hero={selectedHero} skill={skill} label={label} detail={detail}/>
          ))}
        </div>
        <div className="hero-skills-screen__tracks">
          <SkillUpgradeTrack
            hero={selectedHero}
            skill={selectedHero.basicSkill}
            trackType={basicTrackKey}
            onPreviewNode={index => {
              dispatch({type:'hero/preview-upgrade',payload:{heroId:selectedHero.id,track:basicTrackKey,index}})
              addToast({ title: 'Basic Attack node previewed', description: 'This preview is saved; no materials are consumed and the battle engine is unchanged.' })
            }}
          />
          <SkillUpgradeTrack
            hero={selectedHero}
            skill={selectedHero.ultimateSkill}
            trackType={ultimateTrackKey}
            onPreviewNode={index => {
              dispatch({type:'hero/preview-upgrade',payload:{heroId:selectedHero.id,track:ultimateTrackKey,index}})
              addToast({ title: 'Ultimate node previewed', description: 'This preview is saved; no materials are consumed and the battle engine is unchanged.' })
            }}
          />
        </div>
        <p className="building-note">Both skills have independent eight-node tracks. The displayed node structure follows the current game design; resource costs and exact tuning values remain unfinished.</p>
      </div>
    )
  }

  if (tab === 'Training') {
    const item = experienceItems.find(entry => entry.name === trainingItem)
    const breakthroughRequirements=heroBreakthroughRequirements(selectedHero,(selectedHero.breakthroughs+1)*10)
    const canBreakthrough = affordable(breakthroughRequirements) && selectedHero.level > 0 && selectedHero.level % 10 === 0 && selectedHero.breakthroughs < selectedHero.level / 10
    return (
      <div className="building-stack hero-training-screen">

        <Paper tone="ornate" className="building-detail-card hero-aspect-surface" data-aspect={selectedHero.aspect.toLowerCase()}>
          <CompactHero hero={selectedHero}/>
          <div className="building-stat-grid"><StatCard label="Experience toward next level" value={selectedHero.experience.toLocaleString()+" / "+xpRequired(selectedHero.level).toLocaleString()} icon={<Sparkles size={16} />} /><StatCard label="Breakthroughs" value={selectedHero.breakthroughs + ' / ' + progression.levelCap / 10} icon={<ArrowUpRight size={16} />} /></div>
          <div className="training-controls">
            <label className="building-field">Experience item<select value={trainingItem} onChange={event => setTrainingItem(event.target.value)}>{experienceItems.map(entry => <option key={entry.name}>{entry.name}</option>)}</select></label>
            <div className="training-item-preview"><Sprite name={resources.find(resource=>resource.resourceKey===item.resource)?.sprite??"resources:experience-wisp"} size={40}/><strong>+{item.value.toLocaleString()} XP</strong><small>Available: {item.stock}</small></div>
            <Button icon={<Sprite name="actions:hero-training" size={26}/>} disabled={item.stock < 1 || selectedHero.level >= Math.min(progression.levelCap, (selectedHero.breakthroughs+1)*10) || !ownedHeroIds.includes(selectedHero.id)} onClick={() => { dispatch({type:'hero/use-experience',payload:{heroId:selectedHero.id,resource:item.resource}}); addToast({ title: item.name + ' used', description: selectedHero.name + ' used an experience item.' }) }}>Use {item.name}</Button>
          </div>
          <div className="training-controls">
            <div><span className="building-eyebrow">DEVELOPER LEVEL PREVIEW</span><p className="building-note">Experience items now level heroes automatically. Developer level controls remain for testing.</p></div>
            <Button icon={<Sprite name="actions:hero-training" size={26}/>} disabled={selectedHero.level >= progression.levelCap || !ownedHeroIds.includes(selectedHero.id)} onClick={() => {
              const nextLevel = Math.min(progression.levelCap, selectedHero.level + 1)
              dispatch({ type: 'hero/set-level', payload: { heroId: selectedHero.id, level: nextLevel } })
              addToast({ title: 'Level increased', description: selectedHero.name + ' is now level ' + nextLevel + '. This level is saved locally.' })
            }}>Preview +1 level</Button>
          </div>
          <div className="breakthrough-track"><SectionHeading title="Breakthrough milestones" detail="Each star has three tiers. Each breakthrough increases base stats by 10%." />
            <BreakthroughStars count={selectedHero.breakthroughs}/>
            <div className="breakthrough-track__requirements"><p className="building-note">{selectedHero.breakthroughs>=progression.levelCap/10?"All breakthroughs completed":`Next breakthrough: Level ${(selectedHero.breakthroughs+1)*10}`}</p>{selectedHero.breakthroughs<progression.levelCap/10&&<ResourceRequirements requirements={breakthroughRequirements} balances={gameState.resources}/>}</div>
            <Button size="small" icon={<Sprite name="actions:hero-breakthrough" size={26}/>} disabled={!canBreakthrough} onClick={() => { dispatch({type:'hero/purchase-breakthrough',payload:selectedHero.id}) }}>Break through</Button>
          </div>
          <div className="hero-enhancement-track">
            <SectionHeading title={<><Sprite name="actions:hero-enhancement" size={28}/> Hero enhancement</>} detail="Eight shared nodes in a fixed progression path. One node unlocks every 20 levels." />
            <div className="hero-enhancement-list progression-path progression-path--training">
              {enhancementNodes.map((node, index) => {
                const unlocked = selectedHero.enhancements.includes(index)
                const requirements=heroUpgradeRequirements(selectedHero,'enhancements',index)
                const available = affordable(requirements) && selectedHero.level >= node.level && (index === 0 || selectedHero.enhancements.includes(index - 1))
                return <Paper tone="soft" className={'hero-enhancement-node hero-overview-skill progression-step'+(unlocked?' is-unlocked':available?' is-available':'')} key={node.name} data-path-complete={unlocked}>
                  <span className="hero-enhancement-node__number"><Sprite name="actions:hero-enhancement" size={24}/>{index + 1}</span>
                  <div><strong>{node.name}</strong><p>{node.effect}</p><small>Unlocks at Level {node.level}</small></div>{!unlocked&&<ResourceRequirements requirements={requirements} balances={gameState.resources}/>}
                  <Button size="small" variant={unlocked ? 'quiet' : 'secondary'} disabled={unlocked || !available}
                    onClick={() => { dispatch({type:'hero/purchase-upgrade',payload:{heroId:selectedHero.id,track:'enhancements',index}}) }}>
                    {unlocked ? 'Unlocked' : 'Unlock'}
                  </Button>
                </Paper>
              })}
            </div>
          </div>
          <div className="promotion-preview"><div><span className="building-eyebrow">RANK PROMOTION · {selectedHero.rank}{selectedHero.rank==="S"?"":" → "+["C","B","A","S"][["C","B","A","S"].indexOf(selectedHero.rank)+1]}</span>{selectedHero.rank==='S'?<p>Maximum rank reached</p>:<ResourceRequirements requirements={[{id:'aether',amount:promotionCosts[selectedHero.rank].aether},{id:aspectMaterialId(selectedHero.aspect,['C','B','A'].indexOf(selectedHero.rank)+1),amount:promotionCosts[selectedHero.rank].materials},{id:'hero-fragment',name:selectedHero.name+' fragments',amount:promotionCosts[selectedHero.rank].fragments,owned:gameState.heroes.fragments?.[selectedHero.id]??0,icon:<HeroFragment hero={selectedHero} size={30}/> }]} balances={gameState.resources}/>}</div>
            <Button size="small" variant="secondary" icon={<Sprite name="actions:hero-promotion" size={26}/>} disabled={selectedHero.rank==='S'||(gameState.heroes.fragments?.[selectedHero.id]??0)<promotionCosts[selectedHero.rank]?.fragments||!affordable([{id:'aether',amount:promotionCosts[selectedHero.rank]?.aether},{id:aspectMaterialId(selectedHero.aspect,['C','B','A'].indexOf(selectedHero.rank)+1),amount:promotionCosts[selectedHero.rank]?.materials}])} onClick={()=>dispatch({type:'hero/promote',payload:selectedHero.id})}>Promote</Button>
          </div>
        </Paper>
      </div>
    )
  }

  if (tab === 'Equipment') return <div className="building-stack"><CompactHero hero={selectedHero}/><HeroEquipment hero={selectedHero} initialSlot={visualStep?.equipment?'Weapon':null}/></div>

  if (tab === 'Teams') return renderTeams()

  return renderRoster()
  }
  if(detailTab)return <>{hallTab==='Teams'?renderTeams():renderRoster()}<Modal isOpen title={selectedHero.name} eyebrow="HERO HALL" size="screen" layerClassName="hero-detail-layer" onClose={()=>setDetailTab(null)}><Tabs tabs={detailTabs} value={safeDetailTab} onChange={setDetailTab} ariaLabel="Hero details"/>{renderContent()}</Modal></>
  return renderContent()
}

function SummoningHall({ tab, onSummonRevealChange }) {
  const addToast = useToast()
  const { state: gameState, dispatch } = useGame()
  const summons = gameState.gacha.totalSummons
  const pity = summonProgress(gameState.gacha)
  const ownedIds = gameState.heroes.ownedHeroIds
  const duplicateCounts = gameState.gacha.duplicateCounts
  const history = gameState.gacha.history
  const [results, setResults] = useState([])
  const [revealOpen, setRevealOpen] = useState(false)
  const [poolOpen, setPoolOpen] = useState(false)
  const [poolAspect, setPoolAspect] = useState('All')
  const [previewHeroId, setPreviewHeroId] = useState('solenne')
  const introductionActive = summons < summonPity.introduction
  const bannerName = introductionActive ? 'Introduction Banner' : 'Permanent Banner'
  const filteredPool = demoHeroes.filter(hero => poolAspect === 'All' || hero.aspect === poolAspect)
  const previewHero = demoHeroes.find(hero => hero.id === previewHeroId) ?? demoHeroes[0]
  const remainingIntro = Math.max(0, summonPity.introduction - summons)
  const batchLimit = summonBatchLimit(gameState.gacha)
  const scrolls = gameState.resources.summonToken ?? 0
  const tutorialBlocked = gameState.playground.scenario === 'fresh' && summons === 1 && !gameState.campaign.clearedStages.includes(1)

  function summon(requestedCount) {
    if (tutorialBlocked || scrolls < requestedCount || !Number.isInteger(requestedCount) || requestedCount < 1 || requestedCount > batchLimit) return
    let progress = gameState.gacha
    const count = requestedCount
    const nextOwned = [...ownedIds]
    const generated = []

    for (let index = 0; index < count; index += 1) {
      const pullNumber = summons + index + 1
      const introPull = pullNumber <= summonPity.introduction
      const selectedRank = rollSummonRank(progress, Math.random())
      progress = advanceSummonPity(progress, selectedRank)
      const pool = demoHeroes.filter(hero => hero.rank === selectedRank)
      const hero = pool[Math.floor(Math.random() * pool.length)] ?? demoHeroes[0]
      const isNew = !nextOwned.includes(hero.id)
      if (isNew) nextOwned.push(hero.id)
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
        introAPlusObtained: progress.introAPlusObtained,
        introSObtained: progress.introSObtained,
        pulls: generated,
      },
    })
    setResults(generated)
    setRevealOpen(true)
    onSummonRevealChange?.(true)
    addToast({
      title: 'Summon complete',
      description: generated.length + ' result' + (generated.length === 1 ? '' : 's') + ' added. ' + generated.filter(result => result.isNew).length + ' new heroes acquired.',
    })
  }

  if (tab === 'History') {
    return (
      <div className="building-stack">
        <SectionHeading title="Summon history" detail="Most recent 50 summons, newest first." />
        {history.length ? <div className="hero-roster-grid summon-history-grid">{[...history].reverse().map(item => {
          const hero=demoHeroes.find(entry=>entry.id===item.heroId)
          return <div className="summon-history-entry" key={item.id}>
            {hero ? <RosterHeroCard hero={{...hero,rank:item.rank}} showProgress={false}/> : <Paper tone="soft">{item.name} · {item.rank}</Paper>}
            <small>{item.banner} · Pull {item.pullNumber}</small><Badge variant={item.isNew?'gold':undefined}>{item.isNew?'New hero':'Duplicate'}</Badge>
          </div>
        })}</div> : <EmptyState icon={<Sparkles size={20} />} title="No summons yet" description="Your recent summon results will appear here." size="compact" />}

      </div>
    )
  }

  const nextOdds = nextSummonRates(gameState.gacha)
  const pityCards = <div className="summon-pity-grid">
    <Paper tone="soft" className="summon-guarantee">
      <div className="summon-guarantee__heading"><strong><Sprite name="ranks:A" size={30}/> A-rank pity</strong><Badge>{pity.aRemaining} left</Badge></div>
      <ProgressBar value={summonPity.A-pity.aRemaining} max={summonPity.A}/>
      <p>A guaranteed within {pity.aRemaining} {pity.aRemaining===1?'pull':'pulls'} unless S is obtained first. A or S resets to {summonPity.A}.</p>
    </Paper>
    <Paper tone="soft" className="summon-guarantee">
      <div className="summon-guarantee__heading"><strong><Sprite name="ranks:S" size={30}/> S-rank pity</strong><Badge>{pity.sRemaining} left</Badge></div>
      <ProgressBar value={(pity.introS?summonPity.introduction:summonPity.S)-pity.sRemaining} max={pity.introS?summonPity.introduction:summonPity.S}/>
      <p>{pity.introS?'First S by pull 25. ':''}An S resets this to {summonPity.S} pulls.</p>
    </Paper>
  </div>
  if (tab === 'Rates') {
    return (
      <div className="building-stack summon-rates">
        <SectionHeading title="Summoning rates" detail={pity.guaranteedRank?'Your next summon is guaranteed '+pity.guaranteedRank+'-rank.':'Your next summon uses the base rarity rates.'}/>
        <div className="summon-rate-grid">
          {Object.entries(summonRates).map(([rank,rate])=><Paper tone="soft" className="summon-rate-card" key={rank}><Sprite name={'ranks:'+rank} size={44}/><div><strong>{rank} rank</strong><small>Base rate</small><span>{rate}%</span></div><div><small>Next pull</small><strong>{nextOdds[rank]}%</strong></div></Paper>)}
        </div>
        {pityCards}
        {introductionActive&&<Paper tone="soft" className="summon-intro-progress"><h4>Introduction · {summons} / {summonPity.introduction} pulls</h4><ProgressBar value={summons} max={summonPity.introduction}/><div className="summon-intro-milestones"><span><Sprite name="ranks:C" size={30}/> Pull 1 · {summons>=1?'Complete':'Guaranteed'}</span><span><Sprite name="ranks:B" size={30}/> Pull 2 · {summons>=2?'Complete':'Guaranteed'}</span><span><Sprite name="ranks:S" size={30}/> First S · {gameState.gacha.introSObtained?'Complete':'By pull 25'}</span></div></Paper>}
        <p className="building-note">Each pull costs one Summoning Scroll. Heroes are selected randomly within the resulting rank. A pity guarantees exactly A unless S pity is also due. S resets both counters. Pity carries into the Permanent Banner.</p>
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
      <SectionHeading title={bannerName} detail="Call heroes from all five Aspects." />
      <Paper className="summon-banner" tone="raised">
        <div className="summon-banner__heading">
          <div><span className="building-eyebrow">THE SANCTUARY POOL</span><h3 className="font-accent">A New Light Awakens</h3></div>
          <Badge variant="gold">{introductionActive ? remainingIntro + ' intro pulls left' : 'Permanent'}</Badge>
        </div>
        <div className="summon-banner__content">
          <p>Summon any of the {demoHeroes.length} heroes of the Sanctuary.</p>
          {summons<2&&<p>First summon: C rank · Second summon: B rank.</p>}
          {pityCards}
          <div className="summon-banner__balance"><Sprite name={resources.find(resource=>resource.resourceKey==='summonToken')?.sprite} size={32}/><strong>{scrolls} Summoning Scrolls available</strong>{pity.guaranteedRank&&<Badge variant="gold">Next: {pity.guaranteedRank} guaranteed</Badge>}</div>
          <div className="summon-actions">
            <Button className={gameState.playground.scenario==='fresh'&&summons<2?'tutorial-action':undefined} disabled={tutorialBlocked || scrolls < 1} onClick={() => summon(1)}>Summon ×1</Button>
            {batchLimit>1&&<Button disabled={tutorialBlocked || scrolls < batchLimit} onClick={() => summon(batchLimit)}>Summon ×{batchLimit}</Button>}
            <Button variant="secondary" onClick={()=>setPoolOpen(true)}>Hero pool · {demoHeroes.length}</Button>
          </div>
          <p className="building-note">{tutorialBlocked?'Clear Chapter 1 Stage 1 before your second summon.':summons<2?'Complete the first two single summons.':introductionActive&&remainingIntro<10?'Finish the introduction with the remaining '+remainingIntro+' '+(remainingIntro===1?'summon':'summons')+'.':'One scroll per summon · duplicates grant original-rank hero fragments.'}</p>
        </div>
      </Paper>

      {revealOpen && <SummonReveal results={results} onClose={() => { setRevealOpen(false); onSummonRevealChange?.(false) }}/>}
      {poolOpen && <Modal isOpen title="Hero pool" eyebrow={bannerName} description="All available heroes · filter by Aspect" accent="#c0a3de" size="screen" layerClassName="summon-pool-layer" onClose={()=>setPoolOpen(false)}><div className="summon-pool">
        <SegmentedControl value={poolAspect} onChange={setPoolAspect}
          options={['All', 'Verdant', 'Tidal', 'Machine', 'Hollow', 'Radiant'].map(value => ({ value, label: value }))} size="small" />
        <div className="summon-pool-layout">
          <div className="summon-pool-grid hero-roster-grid">
            {filteredPool.map(hero => (
              <RosterHeroCard key={hero.id} hero={hero} showProgress={false} selected={previewHeroId===hero.id} onClick={()=>setPreviewHeroId(hero.id)}/>
            ))}
          </div>
          <Paper tone="soft" className="summon-hero-preview">
            <RosterHeroCard hero={previewHero} showProgress={false}/>
            <p>{previewHero.role}</p>
            <small>{previewHero.primary} · {previewHero.power} Power · {previewHero.magic} Magic · {previewHero.focus} Focus</small>
          </Paper>
        </div>
      </div></Modal>}

      {results.length > 0 && (
        <div className="summon-results">
          <SectionHeading title="Latest results" detail="A first summon grants the complete hero. Later copies become Hero Shards." />
          <div className="summon-reveal__grid" data-multi={results.length>1} data-partial={results.length>1&&results.length<10}>{results.map(result=><SummonResultCard key={result.id} result={result}/>)}</div>
        </div>
      )}
    </div>
  )
}

function plantStage(plant, readyAt, now) {
  const ratio = 1 - Math.max(0, readyAt - now) / (plant.growthSeconds * 1000)
  return ratio >= 1 ? 'mature' : ratio >= 2/3 ? 'growing' : ratio >= 1/3 ? 'sprout' : 'seed'
}
function PlantArt({plant,stage='mature',size=48}) {
  const id = plantSpriteIds[plant.id]
  return id ? <Sprite name={'plants:plant_'+id+'_'+stage} size={size}/> : <Leaf size={size}/>
}

const saleQuantity=(value,available)=>Math.min(available,Math.max(1,Math.floor(Number(value)||1)))

function Conservatory({ tab }) {
  const addToast = useToast()
  const {state:gameState,dispatch}=useGame()
  const [selections, setSelections] = useState({})
  const [sellQuantities,setSellQuantities]=useState({})
  const {now}=usePlaygroundClock()
  const {plots:storedPlots,stock,marketFactors,marketUpdatedAt}=accrueGarden(gameState,now)
  const capacity=gardenPlotCapacity(gameState.sanctuary.buildings.find(b=>b.buildingId==='conservatory')?.level)
  const plots=storedPlots.map(p=>({...p,readyAt:p.plantId?now+(demoPlants.find(x=>x.id===p.plantId).growthSeconds*1000-p.progress)/gardenSpeed(gameState):null}))
  const wallet=['aether','experience-wisp','experience-tome','tempering-dust'].map(getResource)
  const [selectedPlantId, setSelectedPlantId] = useState('moonleaf')
  const selectedPlant = demoPlants.find(plant => plant.id === selectedPlantId) ?? demoPlants[0]

  useEffect(()=>{if(now-marketUpdatedAt>=3600000)dispatch({type:'garden/refresh'})},[now,marketUpdatedAt,dispatch])

  function formatRemaining(milliseconds) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000))
    const minutes = Math.floor(seconds / 60)
    if(minutes>=60)return Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'m '+String(seconds%60).padStart(2,'0')+'s'
    return minutes ? minutes + 'm ' + String(seconds % 60).padStart(2, '0') + 's' : seconds + 's'
  }

  function plantSeed(plotId) {
    const plant = demoPlants.find(item => item.id === (selections[plotId]??plots.find(p=>p.id===plotId)?.lastPlantId??selectedPlantId)) ?? demoPlants[0]
    dispatch({type:'garden/plant',payload:{plotId,plantId:plant.id}})
    addToast({title:plant.name+' planted'})
  }

  function harvest(plot) {
    const plant = demoPlants.find(item => item.id === plot.plantId)
    if (!plant || now < plot.readyAt) return
    dispatch({type:'garden/harvest',payload:{plotId:plot.id}})
    addToast({title:plant.name+' harvested'})
  }

  function refreshMarket() {
    dispatch({type:'garden/refresh'})
  }

  function sellStock(plant) {
    const available = stock[plant.id] ?? 0
    const amount = saleQuantity(sellQuantities[plant.id],available)
    if (!amount) return
    const unitValue = Math.round(plant.baseValue * (marketFactors[plant.id] ?? 1))
    dispatch({type:'garden/sell',payload:{plantId:plant.id,amount}})
    setSellQuantities(current=>({...current,[plant.id]:Math.max(1,Math.min(amount,available-amount))}))
    addToast({ title: plant.name + ' sold', description: amount + ' stock exchanged for ' + (amount * unitValue).toLocaleString() + ' ' + plant.rewardType + '.' })
  }

  if (tab === 'Stock') {
    const totalStacks = demoPlants.reduce((sum, plant) => sum + (stock[plant.id] ?? 0), 0)
    return (
      <div className="building-stack">
        <SectionHeading title="Harvest stock" detail="Stored crops never spoil and have no strict storage cap." />
        <div className="building-stat-grid">
          <StatCard label="Total harvested items" value={totalStacks} icon={<Sprout size={16} />} />
          {wallet.map(resource => <StatCard key={resource.id} label={resource.name} value={(gameState.resources[resource.resourceKey]??0).toLocaleString()} icon={<Sprite name={resource.sprite} size={26}/>} />)}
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
    return (
      <div className="building-stack">
        <SectionHeading title="Garden market" detail="Each crop has its own hourly market multiplier, ranging from 50% to 200% of its base value." action={<Button size="small" variant="quiet" disabled={now-marketUpdatedAt<3600000} onClick={refreshMarket}>Refresh prices</Button>} />
        <div className="market-refresh-note"><span>Market refreshes hourly</span><strong>Next rotation in {formatRemaining(60 * 60 * 1000 - (now - marketUpdatedAt))}</strong></div>
        <div className="garden-market-list">{demoPlants.map(plant => {
          const amount = stock[plant.id] ?? 0
          const factor = marketFactors[plant.id] ?? 1
          const unitValue = Math.round(plant.baseValue * factor)
          return <Paper tone="soft" className="market-row market-row--garden" key={plant.id}>
            <div className="garden-market-crop"><PlantArt plant={plant} stage="mature" size={64}/><div className="market-row__info"><strong>{plant.name}</strong><small>{amount} in stock</small><span>{unitValue} {plant.rewardType} / item</span></div><Badge variant={factor >= 1.5 ? 'gold' : 'neutral'}>{Math.round(factor * 100)}% of base</Badge></div>
            {amount>0?<div className="market-row__sell"><label className="building-field">Quantity<input type="number" min="1" max={amount} step="1" value={sellQuantities[plant.id] ?? 1} onBlur={()=>setSellQuantities(current=>({...current,[plant.id]:saleQuantity(current[plant.id],amount)}))} onChange={event => setSellQuantities(current => ({ ...current, [plant.id]: event.target.value }))} /></label><Button size="small" variant="quiet" onClick={()=>setSellQuantities(current=>({...current,[plant.id]:amount}))}>Max</Button><div><small>{(saleQuantity(sellQuantities[plant.id],amount)*unitValue).toLocaleString()} {plant.rewardType}</small><Button size="small" onClick={() => sellStock(plant)}>Sell stock</Button></div></div>:<small>Harvest this crop before selling.</small>}
          </Paper>
        })}</div>
        <p className="building-note">Prices rotate hourly between 50% and 200% of base value. Sales credit your inventory. Base crop values remain provisional.</p>
      </div>
    )
  }

  return (
    <div className="building-stack">
      <SectionHeading title="Garden plots" detail={`${capacity} of 6 plots unlocked`} action={<div className="garden-bulk-actions"><Button size="small" disabled={!plots.some(p=>p.plantId&&now>=p.readyAt)} onClick={()=>dispatch({type:"garden/collect-all"})}>Collect All</Button><Button size="small" disabled={!plots.some(p=>p.id<=capacity&&!p.plantId&&p.lastPlantId)} onClick={()=>dispatch({type:"garden/replant-all"})}>Replant All</Button></div>} />
      <div className="garden-plots">
        {plots.map(plot => {
          const plant = demoPlants.find(item => item.id === plot.plantId)
          const ready = plant && now >= plot.readyAt
          const locked=plot.id>capacity
          return <Paper tone="soft" className={'garden-plot'+(locked&&!plant?' is-locked':'')} key={plot.id}>
            <span className="garden-plot__icon">{plant ? <PlantArt plant={plant} stage={plantStage(plant,now+plant.growthSeconds*1000-plot.progress,now)} size={64}/> : <Sprout size={30}/>}</span><strong>Plot {plot.id}</strong>
            <span>{plant?.name ?? (locked?'Locked plot':'Empty plot')}</span>
            {plant ? <><small>{ready ? 'Ready to harvest' : 'Growing · ' + formatRemaining(plot.readyAt - now)}</small>
              {ready ? <Button size="small" onClick={() => harvest(plot)}>Harvest · +{plant.yield}</Button> : <ProgressBar value={plot.progress} max={plant.growthSeconds * 1000} />}
            </> : locked ? <small>Requires Conservatory level {(plot.id-1)*2}</small> : <>
              <label className="building-field">Choose crop<select value={selections[plot.id]??plot.lastPlantId??selectedPlantId} onChange={event => setSelections(current => ({ ...current, [plot.id]: event.target.value }))}>{demoPlants.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
              <Button size="small" onClick={() => plantSeed(plot.id)}>Plant crop</Button>
            </>}
          </Paper>
        })}
      </div>
      <div className="garden-plant-catalogue">
        {demoPlants.map(plant => <button type="button" key={plant.id} className={selectedPlantId === plant.id ? 'garden-plant-card is-selected' : 'garden-plant-card'} onClick={() => setSelectedPlantId(plant.id)}>
          <span className="garden-plant-icon"><PlantArt plant={plant} stage="mature" size={48}/></span><strong>{plant.name}</strong><small>{plant.rewardType}</small><span>{formatRemaining(plant.growthSeconds*1000)} base growth</span>
        </button>)}
      </div>
      <Paper tone="soft" className="garden-selected-plant">
        <PlantArt plant={selectedPlant} stage="mature" size={56}/><h3 className="font-accent">{selectedPlant.name}</h3>
        <small>Yield: {selectedPlant.yield} · Reward type: {selectedPlant.rewardType} · Base value: {selectedPlant.baseValue}</small>
      </Paper>
      <p className="building-note">Harvested crops can be sold in the Market. Replant All restores the last crop in each empty unlocked plot.</p>
    </div>
  )
}

function expeditionArtworkAspect(expedition) {
  const resource = expedition?.rewards?.[0]?.id ?? ""
  const aspects = ["verdant","tidal","machine","hollow","radiant"]
  return aspects.find(aspect => resource === "faint-"+aspect+"-shard") ?? aspects[[...resource].reduce((sum,c)=>sum+c.charCodeAt(0),0)%aspects.length]
}

const expeditionRewardItems = rewards => rewards.map(reward => ({...reward, amount: reward.quantity}))

function Harbour({ tab, tutorialActive=false, visualStep }) {
  const addToast = useToast()
  const { now, readNow } = usePlaygroundClock()
  const [selectedWave, setSelectedWave] = useState(0)
  const { state: gameState, dispatch } = useGame()
  const chapterNumber=campaignChapters.filter(c=>chapterAvailable(gameState.campaign,c.number)).at(-1)?.number??1
  const selectedStage=chapterStageLimit(gameState.campaign,chapterNumber)
  const chapter=campaignChapters[chapterNumber-1]
  const maxUnlockedStage=chapterStageLimit(gameState.campaign,chapterNumber)
  const clearedStages=chapterClears(gameState.campaign,chapterNumber)
  const activeTeamIds = gameState.teams.presets[gameState.teams.activePresetId] ?? []
  const activeTeam = activeTeamIds.filter(id => id && gameState.heroes.ownedHeroIds.includes(id))
  const [selectedOfferIndex, setSelectedOfferIndex] = useState(0)
  const offers=gameState.expeditionOffers??[]
  const offerIndex=Math.min(selectedOfferIndex,offers.length-1)
  const selectedOffer=expeditionDefinition(offers[offerIndex])
  const [assignedHeroes, setAssignedHeroes] = useState(()=>visualStep?.harbourReview&&tab==='Expeditions'?['tessa','corin']:[])
  const activeExpeditions = (gameState.expeditions ?? []).map(item=>({...expeditionDefinition(item.expeditionId),...item}))
  const busyExpeditionHeroes = new Set(activeExpeditions.flatMap(item=>item.heroIds))
  const workforceHeroes = new Set(gameState.sanctuary.buildings.flatMap(b=>b.workspaces.map(w=>w.assignedHeroId)))
  const [tower, setTower] = useState('Verdant')
  const [eventId, setEventId] = useState(demoHarbourActivities.events[0].id)
  const [eventProgress, setEventProgress] = useState(Object.fromEntries(demoHarbourActivities.events.map(event => [event.id, event.progress])))
  const ownedHeroes = demoHeroes.filter(hero => gameState.heroes.ownedHeroIds.includes(hero.id))
  const [depth, setDepth] = useState(1)
  const [bestDepth, setBestDepth] = useState(1)
  const [battleOpen, setBattleOpen] = useState(false)
  const [bossAspect,setBossAspect]=useState(null)
  const [bossDifficulty,setBossDifficulty]=useState(1)
  const [bossBattle,setBossBattle]=useState(null)
  const [rewardReveal,setRewardReveal] = useState(null)


  function formatRemaining(milliseconds) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000))
    const minutes = Math.floor(seconds / 60)
    if(minutes>=60)return Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'m '+String(seconds%60).padStart(2,'0')+'s'
    return minutes ? minutes + 'm ' + String(seconds % 60).padStart(2, '0') + 's' : seconds + 's'
  }

  function toggleAssignedHero(heroId) {
    setAssignedHeroes(current => current.includes(heroId)
      ? current.filter(id => id !== heroId)
      : current.length < (selectedOffer?.maxHeroes??0) ? [...current, heroId] : current)
  }

  function dispatchExpedition() {
    const expedition = selectedOffer
    if (!expedition || assignedHeroes.length<expedition.minHeroes || assignedHeroes.length>expedition.maxHeroes) return
    const heroIds = assignedHeroes.filter(id=>!busyExpeditionHeroes.has(id) && !workforceHeroes.has(id) && gameState.heroes.ownedHeroIds.includes(id))
    if (!heroIds.length || heroIds.length!==assignedHeroes.length) return
    if(heroIds.length<expedition.minHeroes || heroIds.length>expedition.maxHeroes || gameState.resources.expeditionEnergy<1)return
    dispatch({type:'expedition/dispatch',payload:{expeditionId:expedition.id,offerIndex,heroIds,now:readNow()}})
    setAssignedHeroes([])
    setSelectedOfferIndex(0)
    addToast({ title: 'Expedition dispatched', description: expedition.name + ' departed with ' + heroIds.length + ' hero(es). Return time saved.' })
  }

  function claimExpedition(expedition) {
    if (now < expedition.readyAt) return
    dispatch({type:'expedition/claim-preview',payload:{id:expedition.id,now:readNow()}})
    setRewardReveal({name:expedition.name,gear:expeditionGearPreview(expeditionDefinition(expedition.expeditionId),expedition.id),rewards:normalizeExpeditionPackage(expeditionDefinition(expedition.expeditionId),expedition.rewardPackage),note:expedition.rewardPreview})
  }

  if(tab==='Boss Challenges'){
    if(bossBattle)return <BattlePreview stage={bossBattle} teamIds={activeTeamIds.map(id=>activeTeam.includes(id)?id:null)} onExit={()=>setBossBattle(null)} onClear={seed=>{dispatch({type:'boss/clear',payload:{aspect:bossBattle.chapter.aspect,difficulty:bossBattle.stage,seed}});setBossBattle(null);addToast({title:'Boss challenge completed'})}}/>
    const available=availableBossAspects(now),aspect=available.includes(bossAspect)?bossAspect:available[0]
    const highest=gameState.bossChallenges?.highestCleared?.[aspect]??0,difficulty=Math.min(bossDifficulty,highest+1,bossDifficultyCap)
    const eligibility=bossChallengeStatus(gameState,aspect,difficulty,now),stage=makeBossStage(aspect,difficulty),boss=enemyRoster.find(enemy=>enemy.id===stage.bossId)
    return <div className="building-stack"><SectionHeading title="Rotating Aspect challenges" detail="First clears unlock the next difficulty and grant triple farming rewards. Attempts are unlimited."/>
    <Paper tone="soft" className="tower-preview boss-review environment-scene" data-aspect={aspect.toLowerCase()} style={environmentStyle('boss-'+aspect.toLowerCase(),getSpriteUrl('battlefields','boss-'+aspect.toLowerCase()))}><Sprite name={'enemies:'+enemySpriteKey(boss,'side')} size={200}/><div className="boss-review__detail"><h3 className="font-accent">{boss.name}</h3><span>{aspect} · Difficulty {difficulty}</span><UnitAbilityIcons unit={boss} size={42}/><p>{eligibility.remaining} / {dailyBossFarmLimit} repeat reward claims left today (UTC). {eligibility.firstClear?'First-clear reward available.':eligibility.canClaim?'Farming reward available.':'Practice only — daily repeat rewards exhausted.'}</p></div></Paper>
    <div className="gear-filters"><label>Aspect <select value={aspect} onChange={e=>{setBossAspect(e.target.value);setBossDifficulty(1)}}>{available.map(a=><option key={a}>{a}</option>)}</select></label><label>Difficulty <select value={difficulty} onChange={e=>setBossDifficulty(Number(e.target.value))}>{Array.from({length:Math.min(bossDifficultyCap,highest+1)},(_,i)=><option key={i+1} value={i+1}>{i+1}{i+1<=highest?' · Cleared':''}</option>)}</select></label><Badge>{activeTeam.length}/5 selected heroes</Badge><Button disabled={!activeTeam.length} onClick={()=>setBossBattle(stage)}>Challenge Boss</Button></div></div>
  }
  if (tab === 'Expeditions') {
    const expedition = selectedOffer
    const capacity=expeditionOfferCount(gameState)
    const availableHeroes=ownedHeroes.filter(hero=>!busyExpeditionHeroes.has(hero.id)&&!workforceHeroes.has(hero.id))
    const invalidTeam=assignedHeroes.some(id=>!availableHeroes.some(hero=>hero.id===id))
    return (
      <div className="building-stack expedition-board">
        <SectionHeading title="Expedition board" detail="Each dispatch costs 1 Energy. Offers are replaced when returning rewards are collected." />
        <Paper tone="soft" className="expedition-board__status"><span><Sprite name="resources:expedition-energy" size={28}/> <strong>{gameState.resources.expeditionEnergy} / {gameState.resources.expeditionEnergyCap} Energy</strong></span><span>{offers.length} offers · {activeExpeditions.length} active · {capacity} slots</span><Button size="small" disabled={!offers.length||gameState.resources.starseal<expeditionRerollCost} onClick={()=>{dispatch({type:'expedition/reroll'});setSelectedOfferIndex(0);setAssignedHeroes([])}}><Sprite name="resources:starseal" size={20}/> Reroll · {expeditionRerollCost}</Button><small>{gameState.resources.starseal.toLocaleString()} Starseals owned</small></Paper>
        <div className="expedition-board__layout"><div className="expedition-list">
          {offers.length?offers.map((id,index)=>{const offer=expeditionDefinition(id);if(!offer)return null;return <button type="button" className={'expedition-offer'+(offerIndex===index?' is-selected':'')} aria-pressed={offerIndex===index} key={index+':'+id} onClick={()=>{setSelectedOfferIndex(index);setAssignedHeroes([])}}><img src={getSpriteUrl('expeditions',expeditionArtworkAspect(offer))} alt=""/><div><strong>{offer.name}</strong><small>{offer.rewardPreview} · {formatRemaining(offer.durationSeconds*1000)}</small><small>{offer.minHeroes}–{offer.maxHeroes} heroes</small></div><Sprite name={'ranks:'+offer.rank} size={34}/></button>}):<EmptyState icon={<Compass size={20}/>} title="All slots dispatched" description="Claim an expedition to receive a new offer." size="compact"/>}
        </div>
        {expedition&&<Paper tone="ornate" className="expedition-assignment">
          <div className="expedition-detail-header"><img className="expedition-destination-art" src={getSpriteUrl('expeditions',expeditionArtworkAspect(expedition))} alt=""/><div><h3>{expedition.name}</h3><span>Rank {expedition.rank} · {formatRemaining(expedition.durationSeconds*1000)}</span><small>Guaranteed {['A','S'].includes(expedition.rank)?'Uncommon':'Common'} equipment</small></div></div>
          <SectionHeading title="Guaranteed resource"/><RewardItems rewards={expeditionRewardItems(expedition.rewards.slice(0,1))} compact/><SectionHeading title="Possible additional resources (35% each)"/><RewardItems rewards={expeditionRewardItems(expedition.rewards.slice(1))} compact/>
          <SectionHeading title="Assign expedition team" detail={assignedHeroes.length + ' / '+expedition.maxHeroes+' selected · minimum '+expedition.minHeroes+' · '+(expeditionBonusChance(gameState,expedition,assignedHeroes.length)*100).toFixed(1)+'% shared bonus chance'} />
          <div className="trading-post-heroes expedition-roster">{ownedHeroes.map(hero=>{
            const busy=busyExpeditionHeroes.has(hero.id)||workforceHeroes.has(hero.id)
            const selected=assignedHeroes.includes(hero.id)
            return <div key={hero.id} data-busy={busy}><RosterHeroCard hero={hero} showProgress={false} selected={selected} onClick={!selected&&(busy||assignedHeroes.length>=expedition.maxHeroes)?undefined:()=>toggleAssignedHero(hero.id)}/><small>{busyExpeditionHeroes.has(hero.id)?'On expedition':workforceHeroes.has(hero.id)?'Assigned to workforce':selected?'Selected':'Available'}</small></div>
          })}</div>
          <div className="expedition-selected-summary"><span><strong>{expedition.rewardPreview}</strong><small>{invalidTeam?'Remove unavailable heroes before dispatch.':'1 Energy · '+expedition.minHeroes+'–'+expedition.maxHeroes+' heroes'}</small></span><Button disabled={gameState.resources.expeditionEnergy<1 || assignedHeroes.length<expedition.minHeroes || assignedHeroes.length>expedition.maxHeroes || invalidTeam} onClick={dispatchExpedition}>Dispatch {assignedHeroes.length} hero(es)</Button></div>
        </Paper>}</div>
        <SectionHeading title="Active expeditions" detail="Claim each return when its saved countdown finishes. Timers continue while away." />
        {rewardReveal && <Modal isOpen onClose={()=>setRewardReveal(null)} title="Expedition returned" eyebrow="HARBOUR" accent="var(--building-harbour)" size="compact"><div className="expedition-reward-reveal"><Sprite name="interface_rewards:chest_silver" size={146}/><h3 className="font-accent">{rewardReveal.name}</h3><SectionHeading title="Expedition rewards"/><RewardItems rewards={expeditionRewardItems(rewardReveal.rewards.guaranteed)} note={rewardReveal.note}/><SectionHeading title="Equipment received"/><div><Sprite name={rewardReveal.gear.spriteId} size={56}/><strong>{rewardReveal.gear.name}</strong> · {rewardReveal.gear.rarity} · Lv. 1</div><SectionHeading title="Bonus materials"/>{rewardReveal.rewards.configured ? rewardReveal.rewards.bonus.length ? <RewardItems rewards={expeditionRewardItems(rewardReveal.rewards.bonus)}/> : <p>No bonus this expedition.</p> : <p className="building-note">One shared bonus roll per expedition. Chance and material amounts are not yet authored.</p>}<Button onClick={()=>setRewardReveal(null)}>Continue</Button></div></Modal>}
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
        <Paper tone="raised" className="descent-preview environment-scene" style={environmentStyle("activity/endless-descent")}>
          <span className="building-eyebrow">CURRENT CHALLENGE</span><h3 className="font-accent">Depth {depth}</h3>
          <p>Prepare your current five-hero team for the next encounter. Enemy scaling and reward checkpoints remain to be designed.</p>
          <Button onClick={() => { setDepth(value => value + 1); setBestDepth(value => Math.max(value, depth + 1)); addToast({ title: 'Depth preview advanced', description: 'You reached Depth ' + (depth + 1) + ' in the local preview.' }) }}>Preview next depth</Button>
        </Paper>
        <p className="building-note">This only advances the depth counter. Combat, defeat rules, retry behaviour and reward checkpoints are not connected.</p>
      </div>
    )
  }

  if (tab === 'Aspect Towers') {
    const towerHeroes = ownedHeroes.filter(hero => hero.aspect === tower)
    const towerOpen=availableBossAspects(now).includes(tower)
    const schedule = demoHarbourActivities.towers.find(item => item.aspect === tower)
    return (
      <div className="building-stack">
        <SectionHeading title="Aspect Towers" detail="Only heroes matching the tower's Aspect may enter. One tower is featured per weekday; all five open on weekends." />
        <SegmentedControl value={tower} onChange={setTower} options={demoHarbourActivities.towers.map(item => item.aspect)} />
        <Paper tone="soft" className="tower-preview environment-scene" data-aspect={tower.toLowerCase()} style={environmentStyle('towers/'+tower.toLowerCase()+'-tower',getSpriteUrl('background','hero-preview/'+tower.toLowerCase()))}>
          <span className="building-eyebrow"><Sprite name={"aspects:"+tower} size={38}/> {tower.toUpperCase()} TOWER</span><h3 className="font-accent">Trial of {tower}</h3>
          <p>{schedule.day} rotation · {towerOpen?'Open today (UTC)':'Closed today (UTC)'} · {towerHeroes.length} owned matching heroes</p>
          <div className="tower-hero-grid">{towerHeroes.length?towerHeroes.map(hero=><RosterHeroCard key={hero.id} hero={hero} showProgress={false}/>):<p>No owned {tower} heroes yet.</p>}</div>
          <p>Team preview only — tower combat is not connected.</p>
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
  const idleRate=economy.idleAetherPerMinute*1.25**(idleCampaign.chapter-1)*rewardBonus(gameState.account.level)
  const pendingIdleAether = Math.round(Math.min(720,idleElapsedMinutes) * idleRate)
  const idleRewardReady = idleElapsedMinutes >= 15
  const stageInfo = { ...chapter.stages.find(item => item.stage === selectedStage), chapter }
  const waves = createEncounterWaves(stageInfo)
  const activeWave=Math.min(selectedWave,Math.max(0,waves.length-1))
  const isBossStage = stageInfo.boss
  const canPreviewFormation = stageInfo.formationKnown
  if (battleOpen && !clearedStages.includes(selectedStage)) {
    return <BattlePreview key={`${chapterNumber}:${selectedStage}:${battleOpen}`} canNext={!tutorialActive && ! (battleOpen === 'sandbox') && selectedStage < chapter.stages.length} stage={stageInfo} teamIds={activeTeamIds.map(id => activeTeam.includes(id) ? id : null)} sandbox={battleOpen === "sandbox"} onExit={() => setBattleOpen(false)} onClear={(seed, next = false) => {
      if(battleOpen==='sandbox'){setBattleOpen(false);return}
      dispatch({ type: 'campaign/clear-stage', payload: {stage:selectedStage,chapter:chapterNumber,teamIds:activeTeam,seed} })
      if(!next || selectedStage===chapter.stages.length)setBattleOpen(false)
      addToast({ title: chapterNumber===1&&selectedStage===2&&!gameState.campaign.clearedStages.includes(2)?'Tutorial: Check your mailbox':'Stage cleared', description: chapterNumber===1&&selectedStage===2&&!gameState.campaign.clearedStages.includes(2)?'The Sanctuary Keepers have sent you a welcome gift. Claim it from your mailbox.':'Stage '+selectedStage+' cleared.' })
    }} />
  }
  return (
    <div className="building-stack">
      <SectionHeading title={<><Sprite name="actions:main-story-quest" size={28}/> Campaign</>} detail={`Chapter ${chapterNumber} · ${chapter.stages.length} stages · ${waves.length} ${waves.length===1?'wave':'waves'} per stage.`} />
      <section className="campaign-idle-section">
        <SectionHeading title="Offline campaign rewards" detail="Your campaign continues to gather Aether while you are away." />
        <Paper tone="soft" className="campaign-idle-card">
          <div className="campaign-idle-card__overview"><Sprite name="actions:offline-campaign-reward" size={84} className="campaign-idle-card__chest"/>
            <span className="building-eyebrow">ONGOING CAMPAIGN</span>
            <h3 className="font-accent">Chapter {idleCampaign.chapter}</h3>
            <p>Currently idling in Chapter {idleCampaign.chapter}, earning <strong>{idleRate.toLocaleString(undefined,{maximumFractionDigits:2})} Aether / minute</strong>.</p>
          </div>
          <div className="campaign-idle-card__footer">
            <div className="campaign-idle-card__amount">
              <span>Uncollected Aether</span>
              <RewardItems rewards={[{id:"aether",amount:pendingIdleAether}]} compact/>
              <small>{Math.min(720,idleElapsedMinutes)} minute(s) accumulated · {Math.floor((Math.min(720,idleElapsedMinutes)+(idleCampaign.accountXpRemainderMinutes??0))/12)} Account XP ready</small>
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
      <div className="campaign-header environment-scene" style={environmentStyle("activity/campaign-world")} data-aspect={chapter.aspect.toLowerCase()}>
        <div><span className="building-eyebrow"><Sprite name={"aspects:"+chapter.aspect} size={26}/> CURRENT CHAPTER</span><h3 className="font-accent">Chapter {chapterNumber} — {chapter.name}</h3></div>
        <Badge>{clearedStages.length} / {chapter.stages.length} cleared</Badge>
      </div>
      <div className="campaign-stages">{chapter.stages.map(item => (
        <Button key={item.stage} size="small" variant={selectedStage === item.stage ? 'selected' : clearedStages.includes(item.stage) ? 'primary' : 'quiet'}
          disabled={item.stage!==selectedStage||clearedStages.includes(item.stage)} onClick={() => setSelectedWave(0)}>
          {item.stage}{item.stage > maxUnlockedStage ? <Sprite name="interface_rewards:lock" size={18}/> : item.boss ? ' ★' : ''}
        </Button>
      ))}</div>
      <Paper tone="ornate" className="stage-preview" data-aspect={chapter.aspect.toLowerCase()}>
        <span className="building-eyebrow">CHAPTER {chapterNumber} · STAGE {selectedStage}{isBossStage ? ' · ELITE MILESTONE' : ''}</span>
        <h3 className="font-accent">{isBossStage ? 'Elite at the Threshold' : chapter.name}</h3>
        <p>{stageInfo.waves ? stageInfo.waves + (stageInfo.waves===1?' wave · ':' waves · ') : 'Wave count not yet specified · '}{canPreviewFormation ? stageInfo.enemiesPerWave + ' enemies per wave' : 'Enemy formation not yet specified'}</p>
        <SegmentedControl value={String(activeWave)} onChange={value => setSelectedWave(Number(value))} options={waves.map((wave,index) => ({value:String(index),label:'Wave '+(index+1)+' · '+wave.length}))}/>
        <div className="stage-field" style={{'--stage-art': `url(${getSpriteUrl('battlefields',stageInfo.chapter.aspect)})`}}>
          {[['Front row',FORMATION_ORDER.slice(0,2)],['Back row',FORMATION_ORDER.slice(2)]].map(([label,positions])=><section key={label}><h4>{label}</h4><div className="stage-field__slots">{positions.map(position=>{
            const unit=waves[activeWave]?.find(entry=>entry.position===position)
            return <div key={position} className="stage-field__slot" data-aspect={unit?.hero.aspect.toLowerCase()} data-occupied={Boolean(unit)}>{unit ? <><Sprite name={'enemies:'+enemySpriteKey(unit.hero,'side')} size={100}/><strong>{unit.hero.name}</strong><small>{unit.hero.classification} · {unit.hero.aspect}</small><UnitAbilityIcons unit={unit.hero} size={24}/></> : <small>Empty</small>}<span>{position}</span></div>
          })}</div></section>)}
        </div>
        <div className="stage-rewards"><span><Sprite name={"interface_rewards:chest_"+(isBossStage?"gold":"silver")} size={36}/> Reward preview</span><RewardItems rewards={[{id:"aether"},{id:"experience-wisp"},{id:aspectMaterialId(chapter.aspect,1)},...(!clearedStages.includes(selectedStage)?[{id:'building-supplies',amount:5}]:[])]} note="Illustrative reward types; quantities TBD."/></div>
        <Button className={tutorialActive?'tutorial-action':undefined} disabled={clearedStages.includes(selectedStage)||!canPreviewFormation || selectedStage > maxUnlockedStage || activeTeam.length === 0} onClick={() => setBattleOpen('campaign')}>{clearedStages.includes(selectedStage) ? 'Stage completed' : !canPreviewFormation ? 'Formation not authored' : activeTeam.length === 0 ? 'Assign a team in Hero Hall' : 'Enter battle'}</Button>
        {!tutorialActive&&<Button variant="quiet" disabled={activeTeam.length === 0} onClick={() => setBattleOpen('sandbox')}>5-enemy combat sandbox</Button>}
      </Paper>
      <p className="building-note">Chapter 1 has one wave, Chapter 2 has two, and later chapters have three. Every fifth stage features an Elite in the final wave. The sandbox never advances campaign progress.</p>
    </div>
  )
}

function Lighthouse({tab}) {
  const {state}=useGame()
  const {now}=usePlaygroundClock()
  const {energy,cap,interval,full,elapsed,next,untilFull,rateMultiplier}=energySnapshot(state,now)
  const lighthouse=state.sanctuary.buildings.find(b=>b.buildingId==='lighthouse')
  const staffed=lighthouse.workspaces.filter(w=>w.assignedHeroId).length
  const effectiveWorkforce=workforceMultiplier(state,'lighthouse','Lighthouse')
  const countdown=full?'Storage full':formatEnergyDuration(next)
  if(tab==='Records')return <div className="building-stack">
    <SectionHeading title="Energy records" detail="Current recharge breakdown · historical collection records are not tracked."/>
    <div className="building-stat-grid"><StatCard label="Stored Energy" value={energy+' / '+cap} icon={<Sprite name="resources:expedition-energy" size={32}/>}/><StatCard label="Next Energy" value={countdown} icon={<Compass size={22}/>}/><StatCard label="Time until full" value={full?'Full':formatEnergyDuration(untilFull)} icon={<Shield size={22}/>}/></div>
    <Paper tone="soft" className="lighthouse-records">
      <h3>Regeneration breakdown</h3>
      <dl><div><dt>Base interval</dt><dd>{formatEnergyDuration(economy.energyRegenMinutes*60000)}</dd></div><div><dt>Beacon Keepers</dt><dd>{staffed} / {lighthouse.workspaces.length} staffed</dd></div><div><dt>Effective workforce (including building and account bonuses)</dt><dd>{effectiveWorkforce.toFixed(2)}×</dd></div><div><dt>Regeneration speed</dt><dd>{rateMultiplier.toFixed(2)}× base</dd></div><div className="lighthouse-records__total"><dt>Current interval per Energy</dt><dd>{formatEnergyDuration(interval)}</dd></div></dl>
      <p className="building-note">Energy regenerates automatically, including offline time, up to {cap}. Each Harbour dispatch costs 1 Energy. Time spent at capacity is not banked.</p>
    </Paper>
  </div>
  return <div className="building-stack"><SectionHeading title="Expedition Energy" detail="The Lighthouse supplies Energy for Harbour dispatches."/>
    <Paper tone="soft" className="lighthouse-energy">
      <div className="lighthouse-energy__storage"><Sprite name="resources:expedition-energy" size={80}/><div><span className="building-eyebrow">STORED ENERGY</span><h3>{energy} / {cap}</h3><span>{full?'Ready · storage full':cap-energy+' Energy to capacity'}</span><ProgressBar value={energy} max={cap} label="Stored Expedition Energy"/></div></div>
      <div className="lighthouse-energy__recharge"><span className="building-eyebrow">NEXT ENERGY</span><h3>{countdown}</h3>{!full&&<ProgressBar value={elapsed} max={interval} label="Progress to next Energy"/>}<span>{full?'Recharge resumes after spending Energy':'Full in '+formatEnergyDuration(untilFull)}</span></div>
    </Paper>
    <div className="building-stat-grid"><StatCard label="Recharge interval" value={formatEnergyDuration(interval)} icon={<Compass size={22}/>}/><StatCard label="Regeneration speed" value={rateMultiplier.toFixed(2)+'×'} icon={<ArrowUpRight size={22}/>}/><StatCard label="Cost per dispatch" value="1 Energy" icon={<Sprite name="resources:expedition-energy" size={28}/>}/></div>
    <p className="building-note">Assign Beacon Keepers in Workspaces to improve regeneration speed. Energy is stored automatically up to capacity, including offline.</p>
  </div>
}


function archiveArtwork(category, entry) {
  if (!entry.discovered) return 'interface_rewards:lock'
  switch (category) {
    case 'Heroes': return 'heroes:'+entry.id+'/'+entry.id+'_portrait'
    case 'Enemies': return 'enemies:'+enemySpriteKey(entry,'circle')
    case 'Buildings': return 'buildings:'+entry.id
    case 'Aspects': return 'aspects:'+entry.name
    case 'Statuses': return 'status-icons:'+entry.name
    case 'Reactions': return entry.sprite
    case 'Materials': return entry.sprite ?? 'resources:'+entry.id.replace(/^material-/,'')
    case 'Equipment': return entry.sprite
    case 'Companions': return 'companions:'+entry.aspect?.toLowerCase()+'_circle'
    default: return null
  }
}
function ArchiveArt({category,entry,size=42}) {
  const sprite = entry.discovered && size>=128 && category==='Enemies' ? 'enemies:'+enemySpriteKey(entry,'full') : entry.discovered && size>=128 && category==='Companions' ? 'companions:'+entry.aspect.toLowerCase()+'_full' : archiveArtwork(category,entry)
  if (!sprite) return <BookOpen size={size}/>
  const [group,key] = sprite.split(':')
  return getSpriteUrl(group,key) ? <Sprite name={sprite} size={size}/> : <BookOpen size={size}/>
}
function Archive({ tab,visualStep }) {
  const {state:gameState} = useGame()
  const [category, setCategory] = useState(visualStep?.archiveCategory??'Heroes')
  const [filterMode, setFilterMode] = useState('All')
  const [group,setGroup]=useState('All')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState('tessa')
  const allowedCategories = tab === 'Bestiary' ? ['Enemies'] : tab === 'Reference'
    ? ['Aspects', 'Statuses', 'Reactions', 'Materials']
    : ['Heroes', 'Enemies', 'Equipment', 'Companions', 'Aspects', 'Statuses', 'Materials', 'Buildings']

  const activeCategory = allowedCategories.includes(category) ? category : allowedCategories[0]

  const categories = {
    Heroes: demoHeroes.map(hero => ({
      id: hero.id,
      aspect: hero.aspect,
      name: hero.name + ' — ' + hero.title,
      description: hero.role,
      metadata: hero.aspect + ' · ' + hero.rank + ' Rank · ' + hero.primary,
      discovered: tab !== 'Discoveries' || gameState.heroes.ownedHeroIds.includes(hero.id),
    })),
    Enemies: enemyRoster.map(enemy => ({...enemy, description: enemy.role, metadata: enemy.aspect+' · '+enemy.classification, discovered: (gameState.campaign.discoveredEnemyIds ?? []).includes(enemy.id)})),
    Equipment: equipmentRoster.map(item=>({ id:item.id,name:item.name,description:item.type+' equipment',metadata:item.slot+' · '+item.primary+' · '+item.baseRarity+'–'+item.maxRarity,definition:item,group:item.slot,sprite:item.spriteId,discovered:(gameState.equipment?.discoveredDefinitionIds??[]).includes(item.id) })),
    Companions: demoCompanions.map(companion=>({...companion,metadata:companion.aspect+' · '+companion.role,discovered:tab!=='Discoveries'||previewCompanionOwnedIds(gameState).includes(companion.id)})),
    Aspects: demoArchiveEntries.aspects,
    Statuses: demoArchiveEntries.statuses,
    Reactions: reactionReference,
    Materials: resources.map(resource=>({id:'material-'+resource.id,name:resource.name,description:resource.description,metadata:resource.category,group:resource.category,sources:resource.sources,uses:resource.uses,sprite:resource.sprite,discovered:true})),
    Buildings: buildings.map(building => {const access=buildingAccess(gameState,building.id),rule=buildingUnlockRules[building.id];return ({
      id: building.id,
      name: building.name,
      description: building.description,
      metadata: access.unlocked ? 'Available · Level '+(gameState.sanctuary.buildings.find(b=>b.buildingId===building.id)?.level??1) : access.reason,
      details: rule?.start?'Available from the start':rule?.summons?'Complete '+rule.summons+' summon(s)':rule?.stage?'Unlock requirement: Clear '+rule.chapter+'-'+rule.stage:rule?.deferred?'Unlock conditions not yet finalized':undefined,
      discovered: true,
    })}),
  }

  const categoryEntries=categories[activeCategory]??[]
  const recorded=categoryEntries.filter(entry=>entry.discovered).length
  const tracksDiscovery=activeCategory==='Enemies'||activeCategory==='Equipment'||(tab==='Discoveries'&&['Heroes','Companions'].includes(activeCategory))
  const groups=[...new Set(categoryEntries.filter(e=>e.discovered&&e.group).map(e=>e.group))]
  const {matches,visible:entries}=archiveMatches(categoryEntries,{category:activeCategory,query,mode:tab==='Discoveries'?filterMode:'All',group})
  const selectedEntry = entries.find(entry => entry.id === selectedId) ?? entries[0]
  const selectedHero=activeCategory==='Heroes'&&selectedEntry?.discovered?demoHeroes.find(hero=>hero.id===selectedEntry.id):null
  const selectedUnit=selectedHero??(activeCategory==='Enemies'&&selectedEntry?.discovered?selectedEntry:null)
  const detail = tab === 'Bestiary' ? 'Encounter creatures in combat to reveal their complete entries.' : tab === 'Discoveries'
    ? 'Browse recorded entries and concealed discoveries.'
    : tab === 'Reference'
      ? 'A quick reference for Aspects, status effects, reactions and important materials.'
      : 'An informative catalogue of the sanctuary and the world beyond it.'

  return (
    <div className="building-stack archive-screen">
      <SectionHeading title={tab === 'Bestiary' ? 'Bestiary' : tab === 'Discoveries' ? 'Discoveries' : tab === 'Reference' ? 'Field reference' : 'World catalogue'} detail={detail} />
      <div className="archive-toolbar">
        {allowedCategories.length>1&&<SegmentedControl value={activeCategory} onChange={value=>{setCategory(value);setQuery('');setGroup('All');setSelectedId(null)}} options={allowedCategories} size="small" />}
        {tab === 'Discoveries' && <SegmentedControl value={filterMode} onChange={setFilterMode} options={['All', 'Discovered', 'Undiscovered']} size="small" />}
        {tab==='Discoveries'&&activeCategory==='Companions'&&<small>Preview collection · not saved</small>}<small className="archive-count">{tracksDiscovery?recorded+' / '+categoryEntries.length+' recorded':categoryEntries.length+' entries'}{query.trim()||group!=='All'||(tab==='Discoveries'&&filterMode!=='All')?' · '+matches.length+' matches':''}</small>
      </div>
      <div className="archive-search-row"><label className="building-search"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} aria-label={'Search '+activeCategory.toLowerCase()} placeholder={'Search ' + activeCategory.toLowerCase()} /></label>{groups.length>1&&<select aria-label={activeCategory==='Equipment'?'Filter by slot':'Filter by material category'} value={group} onChange={e=>{setGroup(e.target.value);setSelectedId(null)}}><option value="All">{activeCategory==='Equipment'?'All slots':'All material categories'}</option>{groups.map(g=><option key={g} value={g}>{g[0].toUpperCase()+g.slice(1)}</option>)}</select>}</div>
      <div className="archive-layout" data-category={activeCategory.toLowerCase()}>
        <div key={activeCategory} className={activeCategory==='Heroes'?'archive-list archive-hero-grid hero-roster-grid':'archive-list'} tabIndex={0} aria-label={activeCategory+' entries'}>
          {entries.length ? entries.map(entry => activeCategory==='Heroes' ? <RosterHeroCard key={entry.id} hero={entry.discovered?demoHeroes.find(hero=>hero.id===entry.id):undefined} locked={!entry.discovered} showProgress={false} selected={selectedEntry?.id===entry.id} onClick={()=>setSelectedId(entry.id)}/> : (
            <button type="button" className={selectedEntry?.id === entry.id ? 'archive-entry is-selected' : 'archive-entry'} key={entry.id} aria-pressed={selectedEntry?.id===entry.id} onClick={() => setSelectedId(entry.id)}>
              <span className="archive-entry__icon"><ArchiveArt entry={entry} category={activeCategory} size={38}/></span>
              <span><strong>{entry.discovered ? entry.name : entry.count+' undiscovered entries'}</strong>{entry.discovered&&<small>{entry.metadata}</small>}</span>
              {tracksDiscovery&&entry.discovered&&<Badge variant="neutral">Recorded</Badge>}
            </button>
          )) : <EmptyState icon={<Search size={18} />} title="No entries found" description="Try another search or category filter." size="compact" />}
        </div>
        <div className="archive-detail-column" key={selectedEntry?.id??activeCategory} tabIndex={0} aria-label="Entry details">
        {selectedEntry && <Paper tone="soft" className="archive-detail" data-aspect={selectedEntry.discovered?(selectedEntry.aspect??(activeCategory==="Aspects"?selectedEntry.name:undefined))?.toLowerCase():undefined}>
          <div className="archive-detail__header"><span className="building-eyebrow">{activeCategory.toUpperCase()}</span><Badge variant={selectedEntry.discovered ? 'neutral' : 'gold'}>{selectedEntry.discovered ? (tracksDiscovery?'Recorded':'Reference') : 'Undiscovered'}</Badge></div>
          <div className={'archive-detail__identity'+(selectedHero?' archive-detail__identity--hero':'')}>
            <div className="archive-detail__art">{selectedHero?<Sprite name={'heroes:'+selectedHero.id+'/'+selectedHero.id+'_full'} size={164}/>:<ArchiveArt entry={selectedEntry} category={activeCategory} size={128}/>}</div>
            <div className="archive-detail__copy"><h3 className="font-accent">{selectedHero?selectedHero.name:selectedEntry.discovered?selectedEntry.name:selectedEntry.count?selectedEntry.count+' undiscovered entries':'Undiscovered entry'}</h3>
            {selectedHero&&<strong>{selectedHero.title}</strong>}
            {selectedUnit&&<div className="archive-detail__tags"><span><Sprite name={'aspects:'+selectedUnit.aspect} size={26}/>{selectedUnit.aspect}</span>{selectedHero&&<span><Sprite name={'ranks:'+selectedHero.rank} size={26}/>{selectedHero.rank} rank</span>}<span><Sprite name={'attributes:'+selectedUnit.primary} size={26}/>{selectedUnit.primary}</span>{!selectedHero&&<span>{selectedUnit.classification}</span>}</div>}
            <p>{selectedEntry.discovered ? <SkillDescription text={selectedEntry.description}/> : "Discover entries in the game to reveal their information."}</p>
            {selectedEntry.discovered && !selectedUnit && selectedEntry.metadata && <small>{activeCategory==='Reactions'?<SkillDescription text={selectedEntry.metadata}/>:selectedEntry.metadata}</small>}</div>
          </div>
          {selectedUnit&&<><h4>Base combat attributes</h4><div className="archive-base-stats">{['Power','Magic','Focus','Health','Defence','Speed'].map(label=><StatCard key={label} label={label} value={selectedUnit[label.toLowerCase()].toLocaleString()} icon={<Sprite name={( ['Power','Magic','Focus'].includes(label)?'attributes:':'stats:')+label.toLowerCase()} size={28}/>}/>)}</div><h4>Abilities</h4>{<div className="archive-skills">{unitAbilities(selectedUnit).map(({skill,slot})=><HeroSkillCard key={slot} hero={selectedUnit} skill={skill} slot={slot} artworkSize={56} label={slot==='basic'?'Basic Attack':slot==='ultimate'?'Ultimate':'Passive'}/>)}</div>}</>}
          {selectedEntry.discovered&&selectedEntry.definition&&<><h4>Equipment properties</h4><div className="archive-detail__facts"><strong><Sprite name={statSprite(selectedEntry.definition.mainStat)} size={24}/> {statLabel(selectedEntry.definition.mainStat)} · Main stat</strong><div className="archive-detail__tags"><RarityMark rarity={selectedEntry.definition.baseRarity}/><span>to</span><RarityMark rarity={selectedEntry.definition.maxRarity}/></div></div>{selectedEntry.definition.weaponEffectId&&<><WeaponEffectText definition={selectedEntry.definition} rarity={selectedEntry.definition.baseRarity}/><small>Base rarity proc chance shown. At {selectedEntry.definition.maxRarity}: {getEquipmentWeaponProcChance(selectedEntry.id,selectedEntry.definition.maxRarity)}% before applicable modifiers.</small></>}{selectedEntry.definition.setId&&<div className="archive-detail__facts"><strong>{equipmentSets[selectedEntry.definition.setId]?.name}</strong><p>2 pieces: +5% primary attribute. 4 pieces: +5% Health and Defence.</p></div>}{selectedEntry.definition.family==='starter'&&<small>Starter equipment · stats only</small>}</>}
          {selectedEntry.discovered&&(selectedEntry.sources||selectedEntry.uses)&&<div className="archive-detail__facts">{selectedEntry.sources&&<div><strong>Sources</strong><p>{selectedEntry.sources}</p></div>}{selectedEntry.uses&&<div><strong>Uses</strong><p>{selectedEntry.uses}</p></div>}</div>}
          {selectedEntry.discovered && selectedEntry.details && <div className="archive-detail__facts">{selectedEntry.details}</div>}
        </Paper>}
        {activeCategory === 'Aspects' && <Paper tone="soft" className="archive-aspect-diagram"><a href={findAssetUrl('aspect-advantages-768x512')} target="_blank" rel="noreferrer"><img src={findAssetUrl('aspect-advantages-256x171')} alt="Aspect advantage diagram · open full size"/></a><div><h4>Aspect advantages</h4><p>Verdant → Tidal → Machine → Verdant. Hollow and Radiant oppose one another.</p><small>Select the diagram to enlarge it.</small></div></Paper>}
        </div>
      </div>
    </div>
  )
}

function Alchemy({tab}) {
  if(tab==='Conversion')return <div className="building-stack"><SectionHeading title="Material conversion" detail="Future feature · recipes and exchange costs are not yet defined."/><Paper tone="soft" className="alchemy-conversion-preview"><Sprite name="buildings:alchemical-laboratory" size={108}/><div><h3>Conversion is not available</h3><p>Use Production or Workspaces to select and collect passive materials. No resources are consumed here.</p></div></Paper></div>
  return <div className="building-stack"><SectionHeading title="Material production" detail="Choose one unlocked output. Stored production is retained separately for each material."/><SelectableProductionPanel id="alchemical-laboratory" showStoredOutputs/></div>
}

function CompanionPreviewCard({companion,selected,level,onClick}) {
  return <button type="button" className={'companion-card'+(selected?' is-selected':'')} aria-pressed={selected} onClick={onClick}><span className={'companion-card__orb aspect-'+companion.aspect.toLowerCase()}><Sprite name={'companions:'+companion.aspect.toLowerCase()+'_circle'} size="100%"/></span><strong>{companion.name}</strong><small>{companion.aspect} · {level===null?'Not owned': 'Lv. '+level}</small></button>
}

function Spirits({ tab }) {
  const addToast = useToast()
  const { state: gameState } = useGame()
  const ownedIds = previewCompanionOwnedIds(gameState)
  const [selectedId, setSelectedId] = useState('mossling')
  const [feedSpent, setFeedSpent] = useState(0)
  const feed = Math.max(0, (gameState.resources.companionFeed ?? 0) - feedSpent)
  const balanceStrip = <BuildingResourceStrip buildingId="spirit-sanctuary" resources={gameState.resources} overrides={{companionFeed:feed}} preview={feedSpent>0}/>
  const [levels, setLevels] = useState(() => gameState.playground.scenario === 'fresh' ? {} : { mossling: 12, tidekit: 4, 'clockwork-mote': 1 })
  const owned = demoCompanions.filter(companion => ownedIds.includes(companion.id))
  const choices=tab==='Development'?owned:demoCompanions
  const selected=choices.find(companion=>companion.id===selectedId)??choices[0]
  const card=companion=><CompanionPreviewCard key={companion.id} companion={companion} selected={selected?.id===companion.id} level={ownedIds.includes(companion.id)?levels[companion.id]??1:null} onClick={()=>setSelectedId(companion.id)}/>

  function levelUp() {
    if (feed < 25 || !selected || !ownedIds.includes(selected.id)) return
    setFeedSpent(value => value + 25)
    setLevels(current => ({ ...current, [selected.id]: (current[selected.id] ?? 1) + 1 }))
    addToast({ title: selected.name + ' developed', description: 'Companion level increased by one in this preview.' })
  }

  if (tab === 'Development') {
    if(!selected)return <div className="building-stack">{balanceStrip}<EmptyState icon={<PawPrint size={26}/>} title="No companions available to develop" description="Companion acquisition is not implemented yet."/></div>
    return (
      <div className="building-stack spirit-screen">
        {balanceStrip}
        <SectionHeading title="Companion development" detail="Companions can be developed with Companion Feed. They do not have hunger or maintenance timers." />
        <div className="companion-grid">{owned.map(card)}</div>
        <Paper tone="soft" className="companion-development-panel" data-aspect={selected.aspect.toLowerCase()}>
          <div className="hero-selected-panel__header"><div><span className="building-eyebrow">{selected.aspect.toUpperCase()} · {selected.role.toUpperCase()}</span><h3 className="font-accent">{selected.name}</h3></div><Badge variant="gold">{ownedIds.includes(selected.id) ? 'Lv. '+(levels[selected.id] ?? 1) : 'Locked'}</Badge></div>
          <div className="companion-showcase"><Sprite name={"companions:"+selected.aspect.toLowerCase()+"_full"} size={144}/><p>{selected.description}</p></div>
          <div className="companion-development-actions"><Button disabled={feed < 25 || !ownedIds.includes(selected.id)} onClick={levelUp}>Preview level up · 25 Feed</Button></div>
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
    <div className="building-stack spirit-screen">
      {balanceStrip}
      <SectionHeading title="Companion collection" detail={owned.length + ' preview-owned / '+demoCompanions.length+' profiles · acquisition is not implemented.'} />
      <div className="companion-grid">{demoCompanions.map(card)}</div>
      <Paper tone="soft" className="companion-development-panel" data-aspect={selected.aspect.toLowerCase()}>
        <div className="hero-selected-panel__header"><div><span className="building-eyebrow">{selected.aspect} · {selected.role}</span><h3 className="font-accent">{selected.name}</h3></div><Badge variant="gold">{ownedIds.includes(selected.id)?'Lv. '+(levels[selected.id]??1):'Not owned'}</Badge></div>
        <div className="companion-showcase"><Sprite name={"companions:"+selected.aspect.toLowerCase()+"_full"} size={144}/><p>{selected.description}</p></div>
        <p className="building-note">Companions are collection and development units. No hunger or upkeep mechanic is planned.</p>
      </Paper>
    </div>
  )
}

function Shrine({ tab }) {
  const {state:gameState,dispatch}=useGame()
  const [heroId,setHeroId]=useState(demoHeroes[0].id)
  const [quantity,setQuantity]=useState(1)
  const [confirm,setConfirm]=useState(false)
  const hero=demoHeroes.find(h=>h.id===heroId)
  const held=gameState.heroes.fragments?.[heroId]??0
  const sigils=gameState.resources.remembranceSigil??0
  const purchase=tab==='Shard Shop'
  const maxQuantity=purchase?Math.floor(sigils/economy.shrinePurchase):held
  const valid=Number.isSafeInteger(quantity)&&quantity>0&&quantity<=maxQuantity
  const displayQuantity=valid?quantity:0
  const sigilAmount=displayQuantity*(purchase?economy.shrinePurchase:economy.shrineExchange)
  const fragments={art:<HeroFragment hero={hero} size={38}/>,label:displayQuantity+' '+hero.name+(displayQuantity===1?' fragment':' fragments')}
  const sigil={art:<Sprite name="resources:remembrance-sigil" size={36}/>,label:sigilAmount+(sigilAmount===1?' Sigil':' Sigils')}
  return <div className="building-stack">
    <SectionHeading title={purchase?'Selected-hero shard shop':'Remembrance exchange'} detail={purchase?'Purchase fragments for any hero using Remembrance Sigils.':'Exchange hero-specific fragments for Remembrance Sigils. Fragments are not automatically reserved for promotion.'}/>
    <label className="building-field">Choose hero<select value={heroId} onChange={e=>{setHeroId(e.target.value);setConfirm(false)}}>{demoHeroes.map(h=><option key={h.id} value={h.id}>{h.name} — {h.title}</option>)}</select></label>
    <Paper tone="soft" className="shrine-hero-preview"><HeroFragment hero={hero} size={64}/><div><strong>{hero.name} — {hero.title}</strong><small>{gameState.heroes.ownedHeroIds.includes(heroId)?'Owned hero':'Not yet owned'} · {held.toLocaleString()} {held===1?'fragment':'fragments'} held</small></div></Paper>
    <div className="shrine-quantity"><label className="building-field">Quantity<input type="number" min="1" max={maxQuantity} step="1" value={quantity} onChange={e=>{setQuantity(Number(e.target.value));setConfirm(false)}}/></label><Button disabled={!maxQuantity} variant="quiet" onClick={()=>{setQuantity(maxQuantity);setConfirm(false)}}>Max · {maxQuantity}</Button></div>
    <ResourceExchangePreview spend={purchase?sigil:fragments} receive={purchase?fragments:sigil}/>
    {!valid&&<p className="building-note">{maxQuantity>0?'Enter a whole quantity from 1 to '+maxQuantity+'.':purchase?'Not enough Remembrance Sigils.':'No fragments available for this hero.'}</p>}
    {confirm&&valid&&<p className="building-note">Confirm the exchange for {hero.name}. <Button variant="quiet" size="small" onClick={()=>setConfirm(false)}>Cancel</Button></p>}
    <Button disabled={!valid} onClick={()=>{if(!confirm){setConfirm(true);return}dispatch({type:purchase?'shrine/purchase':'shrine/exchange',payload:{heroId,quantity}});setConfirm(false)}}>{confirm?'Confirm transaction':purchase?'Purchase fragments':'Exchange fragments'}</Button>
  </div>
}

function TradingPost({tab,visualStep}){
 const {state,dispatch}=useGame()
 const {now}=usePlaygroundClock()
 const [targets,setTargets]=useState({})
 const [selecting,setSelecting]=useState(()=>townShopOffers.find(o=>o.id===visualStep?.shopSelector)??null)
 const level=state.sanctuary.buildings.find(b=>b.buildingId==='trading-post')?.level??1
 const eligible=o=>demoHeroes.filter(h=>h.rank===o.rank&&state.heroes.ownedHeroIds.includes(h.id))
 return <div className="building-stack trading-post-stock"><SectionHeading title={tab+' stock'} detail={"Resets in "+shopResetCountdown(tab.toLowerCase(),now)+" · 00:00 UTC"}/>
 <div className="trading-post-grid">{townShopOffers.filter(o=>o.period===tab.toLowerCase()).map(o=>{
 const choices=shopResourceChoices(o),item=choices.find(r=>r.id===targets[o.id])??choices[0]??resources.find(r=>r.resourceKey===o.resource),heroes=eligible(o),hero=heroes.find(h=>h.id===targets[o.id])??heroes[0]
 const a=shopOfferAvailability(o,state.resources,state.shopPurchases,now,level)
 return <Paper key={o.id} tone="soft" className="trading-post-offer"><div className="shop-offer-art">{o.rank?(hero?<HeroFragment hero={hero} size={72}/>:<Sprite name={'ranks:'+o.rank} size={72}/>):<Sprite name={item?.sprite} size={72}/>}<span>×{o.quantity}</span></div><strong>{item?.name??o.rank+' hero shards'}</strong>
 <small>{level<o.minBuildingLevel?'Requires building level '+o.minBuildingLevel:a.remaining===0?'Sold out':a.remaining+' / '+o.limit+' purchases remaining'+(!a.affordable?' · Insufficient currency':'')}</small>
 {o.selection&&<Button variant="quiet" onClick={()=>setSelecting(o)}>Change material</Button>}
 {o.rank&&<Button variant="quiet" disabled={!heroes.length} onClick={()=>setSelecting(o)}>{hero?hero.name+' · Change hero':'No eligible owned heroes'}</Button>}
 <Button className="shop-purchase-button" disabled={!a.affordable||(o.rank&&!hero)} onClick={()=>dispatch({type:'shop/purchase',payload:{offerId:o.id,heroId:hero?.id,resourceId:item?.id}})}><span>Buy</span><Sprite name={'resources:'+o.currency} size={20}/> {o.price.toLocaleString()}</Button></Paper>
 })}</div>
 {selecting?.selection&&<Modal isOpen onClose={()=>setSelecting(null)} title={selecting.selection==='aspects'?'Choose breakthrough material':'Choose skill manual'} description="Stock is shared across all choices. Selecting does not purchase." size="medium"><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(min(100%, 112px), 1fr))",gap:12}}>{shopResourceChoices(selecting).map(r=><Button key={r.id} variant="quiet" style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8,minWidth:0,minHeight:104,whiteSpace:"normal",textAlign:"center"}} aria-pressed={(targets[selecting.id]??shopResourceChoices(selecting)[0]?.id)===r.id} onClick={()=>{setTargets(old=>({...old,[selecting.id]:r.id}));setSelecting(null)}}><Sprite name={r.sprite} size={48}/><span style={{display:"block",maxWidth:"100%",overflowWrap:"anywhere",lineHeight:1.3}}>{r.name}</span></Button>)}</div></Modal>}
 {selecting&&tab==='Monthly'&&<Paper tone="ornate" className="trading-post-selector"><SectionHeading title={'Choose '+selecting.rank+'-rank hero'} detail="Stock is shared across heroes of this original rank." action={<Button onClick={()=>setSelecting(null)}>Cancel</Button>}/><div className="trading-post-heroes">{eligible(selecting).map(h=><RosterHeroCard key={h.id} hero={h} showProgress={false} selected={(targets[selecting.id]??eligible(selecting)[0]?.id)===h.id} onClick={()=>{setTargets(old=>({...old,[selecting.id]:h.id}));setSelecting(null)}}/>)}</div></Paper>}
 </div>
}

function environmentStyle(path, fallback) {
  const url = findAssetUrl('background/environments/' + path) ?? fallback
  return url ? {'--environment-art': `url("${url}")`} : {}
}

function BuildingWorkspace({ building, initialTab, onSummonRevealChange, tutorialActive,visualStep }) {
  const upgradeTab = `${building.name} Upgrade`
  const tabs = tutorialActive && building.id === 'harbour' ? ['Campaign'] : tutorialActive && building.id === 'summoning-hall' ? ['Banners'] : [...(tabDefinitions[building.id] ?? ['Overview']), 'Workspaces', upgradeTab]
  const {state:gameState,dispatch}=useGame()
  const introduction=introductionStep(gameState,building.id)
  const availableTabs=featureTabs(gameState,building.id,tabs)
  const [requestedTab,setActiveTab]=useState(() => initialTab ?? tabs[0])
  const activeTab=availableTabs.some(t=>t.value===requestedTab&&!t.disabled)?requestedTab:availableTabs.find(t=>!t.disabled)?.value
  const title = building.name
  let content
  if (!activeTab) { content=<p>Unlock this building first.</p> } else if (activeTab === 'Workspaces') {
    content = <WorkspaceAssignmentPanel building={building}>{['shrine','grand-archive','alchemical-laboratory'].includes(building.id)&&<SelectableProductionPanel id={building.id}/>}</WorkspaceAssignmentPanel>
  } else if (activeTab === upgradeTab) {
    content = <BuildingUpgradePanel buildingId={building.id}/>
  } else {
    switch(building.id) {
    case 'trading-post': content=<TradingPost key={activeTab} tab={activeTab} visualStep={visualStep}/>; break
    case 'hero-hall': content=<HeroHall tab={activeTab} initialDetailTab={visualStep?.detailTab} visualStep={visualStep}/>; break
    case 'summoning-hall': content=<SummoningHall tab={activeTab} onSummonRevealChange={onSummonRevealChange}/>; break
    case 'forge': content=<Forge tab={activeTab} visualStep={visualStep}/>; break
    case 'conservatory': content=<Conservatory tab={activeTab}/>; break
    case 'harbour': content=<Harbour tab={activeTab} tutorialActive={tutorialActive} visualStep={visualStep}/>; break
    case 'lighthouse': content=<Lighthouse tab={activeTab}/>; break
    case 'grand-archive': content=<Archive key={activeTab} tab={activeTab} visualStep={visualStep}/>; break
    case 'alchemical-laboratory': content=<Alchemy tab={activeTab}/>; break
    case 'spirit-sanctuary': content=<Spirits tab={activeTab}/>; break
    case 'shrine': content=<Shrine key={activeTab} tab={activeTab}/>; break
    default: content=<p>Building content is being prepared.</p>
    }
  }
  return <div className="building-workspace" data-building={building.id} style={{'--facility-accent':building.color}}>
    <Paper tone="ornate" className="building-workspace__intro" style={environmentStyle('buildings/'+(building.id==='forge'?'forge-armory':building.id))}><div><span className="building-eyebrow">{building.name}</span><p>{descriptions[building.id] ?? building.description}</p></div><Sprite name={"buildings:"+building.id} className="building-workspace__decoration" size={building.id==='grand-archive'&&['Catalogue','Bestiary','Discoveries','Reference'].includes(activeTab)?56:88}/></Paper>
    <hr className="ornate-separator" />
    {introduction&&<Paper tone="soft" className="building-contextual-intro"><h3>Sanctuary Keepers · Getting started</h3><p>{building.id==='conservatory'?(introduction==='start'?'Choose an empty Garden plot and plant a seed.':'When your plant is ready, harvest it from the Garden.'):(introduction==='start'?'Open Workspaces and choose a passive production output.':'Return when production has accumulated and select Collect production.')}</p><Button size="small" onClick={()=>setActiveTab(building.id==='conservatory'?'Garden':'Workspaces')}>Show me</Button> <Button size="small" variant="quiet" onClick={()=>dispatch({type:'introduction/dismiss',payload:{id:building.id}})}>Dismiss</Button></Paper>}
    {building.id==='hero-hall'&&activeTab==='Teams'&&tutorialStep(gameState)==='team-intro'&&<Paper tone="soft"><h3>Choose your champion</h3><p>You can replace your deployed hero with another owned hero. Keep your current hero if you prefer.</p><Button onClick={()=>dispatch({type:'tutorial/team-intro'})}>Continue with this team</Button></Paper>}
    <Tabs tabs={availableTabs} value={activeTab} onChange={setActiveTab} ariaLabel={title+' sections'}/>
    <div className="building-workspace__content" data-tab={activeTab} role="tabpanel">{activeTab&&!(building.id==='spirit-sanctuary'&&['Companions','Development'].includes(activeTab))&&<BuildingResourceStrip buildingId={building.id} resources={gameState.resources}/>}{content}</div>
    
  </div>
}

export default BuildingWorkspace

