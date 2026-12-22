import { useState } from 'react'
import { Image } from 'lucide-react'
import Modal from '../../components/Modal.jsx'
import Paper from '../../components/Paper.jsx'
import Button from '../../components/Button.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import { assetCatalogue, findAssetUrl } from '../../data/assetIndex.js'
import { enemyRoster } from '../../game/data/enemyRoster.js'
import { enemySpriteKey } from '../../data/spriteDatabase.jsx'
import { abilityArtworkKey, unitAbilities } from '../../data/skillArtwork.js'
import { demoHeroes } from '../data/demoHeroes.js'
import './AssetCatalogue.scss'

const PAGE_SIZE = 48
const groups = [...new Set(assetCatalogue.map(asset => asset.group))]
const poseCoverage = ['side','side_attack','side_hurt','side_ultimate','side_defeat'].map(pose => ({
  pose, available: demoHeroes.filter(hero => findAssetUrl('heroes/'+hero.id+'/'+hero.id+'_'+pose)).length,
}))

const creatureCoverage = ['circle','portrait','full','side','side_attack','side_recoil','side_ultimate','side_defeat'].map(pose=>({
  pose, available: enemyRoster.filter(enemy=>findAssetUrl('enemies/'+enemySpriteKey(enemy,pose))).length,
}))

const enemyAbilityCoverage = ['basic','ultimate','passive'].map(slot=>{
  const keys=enemyRoster.flatMap(enemy=>unitAbilities(enemy).filter(entry=>entry.slot===slot).map(({skill})=>'skills/'+abilityArtworkKey(enemy,skill)))
  return {slot,total:keys.length,available:keys.filter(key=>findAssetUrl(key)).length}
})

export default function AssetCatalogue({ onClose }) {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')
  const [page, setPage] = useState(0)
  const filtered = assetCatalogue.filter(asset => (!group || asset.group === group) && asset.path.toLowerCase().includes(query.trim().toLowerCase()))
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  return <Modal isOpen onClose={onClose} eyebrow="Playground tools" title="Asset catalogue" description="Bundled image assets and combat sprite coverage." size="screen">
    <div className="asset-catalogue">
      <Paper tone="soft" className="asset-catalogue__summary"><strong>{assetCatalogue.length} images · {groups.length} categories</strong>{poseCoverage.map(({pose,available}) => <span key={pose}>{pose === 'side' ? 'Idle' : pose === 'side_attack' ? 'Attack / cast' : pose === 'side_hurt' ? 'Hit / hurt' : pose === 'side_ultimate' ? 'Ultimate' : 'Defeat'}: {available}/{demoHeroes.length}</span>)}</Paper>
      <Paper tone="soft" className="asset-catalogue__summary"><strong>Creature views</strong>{creatureCoverage.map(({pose,available})=><span key={pose}>{pose.replaceAll("_"," ")}: {available}/{enemyRoster.length}</span>)}</Paper>
      <Paper tone="soft" className="asset-catalogue__summary"><strong>Creature ability icons</strong>{enemyAbilityCoverage.map(({slot,total,available})=><span key={slot}>{slot}: {available}/{total}</span>)}</Paper>
      <p className="building-note">Coverage expects hero-name_side.webp plus attack, hurt, ultimate and defeat variants in each hero folder. Missing poses use idle art. Recovered recoil art uses the side_hurt filename. Only bundled assets are listed.</p>
      <div className="asset-catalogue__filters"><label>Search asset paths<input type="search" value={query} placeholder="e.g. verdant, status, tessa" onChange={event => { setQuery(event.target.value); setPage(0) }}/></label><label>Category<select value={group} onChange={event => { setGroup(event.target.value); setPage(0) }}><option value="">All categories</option>{groups.map(name => <option key={name} value={name}>{name} ({assetCatalogue.filter(asset => asset.group===name).length})</option>)}</select></label></div>
      <div className="asset-catalogue__pagination"><span>{filtered.length} matching images · Page {page+1} / {pages}</span><div><Button size="small" disabled={page===0} onClick={() => setPage(value => value-1)}>Previous</Button><Button size="small" disabled={page+1>=pages} onClick={() => setPage(value => value+1)}>Next</Button></div></div>
      {filtered.length ? <div className="asset-catalogue__grid">{filtered.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).map(asset => <Paper tone="soft" key={asset.path} className="asset-catalogue__item"><a href={asset.url} target="_blank" rel="noreferrer" aria-label={'Open '+asset.path}><img src={asset.url} alt={asset.name} loading="lazy" decoding="async"/></a><strong>{asset.name}</strong><small>{asset.path}</small></Paper>)}</div> : <EmptyState icon={<Image size={20}/>} title="No matching assets" description="Try a different search or category."/>}
    </div>
  </Modal>
}
