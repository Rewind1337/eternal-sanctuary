import { progression } from '../../game/data/progression.js'
import { aspectStatKeys,statLabel,statValue,statSprite } from '../../game/data/equipment.js'
import { HeroSkillCard, BreakthroughStars } from './HeroPresentation.jsx'
import Paper from '../../components/Paper.jsx'
import Badge from '../../components/Badge.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import { Sprite, getSpriteUrl } from '../../data/spriteDatabase.jsx'
import './HeroOverviewPanel.scss'

const formatNumber = value => Number(value??0).toLocaleString(undefined,{maximumFractionDigits:2})

const aspectLabels = {
  Verdant: 'Growth · resilience · living craft',
  Tidal: 'Adaptation · flow · precision',
  Machine: 'Ingenuity · structure · invention',
  Hollow: 'Memory · mystery · the unseen',
  Radiant: 'Hope · renewal · guidance',
}

function HeroOverviewPanel({
  hero,
  ownedCount,
  totalCount,
  assignedBuildingName,
  enhancementCount = 0,
}) {
  const primaryStats = [
    { label: 'Power', value: hero.power, icon: null },
    { label: 'Magic', value: hero.magic, icon: null },
    { label: 'Focus', value: hero.focus, icon: null },
  ]
  const combatStats = [
    {label:"Life Leech",value:statValue("lifeLeech",hero.lifeLeech??0)},
    { label: 'Health', value: formatNumber(hero.health), icon: null },
    { label: 'Defence', value: hero.defence, icon: null },
    { label: 'Speed', value: hero.speed, icon: null },
    { label: 'Critical Rate', value: formatNumber(hero.criticalRate ?? 10) + '%', icon: null },
    { label: 'Critical Damage', value: formatNumber(hero.criticalDamage ?? 150) + '%', icon: null },
    { label: 'Effect Accuracy', value: formatNumber(hero.effectAccuracy ?? 0) + '%', icon: null },
    { label: 'Effect Resistance', value: formatNumber(hero.effectResistance ?? 0) + '%', icon: null },
  ]

  return (
    <div className={'hero-overview-screen aspect-' + hero.aspect.toLowerCase()} style={{ '--hero-background': `url(${getSpriteUrl('background', 'hero-preview/' + hero.aspect.toLowerCase())})` }}>
      <section className="hero-overview-identity">
        <div className="hero-overview-portrait">
          <div className="hero-overview-portrait__rings" aria-hidden="true" />
          <div className="hero-overview-portrait__figure">
            <Sprite name={'heroes:' + hero.id + '/' + hero.id + '_full'} size="100%" />
          </div>
        </div>

        <div className="hero-overview-identity__copy">
          <div className="hero-overview-tags">
            <Badge variant="gold"><Sprite name={'ranks:' + hero.rank} size={32} /> {hero.rank} RANK</Badge>
            <span className="hero-overview-aspect"><Sprite name={'aspects:' + hero.aspect} size={24} /> {hero.aspect}</span><span className="hero-overview-attribute"><Sprite name={'attributes:'+hero.primary.toLowerCase()} size={24}/> {hero.primary}</span>
            <span className="hero-overview-roster-count">{ownedCount} / {totalCount} owned</span>
          </div>
          <h3 className="font-accent">{hero.name}</h3>
          <h4>{hero.title}</h4>
          <p>{hero.role}</p>
          <div className="hero-overview-level">
            <div><span>LEVEL</span><strong>{hero.level} <small>/ {progression.levelCap}</small></strong></div>
            <ProgressBar value={hero.level} max={progression.levelCap} label={'Hero level ' + hero.level + ' of ' + progression.levelCap} />
          </div>
          <div className="hero-overview-affinity">
            <span className="hero-overview-affinity__symbol"><Sprite name={'aspects:' + hero.aspect} size={26} /></span>
            <div><span>ASPECT AFFINITY</span><strong>{hero.aspect}</strong><small>{aspectLabels[hero.aspect]}</small></div>
          </div>
          <div className="hero-overview-workplace">
            <div><span>PREFERRED WORKPLACE</span><strong>{hero.workplace || 'No preferred workplace recorded'}</strong></div>
            <div><span>CURRENT ASSIGNMENT</span><strong>{assignedBuildingName ?? 'Not assigned'}</strong></div>
          </div>
        </div>
      </section>

      <section className="hero-overview-data">
        <div className="hero-overview-section-heading">
          <div><span>COMBAT PROFILE</span><h4>Combat attributes</h4></div>
          <small>Includes progression and equipment</small>
        </div>
        <div className="hero-overview-primary-stats">
          {primaryStats.map(stat => (
            <Paper tone="soft" className={'hero-overview-stat hero-overview-stat--primary hero-overview-stat--' + stat.label.toLowerCase()} key={stat.label}>
              <span><Sprite name={'attributes:' + stat.label.toLowerCase()} size={32} /></span><small>{stat.label.toUpperCase()}</small><strong>{typeof stat.value==='number'?formatNumber(stat.value):stat.value}</strong>
              {stat.label === hero.primary && <em>PRIMARY</em>}
            </Paper>
          ))}
        </div>
        <div className="hero-overview-secondary-stats">
          {combatStats.map(stat => (
            <Paper tone="soft" className="hero-overview-stat" key={stat.label}>
              <span><Sprite name={'stats:' + stat.label.toLowerCase().replaceAll(' ', '-')} size={32} /></span><small>{stat.label}</small><strong>{typeof stat.value==='number'?formatNumber(stat.value):stat.value}</strong>
            </Paper>
          ))}
        </div>

        <div className="hero-overview-section-heading"><div><h4>Aspect bonuses and resistance</h4></div></div>
        <div className="hero-overview-secondary-stats hero-overview-aspect-stats">{[...aspectStatKeys.filter(key=>!key.endsWith("Reduction")),...aspectStatKeys.filter(key=>key.endsWith("Reduction"))].map(key=><Paper tone="soft" className="hero-overview-stat" key={key}><span><Sprite name={statSprite(key)} size={32}/></span><small>{statLabel(key)}</small><strong>{statValue(key,hero[key]??0)}</strong></Paper>)}</div>
        <div className="hero-overview-section-heading hero-overview-section-heading--skills">
          <div><span>COMBAT KIT</span><h4>Skills</h4></div>
          <small>Manual or automatic combat</small>
        </div>
        <div className="hero-overview-skills">
          {[
            { label: 'BASIC ATTACK', skill: hero.basicSkill, number: '01' },
            { label: 'ULTIMATE', skill: hero.ultimateSkill, number: '02' },
          ].map(({ label, skill }) => (
            <HeroSkillCard key={label} hero={hero} skill={skill} label={label}/>
          ))}
        </div>

        <div className="hero-overview-section-heading hero-overview-section-heading--progress">
          <div><span>DEVELOPMENT</span><h4>Improvement tracks</h4></div>
          <small>Current development</small>
        </div>
        <div className="hero-overview-tracks">
          <Paper tone="soft" className="hero-overview-track">
            <span>01</span><div><BreakthroughStars count={hero.breakthroughs}/><strong>Level & breakthroughs</strong><small>Level {hero.level} · {hero.breakthroughs ?? 0} completed breakthroughs</small></div>
          </Paper>
          <Paper tone="soft" className="hero-overview-track">
            <span>02</span><div><strong>Hero enhancement</strong><small>{enhancementCount} / 8 shared nodes unlocked</small></div>
          </Paper>
          <Paper tone="soft" className="hero-overview-track">
            <span>03</span><div><strong>Skill upgrades</strong><small>Independent Basic Attack and Ultimate tracks · implementation pending</small></div>
          </Paper>
          <Paper tone="soft" className="hero-overview-track">
            <span>04</span><div><strong>Equipment</strong><small>Weapon · Armour · Accessory · Relic</small></div>
          </Paper>
        </div>
      </section>
      <p className="hero-overview-disclaimer">
        The 25-hero working roster is the current content baseline. Character artwork follows the canonical hero roster. Displayed combat attributes include progression and equipment.
      </p>
    </div>
  )
}

export default HeroOverviewPanel
