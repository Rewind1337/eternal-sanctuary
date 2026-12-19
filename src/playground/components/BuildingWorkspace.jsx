import { useMemo, useState } from 'react'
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
} from 'lucide-react'
import Paper from '../../components/Paper.jsx'
import Button from '../../components/Button.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import Tabs from '../../components/Tabs.jsx'
import SegmentedControl from '../../components/SegmentedControl.jsx'
import Tooltip from '../../components/Tooltip.jsx'
import Badge from '../../components/Badge.jsx'
import Popover from '../../components/Popover.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import './BuildingWorkspace.scss'

const heroes = [
  { id: 'lumi', name: 'Lumi — Little Dawn', aspect: 'Radiant', rank: 'C', level: 42, role: 'Healer', power: 26, magic: 40, focus: 24 },
  { id: 'corin', name: 'Corin — Harbour Breaker', aspect: 'Tidal', rank: 'B', level: 38, role: 'Defender', power: 46, magic: 30, focus: 29 },
  { id: 'dorian', name: 'Dorian — Keeper of the Empty Name', aspect: 'Hollow', rank: 'A', level: 55, role: 'Damage / healing hybrid', power: 32, magic: 36, focus: 52 },
  { id: 'serin', name: 'Serin — Hands of Morning', aspect: 'Radiant', rank: 'A', level: 40, role: 'Healer', power: 28, magic: 62, focus: 30 },
  { id: 'solenne', name: 'Solenne — The First Light', aspect: 'Radiant', rank: 'S', level: 61, role: 'Damage / support', power: 34, magic: 72, focus: 34 },
  { id: 'morrow', name: 'Neri — Little Wave', aspect: 'Tidal', rank: 'C', level: 31, role: 'Area damage', power: 28, magic: 40, focus: 22 },
]

const tabDefinitions = {
  'hero-hall': ['Roster', 'Overview', 'Skills', 'Training', 'Equipment', 'Teams'],
  'summoning-hall': ['Banners', 'History', 'Rates'],
  forge: ['Equipment', 'Crafting', 'Enhancement', 'Salvage'],
  conservatory: ['Garden', 'Market', 'Stock'],
  harbour: ['Campaign', 'Expeditions', 'Endless Descent', 'Aspect Towers', 'Events'],
  lighthouse: ['Beacon', 'Records'],
  'grand-archive': ['Catalogue', 'Discoveries', 'Reference'],
  'alchemical-laboratory': ['Conversion', 'Production'],
  'spirit-sanctuary': ['Companions', 'Hatching', 'Development'],
  shrine: ['Exchange', 'Shard Shop', 'Milestones'],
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
  const [selectedHero, setSelectedHero] = useState(heroes[0])
  const [search, setSearch] = useState('')
  const [rank, setRank] = useState('All')
  const [team, setTeam] = useState(['lumi', 'corin', 'dorian', 'serin', 'solenne'])
  const [activePreset, setActivePreset] = useState('Favourites')
  const [trainingAmount, setTrainingAmount] = useState(1)

  const filteredHeroes = useMemo(() => heroes.filter(hero =>
    hero.name.toLowerCase().includes(search.toLowerCase()) &&
    (rank === 'All' || hero.rank === rank)
  ), [search, rank])

  if (tab === 'Overview') {
    return (
      <div className="building-stack">
        <SectionHeading title={selectedHero.name} detail="Hero overview and combat attributes." />
        <Paper tone="soft" className="hero-selected-panel">
          <div className="hero-selected-panel__header">
            <div>
              <span className="building-eyebrow">{selectedHero.rank}-RANK · {selectedHero.aspect.toUpperCase()} ASPECT</span>
              <h3 className="font-accent">{selectedHero.name}</h3>
            </div>
            <Badge variant="gold">Lv. {selectedHero.level}</Badge>
          </div>
          <div className="building-stat-grid">
            <StatCard label="Power" value={selectedHero.power} icon={<Shield size={16} />} />
            <StatCard label="Magic" value={selectedHero.magic} icon={<Sparkles size={16} />} />
            <StatCard label="Focus" value={selectedHero.focus} icon={<Gem size={16} />} />
          </div>
          <p>{selectedHero.role} · {selectedHero.aspect} Aspect · Level {selectedHero.level} / 100</p>
        </Paper>
        <div className="building-list">
          {heroes.map(hero => (
            <button key={hero.id} className={selectedHero.id === hero.id ? 'building-list-row is-selected' : 'building-list-row'}
              onClick={() => setSelectedHero(hero)}>
              <span className="hero-token">{hero.name.slice(0, 1)}</span>
              <span><strong>{hero.name}</strong><small>{hero.aspect} · {hero.rank} · Lv. {hero.level}</small></span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (tab === 'Skills') {
    return (
      <div className="building-stack">
        <SectionHeading title="Skill loadout" detail="Basic Attack and automatically triggered Ultimate." />
        <Paper tone="soft" className="skill-preview">
          <span className="building-eyebrow">BASIC ATTACK</span>
          <h3 className="font-accent">Measured Strike</h3>
          <p>Deals damage based on <strong>Power</strong> to one eligible enemy.</p>
          <span className="skill-preview__tag">{selectedHero.aspect} Aspect</span>
        </Paper>
        <Paper tone="soft" className="skill-preview">
          <span className="building-eyebrow">ULTIMATE</span>
          <h3 className="font-accent">Sanctuary's Resolve</h3>
          <p>Unleashes an Aspect-aligned technique when the Ultimate gauge is full.</p>
          <ProgressBar value={65} max={100} />
          <span className="skill-preview__tag">Ultimate threshold · 100</span>
        </Paper>
        <p className="building-note">This is placeholder skill text. The actual 25-hero skill definitions remain the source of truth.</p>
      </div>
    )
  }

  if (tab === 'Teams') {
    return (
      <div className="building-stack">
        <SectionHeading title="Active formation" detail="Five positions · two front, three back" />
        <div className="team-presets">
          {['Favourites', 'Campaign', 'Expeditions'].map(preset => (
            <Button key={preset} size="small"
              variant={activePreset === preset ? 'selected' : 'quiet'}
              onClick={() => setActivePreset(preset)}>{preset}</Button>
          ))}
        </div>
        <div className="formation-grid">
          {['F1', 'F2', 'B1', 'B2', 'B3'].map((slot, index) => {
            const hero = heroes.find(item => item.id === team[index])
            return (
              <Paper className="formation-slot" tone="soft" key={slot}>
                <span>{slot}</span>
                <strong>{hero?.name ?? 'Empty slot'}</strong>
                <div className="formation-slot__actions">
                  <Button size="small" variant="quiet" disabled={index === 0}
                    onClick={() => setTeam(current => {
                      const next = [...current]
                      ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
                      return next
                    })}>←</Button>
                  <Button size="small" variant="quiet" disabled={index === team.length - 1}
                    onClick={() => setTeam(current => {
                      const next = [...current]
                      ;[next[index + 1], next[index]] = [next[index], next[index + 1]]
                      return next
                    })}>→</Button>
                </div>
              </Paper>
            )
          })}
        </div>
        <p className="building-note">Use the arrows to rearrange this example team. Drag-and-drop can replace these controls later.</p>
      </div>
    )
  }

  if (tab === 'Training' || tab === 'Equipment') {
    return (
      <div className="building-detail-layout">
        <div className="building-list">
          {heroes.map(hero => (
            <button key={hero.id} className={selectedHero.id === hero.id ? 'building-list-row is-selected' : 'building-list-row'}
              onClick={() => setSelectedHero(hero)}>
              <span className="hero-token">{hero.name.slice(0, 1)}</span>
              <span><strong>{hero.name}</strong><small>{hero.aspect} · {hero.rank} · Lv. {hero.level}</small></span>
            </button>
          ))}
        </div>
        <Paper className="building-detail-card" tone="soft">
          <span className="building-eyebrow">{tab === 'Training' ? 'HERO DEVELOPMENT' : 'EQUIPMENT LOADOUT'}</span>
          <h3 className="font-accent">{selectedHero.name}</h3>
          {tab === 'Training' ? (
            <>
              <p>Experience items and enhancement nodes for this hero.</p>
              <StatCard label="Level" value={selectedHero.level + ' / 100'} icon={<Sparkles size={16} />} />
              <label className="building-field">Experience Tomes
                <input type="number" min="1" max="25" value={trainingAmount}
                  onChange={event => setTrainingAmount(Math.max(1, Number(event.target.value) || 1))} />
              </label>
              <Button onClick={() => setSelectedHero(current => ({ ...current, level: Math.min(100, current.level + trainingAmount) }))}>
                Apply example training
              </Button>
              <p className="building-note">Demo action: each Tome adds one sample level here; real XP formulas are not connected.</p>
            </>
          ) : (
            <div className="equipment-slots">
              {['Weapon', 'Armour', 'Accessory', 'Relic'].map((slot, index) => (
                <Paper key={slot} tone="raised"><strong>{slot}</strong><span>{['Dawnthread Blade', 'Warden Mantle', 'Glasswing Charm', 'Quiet Ember'][index]}</span></Paper>
              ))}
            </div>
          )}
        </Paper>
      </div>
    )
  }

  return (
    <div className="building-stack">
      <div className="building-roster-tools">
        <label className="building-search"><Search size={16} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search heroes" /></label>
        <SegmentedControl value={rank} onChange={setRank}
          options={['All', 'C', 'B', 'A', 'S']} size="small" ariaLabel="Filter by rank" />
      </div>
      <div className="hero-roster-grid">
        {filteredHeroes.map(hero => (
          <button key={hero.id} className={selectedHero.id === hero.id ? 'hero-card is-selected' : 'hero-card'}
            onClick={() => setSelectedHero(hero)}>
            <span className={'hero-card__portrait aspect-' + hero.aspect.toLowerCase()}>{hero.name.split(' ').map(part => part[0]).slice(0, 2).join('')}</span>
            <strong>{hero.name}</strong>
            <span className="hero-card__aspect"><Sprite name={'aspects:' + hero.aspect} size={12} /> {hero.aspect} · {hero.rank}</span>
            <small>Lv. {hero.level}</small>
          </button>
        ))}
      </div>
      <Paper className="hero-selected-panel" tone="soft">
        <div className="hero-selected-panel__header">
          <div><span className="building-eyebrow">SELECTED HERO</span><h3 className="font-accent">{selectedHero.name}</h3></div>
          <Badge variant="gold">{selectedHero.rank} Rank</Badge>
        </div>
        <div className="building-stat-grid">
          <StatCard label="Power" value={selectedHero.power} icon={<Swords size={16} />} />
          <StatCard label="Magic" value={selectedHero.magic} icon={<Sparkles size={16} />} />
          <StatCard label="Focus" value={selectedHero.focus} icon={<Shield size={16} />} />
        </div>
        <p>{selectedHero.role} · {selectedHero.aspect} Aspect · Level {selectedHero.level}</p>
        <Button size="small" onClick={() => setSelectedHero(current => ({ ...current, level: Math.min(100, current.level + 1) }))}>Demo: train selected hero</Button>
      </Paper>
    </div>
  )
}

function SummoningHall({ tab }) {
  const [banner, setBanner] = useState('Introduction')
  const [results, setResults] = useState([])
  const [history, setHistory] = useState([])
  const [summons, setSummons] = useState(0)
  const banners = ['Introduction', 'Sanctuary Call']
  function summon(count) {
    const pool = ['Lumi — Little Dawn', 'Corin — Harbour Breaker', 'Dorian — Keeper of the Empty Name', 'Serin — Hands of Morning', 'Solenne — The First Light', 'Neri — Little Wave']
    const next = Array.from({ length: count }, (_, index) => ({
      id: Date.now() + index,
      name: pool[Math.floor(Math.random() * pool.length)],
      rank: Math.random() > 0.9 ? 'S' : Math.random() > 0.65 ? 'A' : 'B',
    }))
    setResults(next)
    setHistory(current => [...next, ...current].slice(0, 30))
    setSummons(current => current + count)
  }
  if (tab === 'History') return <div className="building-stack"><SectionHeading title="Recent summons" detail="Local demo history" />{history.length ? history.map(item => <Paper tone="soft" key={item.id} className="history-row"><span>{item.name}</span><strong>{item.rank}</strong></Paper>) : <p className="building-note">No summons recorded in this preview yet.</p>}</div>
  if (tab === 'Rates') return <div className="building-stack"><SectionHeading title="Summon information" detail="Placeholder rates — final probabilities are still undecided." /><StatCard label="A-rank guarantee" value="By summon 10" icon={<Shield size={16} />} /><StatCard label="S-rank guarantee" value="By summon 20" icon={<Sparkles size={16} />} /><p className="building-note">The Introduction Banner is available for the first 20 summons. Permanent banner rules and exact rates remain to be designed.</p></div>
  return <div className="building-stack">
    <SectionHeading title="Choose a banner" detail="A first look at the summon flow." />
    <SegmentedControl value={banner} onChange={setBanner} options={banners} />
    <Paper className="summon-banner" tone="raised">
      <span className="building-eyebrow">{banner.toUpperCase()} BANNER</span>
      <h3 className="font-accent">{banner === 'Introduction' ? 'A New Light Awakens' : 'Call of the Sanctuary'}</h3>
      <p>{banner === 'Introduction' ? 'A guided first call with the introductory guarantees.' : 'The permanent pool of sanctuary heroes.'}</p>
      <div className="summon-banner__featured"><span className="hero-card__portrait aspect-radiant">SL</span><div><strong>Solenne — The First Light</strong><small>Featured hero preview</small></div></div>
      <div className="summon-actions"><Button onClick={() => summon(1)}>Summon ×1 · 1 token</Button><Button onClick={() => summon(10)}>Summon ×10 · 10 tokens</Button></div>
      <small>{summons} demo summons performed in this session.</small>
    </Paper>
    {results.length > 0 && <div className="summon-results"><SectionHeading title="Summon results" detail="New copies become Hero Shards after first acquisition." /><div className="summon-results__grid">{results.map(result => <Paper tone="soft" key={result.id}><span>{result.rank}</span><strong>{result.name}</strong><small>{heroes.some(hero => hero.name === result.name) ? 'Duplicate conversion is preview-only' : 'New hero preview'}</small></Paper>)}</div></div>}
  </div>
}

function Forge({ tab }) {
  const [selected, setSelected] = useState('Dawnthread Blade')
  const [dust, setDust] = useState(2400)
  const [level, setLevel] = useState(3)
  const [crafted, setCrafted] = useState(0)
  const items = ['Dawnthread Blade', 'Warden Mantle', 'Glasswing Charm', 'Quiet Ember']
  if (tab === 'Crafting') return <div className="building-stack"><SectionHeading title="Craft equipment" detail="A simple material-cost prototype." /><div className="equipment-slots">{items.map(item => <Paper tone="soft" key={item}><strong>{item}</strong><span>Cost: 300 Tempering Dust</span><Button size="small" disabled={dust < 300} onClick={() => {setDust(v=>v-300);setCrafted(v=>v+1)}}>Craft</Button></Paper>)}</div><StatCard label="Crafted this session" value={crafted} icon={<Hammer size={16}/>} /></div>
  if (tab === 'Salvage') return <div className="building-stack"><SectionHeading title="Dismantle equipment" detail="Recover a portion of the materials." /><SegmentedControl value={selected} onChange={setSelected} options={items.map(item=>({value:item,label:item}))}/><Button onClick={()=>setDust(v=>v+120)}>Dismantle {selected} · +120 Dust</Button><StatCard label="Tempering Dust" value={dust.toLocaleString()} icon={<Gem size={16}/>} /></div>
  return <div className="building-stack"><SectionHeading title={tab === 'Enhancement' ? 'Enhance equipment' : 'Equipment inventory'} detail="Four equipment slots are planned for each hero."/><div className="equipment-slots">{items.map(item=><button key={item} className={selected===item?'equipment-item is-selected':'equipment-item'} onClick={()=>setSelected(item)}><span className="equipment-item__icon"><Shield/></span><strong>{item}</strong><small>Rare · Level {level}</small></button>)}</div><Paper tone="soft" className="building-detail-card"><h3>{selected}</h3><p>Equipment level {level} · Sample defensive and offensive bonuses.</p><Button disabled={dust<150} onClick={()=>{setDust(v=>v-150);setLevel(v=>v+1)}}>Enhance · 150 Dust</Button><StatCard label="Dust remaining" value={dust.toLocaleString()} icon={<Gem size={16}/>} /></Paper></div>
}

function Conservatory({ tab }) {
  const [plots, setPlots] = useState([{id:1,plant:'Moonleaf',state:'Growing',time:'Ready in 12m'},{id:2,plant:'Glass Orchid',state:'Ready',time:'Ready to harvest'},{id:3,plant:null,state:'Empty',time:'Choose a plant'}])
  const [stock,setStock]=useState([{name:'Moonleaf',amount:4,price:36},{name:'Glass Orchid',amount:2,price:72}])
  const [aether,setAether]=useState(0)
  if(tab==='Market'||tab==='Stock') return <div className="building-stack"><SectionHeading title={tab==='Market'?'Garden market':'Harvest stock'} detail="Prices are example values and do not yet fluctuate over time."/><div className="market-list">{stock.map(item=><Paper tone="soft" className="market-row" key={item.name}><div><strong>{item.name}</strong><small>{item.amount} in stock · {item.price} Aether each</small></div><Button size="small" disabled={!item.amount} onClick={()=>{setAether(v=>v+item.amount*item.price);setStock(items=>items.map(entry=>entry.name===item.name?{...entry,amount:0}:entry))}}>Sell all</Button></Paper>)}</div><StatCard label="Aether earned" value={aether.toLocaleString()} icon={<Gem size={16}/>} /></div>
  return <div className="building-stack"><SectionHeading title="Garden plots" detail="Select a seed for an empty plot or harvest a ready plant."/><div className="garden-plots">{plots.map(plot=><Paper tone="soft" className="garden-plot" key={plot.id}><span className="garden-plot__icon"><Leaf/></span><strong>Plot {plot.id}</strong><span>{plot.plant??'Empty'}</span><small>{plot.time}</small>{plot.state==='Empty'?<Button size="small" onClick={()=>setPlots(current=>current.map(item=>item.id===plot.id?{...item,plant:'Moonleaf',state:'Growing',time:'Ready in 12m'}:item))}>Plant Moonleaf</Button>:plot.state==='Ready'?<Button size="small" onClick={()=>{setStock(current=>{const found=current.find(item=>item.name===plot.plant);return found?current.map(item=>item.name===plot.plant?{...item,amount:item.amount+1}:item):[...current,{name:plot.plant,amount:1,price:36}]});setPlots(current=>current.map(item=>item.id===plot.id?{...item,plant:null,state:'Empty',time:'Choose a plant'}:item))}}>Harvest</Button>:<Button size="small" disabled>Growing</Button>}</Paper>)}</div><p className="building-note">Growth timers are represented as states in this prototype; no real-time countdown is running.</p></div>
}

function Harbour({ tab }) {
  const [chapter,setChapter]=useState(1)
  const [stage,setStage]=useState(1)
  const [expeditions,setExpeditions]=useState([])
  const [depth,setDepth]=useState(1)
  const [tower,setTower]=useState('Verdant')
  const [event,setEvent]=useState('Seasonal Gathering')
  if(tab==='Missions') return <div className="building-stack"><SectionHeading title="Harbour operations" detail="Choose a field operation for focused rewards and progression."/><div className="expedition-list">{['Survey the old road','Recover a lost supply cache','Investigate the mistbound shore'].map((name,index)=><Paper tone="soft" className="expedition-card" key={name}><div><strong>{name}</strong><small>{['Campaign scouting · Aether','Supply recovery · Training items','Coastal investigation · Materials'][index]}</small></div><Button size="small" onClick={()=>setExpeditions(current=>[...current,name])}>Accept operation</Button></Paper>)}</div><SectionHeading title="Accepted operations"/>{expeditions.map(name=><Paper tone="soft" key={name}>{name} · Active</Paper>)}</div>
  if(tab==='Expeditions') return <div className="building-stack"><SectionHeading title="Expedition board" detail="Send a team away for timed rewards."/><div className="expedition-list">{['Herbalist’s Path','Ruined Observatory','Tidal Caves'].map((name,index)=><Paper tone="soft" className="expedition-card" key={name}><div><strong>{name}</strong><small>{['15 min · Garden materials','1 hour · Archive fragments','3 hours · Tidal essence'][index]}</small></div><Button size="small" onClick={()=>setExpeditions(current=>[...current,name])}>Dispatch team</Button></Paper>)}</div><SectionHeading title="Active expeditions"/>{expeditions.map(name=><Paper tone="soft" key={name}>{name} · In progress</Paper>)}</div>
  if(tab==='Endless Descent') return <div className="building-stack"><SectionHeading title="The Endless Descent" detail="A permanent challenge that grows more difficult with every depth."/><StatCard label="Current depth" value={depth} icon={<ArrowUpRight/>}/><Button onClick={()=>setDepth(v=>v+1)}>Attempt next depth</Button><p className="building-note">This prototype advances one depth per click; combat and rewards are not connected.</p></div>
  if(tab==='Aspect Towers') return <div className="building-stack"><SectionHeading title="Aspect Towers" detail="A different tower is featured each weekday; all are available on weekends."/><SegmentedControl value={tower} onChange={setTower} options={['Verdant','Tidal','Machine','Hollow','Radiant']}/><Paper tone="soft"><span className="building-eyebrow">{tower.toUpperCase()} TOWER</span><h3>Trial of {tower}</h3><p>Only heroes of the {tower} Aspect may enter this challenge.</p><Button>View tower floors</Button></Paper></div>
  if(tab==='Events') return <div className="building-stack"><SectionHeading title="Sanctuary events" detail="Limited-time activities and event stories."/><SegmentedControl value={event} onChange={setEvent} options={['Seasonal Gathering','Lost Relics','Beacon Festival']}/><Paper tone="soft"><h3>{event}</h3><p>Event preview, milestones and reward track.</p><ProgressBar value={3} max={10}/><Button>View event details</Button></Paper></div>
  return <div className="building-stack"><SectionHeading title="Campaign" detail="Choose a chapter and stage to continue your journey."/><SegmentedControl value={chapter} onChange={setChapter} options={[1,2,3,4].map(value=>({value,label:'Chapter '+value}))}/><div className="campaign-stages">{Array.from({length:10},(_,i)=>i+1).map(value=><Button key={value} size="small" variant={stage===value?'selected':'quiet'} onClick={()=>setStage(value)}>Stage {value}</Button>)}</div><Paper tone="soft" className="stage-preview"><span className="building-eyebrow">CHAPTER {chapter} · STAGE {stage}</span><h3>{stage%5===0?'Boss encounter':'Sanctuary outskirts'}</h3><p>Enemy formation preview · {stage%5===0?'Boss + 2 allies':'3 enemies'} · 1 wave</p><div className="stage-rewards"><span>Rewards</span><strong>120 Aether · Experience Wisps</strong></div><Button>Enter battle</Button></Paper></div>
}

function Lighthouse({ tab }) {
  return <div className="building-stack"><SectionHeading title={tab==='Records'?'Beacon records':'The quiet beacon'} detail="The Lighthouse is separate from the Harbour and has a later, distinct purpose."/><Paper tone="soft" className="lighthouse-preview"><span className="lighthouse-preview__icon"><Lightbulb size={38}/></span><h3 className="font-accent">A light beyond the mist</h3><p>The beacon watches the coast, but its deeper function has not yet been revealed. It is intentionally reserved for a future system.</p><BadgeLike label="Future building content"/></Paper></div>
}

function BadgeLike({label}) { return <span className="building-badge">{label}</span> }

function Archive({tab}) {
 const [category,setCategory]=useState('Heroes')
 const [query,setQuery]=useState('')
 const entries={Heroes:heroes.map(hero=>hero.name),Enemies:['Mossbound Sentinel','Tidal Wisp','Hollow Stag'],Equipment:['Dawnthread Blade','Warden Mantle'],Aspects:['Verdant','Tidal','Machine','Hollow','Radiant'],Statuses:['Rooted','Soaked','Jammed','Unravelled','Soulmarked','Bleed','Hemorrhage'],Materials:['Tempering Dust','Hero Shards','Remembrance Sigils']}
 const list=entries[category].filter(name=>name.toLowerCase().includes(query.toLowerCase()))
 return <div className="building-stack"><SectionHeading title={tab==='Discoveries'?'Discoveries':'World catalogue'} detail="A reference catalogue; completion milestones can be added later."/><SegmentedControl value={category} onChange={setCategory} options={Object.keys(entries)}/><label className="building-search"><Search size={16}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search catalogue"/></label><div className="archive-list">{list.map(name=><Paper tone="soft" key={name}><BookOpen size={16}/><span>{name}</span><span className="archive-list__state">Recorded</span></Paper>)}</div></div>
}

function Alchemy({tab}) {
 const [material,setMaterial]=useState('Experience Wisps')
 const [dust,setDust]=useState(2400)
 const [wisps,setWisps]=useState(24)
 const [recipe,setRecipe]=useState('Essence refinement')
 return <div className="building-stack"><SectionHeading title={tab==='Production'?'Passive production':'Transmutation recipes'} detail="One selected resource accumulates passively; these controls are a functional mock-up."/><SegmentedControl value={tab==='Production'?material:recipe} onChange={tab==='Production'?setMaterial:setRecipe} options={tab==='Production'?['Experience Wisps','Aether','Tempering Dust']:['Essence refinement','Shard distillation','Dust synthesis']}/>{tab==='Production'?<><Paper tone="soft"><span className="building-eyebrow">SELECTED OUTPUT</span><h3>{material}</h3><p>Example production rate: {material==='Experience Wisps'?'1 every 4 minutes':material==='Aether'?'10 every 10 minutes':'5 every 8 minutes'}.</p><Button onClick={()=>material==='Experience Wisps'?setWisps(v=>v+5):setDust(v=>v+50)}>Collect sample production</Button></Paper><div className="building-stat-grid"><StatCard label="Experience Wisps" value={wisps} icon={<Sparkles/>}/><StatCard label="Tempering Dust" value={dust} icon={<Gem/>}/></div></>:<Paper tone="soft"><h3>{recipe}</h3><p>Combine lower-tier materials to create a higher-tier resource.</p><Button onClick={()=>setDust(v=>Math.max(0,v-100))} disabled={dust<100}>Run sample recipe · 100 Dust</Button><StatCard label="Dust available" value={dust} icon={<Gem/>}/></Paper>}</div>
}

function Spirits({tab}) {
 const [selected,setSelected]=useState('Mossling')
 const [feed,setFeed]=useState(340)
 const [level,setLevel]=useState(12)
 const companions=['Mossling','Tidekit','Clockwork Mote']
 return <div className="building-stack"><SectionHeading title={tab==='Hatching'?'Discover a companion':tab==='Development'?'Companion development':'Companion collection'} detail="Companions have their own progression and do not require hunger or maintenance."/><div className="companion-grid">{companions.map((name,index)=><button key={name} className={selected===name?'companion-card is-selected':'companion-card'} onClick={()=>setSelected(name)}><span className="companion-card__orb"><PawPrint/></span><strong>{name}</strong><small>{['Verdant','Tidal','Machine'][index]} · Lv. {index===0?level:1}</small></button>)}</div><Paper tone="soft"><span className="building-eyebrow">SELECTED COMPANION</span><h3>{selected}</h3><p>Bond level {level} · Companion ability slots unlock as it grows.</p><StatCard label="Companion Feed" value={feed} icon={<Heart/>}/><Button disabled={feed<25} onClick={()=>{setFeed(v=>v-25);setLevel(v=>v+1)}}>Use 25 Feed · Level up</Button><Button variant="quiet" onClick={()=>setLevel(v=>v+1)}>Demo: develop ability</Button></Paper></div>
}

function Shrine({tab}) {
 const [shards,setShards]=useState(120)
 const [sigils,setSigils]=useState(12)
 const [quantity,setQuantity]=useState(10)
 const [hero,setHero]=useState(heroes[0].name)
 const [purchased,setPurchased]=useState(0)
 return <div className="building-stack"><SectionHeading title={tab==='Shard Shop'?'Choose hero shards':'Remembrance exchange'} detail="You choose exactly how many Hero Shards to convert; no automatic reservation is applied."/><div className="building-stat-grid"><StatCard label="Hero Shards" value={shards} icon={<Gem/>}/><StatCard label="Remembrance Sigils" value={sigils} icon={<Sparkles/>}/></div>{tab==='Milestones'?<Paper tone="soft"><h3>Lifetime exchange milestones</h3><ProgressBar value={3} max={10}/><p>Example milestone progress · rewards to be defined.</p></Paper>:tab==='Shard Shop'?<Paper tone="soft"><label className="building-field">Hero<select value={hero} onChange={event=>setHero(event.target.value)}>{heroes.map(item=><option key={item.id}>{item.name}</option>)}</select></label><p>10 Hero Shards · 5 Remembrance Sigils</p><Button disabled={sigils<5} onClick={()=>{setSigils(v=>v-5);setPurchased(v=>v+10)}}>Purchase 10 shards</Button><StatCard label="Purchased this session" value={purchased} icon={<Gem/>}/></Paper>:<Paper tone="soft"><label className="building-field">Shards to convert<input type="number" min="1" max={shards} value={quantity} onChange={event=>setQuantity(Math.max(1,Math.min(shards,Number(event.target.value)||1)))}/></label><p>Preview: {quantity} Hero Shards → {Math.floor(quantity/10)} Remembrance Sigils</p><Button disabled={shards<quantity||quantity<10} onClick={()=>{const amount=Math.floor(quantity/10)*10;setShards(v=>v-amount);setSigils(v=>v+Math.floor(amount/10))}}>Confirm exchange</Button></Paper>}</div>
}

function BuildingWorkspace({ building }) {
  const tabs = tabDefinitions[building.id] ?? ['Overview']
  const [activeTab,setActiveTab]=useState(tabs[0])
  const title = building.name
  let content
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
  return <div className="building-workspace">
    <div className="building-workspace__intro">
      <div className="building-workspace__icon"><Sprite name={'buildings:'+building.id} size={25}/></div>
      <div><span className="building-eyebrow">SANCTUARY FACILITY</span><p>{descriptions[building.id] ?? building.description}</p></div>
    </div>
    <Tabs tabs={tabs} value={activeTab} onChange={setActiveTab} ariaLabel={title+' sections'}/>
    <div className="building-workspace__content" role="tabpanel">{content}</div>
    <div className="building-workspace__footer"><Tooltip content="These are local prototype interactions. No player save or production engine is connected yet."><span className="building-note"><CircleHelp size={14}/> Prototype data</span></Tooltip><Popover trigger={<Button size="small" variant="quiet">Details</Button>} title={title+' notes'}><p>{descriptions[building.id]}</p><small>All quantities and rewards are illustrative until the game systems are connected.</small></Popover></div>
  </div>
}

export default BuildingWorkspace
