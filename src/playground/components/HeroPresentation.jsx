import { Sprite, getSpriteUrl } from '../../data/spriteDatabase.jsx'
import { abilityArtworkKey, abilitySlot, unitAbilities } from '../../data/skillArtwork.js'
import Paper from '../../components/Paper.jsx'
import Tooltip from '../../components/Tooltip.jsx'
import { getUpgradeNode } from '../data/heroUpgradePresentation.js'
import IconOrb from '../../components/IconOrb.jsx'
import '../../components/ProgressionPath.scss'
import './HeroPresentation.scss'

const effects = {
  Bleed:'physical', Hemorrhage:'physical', Rooted:'verdant', Soaked:'tidal', Jammed:'machine', Unravelled:'hollow', Soulmarked:'hollow-radiant',
  'Verdant Renewal':'verdant', 'Rising Tide':'tidal', 'Reinforced Circuit':'machine', 'Veil Alignment':'hollow', "Dawn’s Favor":'radiant',
  Mirebloom:'verdant-tidal', Rootbreaker:'verdant-machine', Nightbloom:'verdant-hollow', Soulbloom:'verdant-radiant', Corrosion:'tidal-machine', 'Black Tide':'tidal-hollow', Soultide:'tidal-radiant', Nullstrike:'machine-hollow', Soulforge:'machine-radiant', Eclipse:'hollow-radiant', 'Breaker Wave':'tidal', 'Last Rite':'hollow', Overdrive:'machine', Shatterpoint:'machine', Splinterburst:'verdant',
}
const attributes = ['Power','Magic','Focus']
const pattern = new RegExp('(' + [...attributes, ...Object.keys(effects)].sort((a,b)=>b.length-a.length).join('|') + '|[0-9]+(?:[.,][0-9]+)?%)','gi')
export function SkillDescription({ text = '' }) {
  return <>{text.split(pattern).map((part,i)=>{
    const attr=attributes.find(a=>a.toLowerCase()===part.toLowerCase())
    const effect=Object.keys(effects).find(a=>a.toLowerCase()===part.toLowerCase())
    return /^\d+(?:[.,]\d+)?%$/.test(part) ? <strong key={i} className="rich-percentage">{part}</strong> : attr ? <span key={i} className={'rich-attribute rich-'+attr.toLowerCase()}><Sprite name={'attributes:'+attr} size={22}/>{part}</span> : effect ? <span key={i} className={'rich-effect rich-'+effects[effect]}><Sprite name={'status-icons:'+effect} size={22}/>{part}</span> : part
  })}</>
}
export function SkillArtwork({hero,skill,size=80,slot=abilitySlot(hero,skill)}) {
  const key=abilityArtworkKey(hero,skill)
  const fallback=slot==='ultimate'?'actions:ultimate-skill':'actions:basic-skill'
  return <Sprite name={getSpriteUrl('skills',key)?'skills:'+key:fallback} size={size} className="skill-artwork"/>
}

const abilityLabels = { basic:'Basic', ultimate:'Ultimate', passive:'Passive' }
function passiveDescription(skill) {
  switch (skill.type) {
    case 'shield-on-health-crossing': return 'When Health crosses '+skill.thresholdPercent+'%, gain a shield equal to '+skill.maxHealthPercent+'% Max Health.'
    case 'direct-damage-dealt': return 'Deal '+Math.round((skill.multiplier-1)*100)+'% more direct damage to targets with '+skill.targetStatus+'.'
    case 'direct-damage-taken': return 'Take '+Math.round((1-skill.multiplier)*100)+'% less direct damage above '+skill.healthAbovePercent+'% Health.'
    case 'effect-resistance': return 'Gain '+skill.bonus+'% Effect Resistance at or below '+skill.healthAtOrBelowPercent+'% Health.'
    case 'heal-after-ultimate': return 'Restore '+skill.maxHealthPercent+'% Max Health after using an Ultimate.'
    default: return ''
  }
}
// Compact icon strip for campaign cards, combat rails, laboratory, and Bestiary.
export function UnitAbilityIcons({unit,size=28,showLabels=false}) {
  return <div className={'unit-ability-icons'+(showLabels?' unit-ability-icons--labelled':'')}>
    {unitAbilities(unit).map(({slot,skill})=>{
      const description=skill.description ?? (slot==='passive'?passiveDescription(skill):'')
      return <Tooltip key={slot} content={<><strong>{abilityLabels[slot]} · {skill.name}</strong>{description&&<span className="unit-ability-tooltip"><SkillDescription text={description}/></span>}</>}>
        <span className="unit-ability-icon" tabIndex={0} aria-label={abilityLabels[slot]+': '+skill.name+(description?' · '+description:'')}>
          <SkillArtwork hero={unit} skill={skill} slot={slot} size={size}/>{showLabels&&<span><small>{abilityLabels[slot]}</small><strong>{skill.name}</strong></span>}
        </span>
      </Tooltip>
    })}
  </div>
}
export function BreakthroughStars({count=0}) {
  return <div className="breakthrough-stars" aria-label={count+' completed breakthroughs'}>{Array.from({length:6},(_,i)=>{
    const tier=Math.max(0,Math.min(3,Math.ceil((count-i)/6)))
    const url=tier && getSpriteUrl('breakthrough_stars','breakthrough_star_'+tier)
    return <span key={i} className={'breakthrough-star tier-'+tier} title={tier?'Tier '+tier:'Empty slot'}>{url?<img src={url} alt="" draggable={false}/>: '★'}</span>
  })}</div>
}
export function CompactHero({hero}) {
  return <div className={'compact-hero aspect-'+hero.aspect.toLowerCase()} ><span className={'hero-card__portrait aspect-'+hero.aspect.toLowerCase()}><Sprite name={'heroes:'+hero.id+'/'+hero.id+'_circle'} size="100%"/></span><div><strong>{hero.name}</strong><small>{hero.title} · Lv. {hero.level}</small><BreakthroughStars count={hero.breakthroughs}/></div><Sprite name={'aspects:'+hero.aspect} size={30}/><Sprite name={'ranks:'+hero.rank} size={30}/></div>
}

export function HeroOrb({group,value,position}) {
 return <IconOrb name={group+':'+value} tone={value} className={'hero-orb hero-orb--'+position} label={group==='ranks'?value+' Rank':value}/>
}

export function HeroFragment({hero,amount,size=64}) {
  if (!hero) return null
  const aspect=hero.aspect.toLowerCase()
  return <span className="hero-fragment" data-aspect={aspect} role="img" aria-label={hero.name+' fragment'+(amount!==undefined?' · '+amount:'')} style={{width:size,height:size}}>
    <Sprite name={'hero-fragments:fragment_background_'+aspect} size="100%" className="hero-fragment__layer"/>
    <Sprite name={'heroes:'+hero.id+'/'+hero.id+'_circle'} size="68%" className="hero-fragment__portrait"/>
    <Sprite name={'hero-fragments:fragment_border_'+aspect} size="100%" className="hero-fragment__layer"/>
    {amount!==undefined && <span className="hero-fragment__amount">{amount.toLocaleString()}</span>}
  </span>
}

export function RosterHeroCard({hero, selected=false, onClick, onDragStart, onDragEnd, showProgress=true, locked=false, glossPreview}) {
 const Tag=onClick?'button':'div'
 if(locked)return <Tag className={'hero-card hero-card--locked'+(selected?' is-selected':'')} {...(onClick?{type:'button',onClick,'aria-pressed':selected}:{})}><span className="hero-card__art"><span className="hero-card__portrait"><Sprite name="interface_rewards:lock" size={62}/></span></span><strong>Undiscovered</strong><small className="hero-card__title">Not yet recorded</small></Tag>
 return <Tag data-gloss-preview={glossPreview} className={'hero-card'+(selected?' is-selected':'')} {...(onClick?{type:'button',onClick,draggable:!!onDragStart,onDragStart,onDragEnd,'aria-pressed':selected}:{})}>
 <span className="hero-card__art" style={{'--preview-art':`url(${getSpriteUrl('background','hero-preview/'+hero.aspect.toLowerCase())})`}}><span className={'hero-card__portrait aspect-'+hero.aspect.toLowerCase()}><Sprite name={'heroes:'+hero.id+'/'+hero.id+'_circle'} size="100%"/></span><HeroOrb group="aspects" value={hero.aspect} position="aspect"/><HeroOrb group="attributes" value={hero.primary} position="primary"/><HeroOrb group="ranks" value={hero.rank} position="rank"/></span><strong>{hero.name}</strong><small className="hero-card__title">{hero.title}</small>{showProgress && <><BreakthroughStars count={hero.breakthroughs}/><small>Lv. {hero.level ?? 1}</small></>}</Tag>
}


export function HeroSkillCard({hero,skill,label,detail,artworkSize=80,slot=abilitySlot(hero,skill)}) {
  return <Paper tone="soft" className="hero-overview-skill hero-aspect-surface" data-aspect={hero.aspect.toLowerCase()}>
    <SkillArtwork hero={hero} skill={skill} size={artworkSize} slot={slot}/>
    <div className="hero-overview-skill__body"><span className="skill-type-label">{slot!=='passive'&&<Sprite name={slot==='ultimate'?'actions:ultimate-skill':'actions:basic-skill'} size={18}/>} {label}</span><h5>{skill.name}</h5><p><SkillDescription text={skill.description??(slot==='passive'?passiveDescription(skill):'')}/></p>{detail && <small>{detail}</small>}</div>
  </Paper>
}

export function HeroUpgradeSummary({hero}) {
  return <div className="hero-upgrade-summary" data-aspect={hero.aspect.toLowerCase()}>
    {[
      ['Basic Attack','basicSkillUpgrades',hero.basicSkill],
      ['Ultimate','ultimateSkillUpgrades',hero.ultimateSkill],
      ['Hero enhancement','enhancements',null],
    ].map(([label,track,skill])=>{
      const nodes=hero[track]??[]
      return <div key={track} className="hero-upgrade-summary__row">
        <Tooltip content={<><strong>{skill?.name??label}</strong><span className="hero-upgrade-summary__description">{skill?<SkillDescription text={skill.description}/>: 'Eight shared enhancement nodes.'}</span></>}>
          <span className="hero-upgrade-summary__icon" tabIndex={0} aria-label={skill?.name??label}>{skill?<SkillArtwork hero={hero} skill={skill} size={44}/>:<Sprite name={'attributes:'+hero.primary} size={36}/>}</span>
        </Tooltip>
        <div className="hero-upgrade-summary__track">
          <div className="hero-upgrade-summary__heading"><strong>{label}</strong><small>{nodes.length}/8</small></div>
          <div className="hero-upgrade-summary__orbs progression-path progression-path--summary">
            {Array.from({length:8},(_,index)=>{
              const node=getUpgradeNode(track,index)
              const unlocked=nodes.includes(index)
              const available=hero.level>=node.level&&(index===0||nodes.includes(index-1))
              const status=unlocked?'Previewed':available?'Available':'Locked'
              return <span key={index} className="progression-step" data-path-complete={unlocked}><Tooltip content={<><strong>{label} · {index+1}: {node.name}</strong><span className="hero-upgrade-summary__description">{node.effect}</span><small>Level {node.level} · {status}</small></>} placement="top">
                <span tabIndex={0} className="hero-upgrade-orb" data-status={status.toLowerCase()} aria-label={label+' node '+(index+1)+' · '+status}>{unlocked?'✓':index+1}</span>
              </Tooltip></span>
            })}
          </div>
        </div>
      </div>
    })}
  </div>
}
