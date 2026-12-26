import { sprites } from './sprites.js'

import { findAssetUrl } from './assetIndex.js'

const aliases = {
  'actions:hero-promotion': 'hero-promotion_version_2',
  'buildings:forge': 'forge-armory',
  'resources:tempering-dust': 'tempering-dust-1',
  'resources:summon-token': 'summoning-scroll',
}

export function enemySpriteKey(unit, pose = 'circle') {
  const id = (unit.definitionId ?? unit.id.split(':').at(-1)).replaceAll('-', '_')
  return unit.aspect.toLowerCase() + '/' + id + '/' + id + '_' + pose
}

export function getSpriteUrl(group, key) {
  const normalized = key.toLowerCase().replace(/['’]/g, '').replace(/\s+/g, '-')
  const filename = aliases[group + ':' + normalized] ?? normalized
  return findAssetUrl(group + '/' + filename)
}

export function Sprite({ name, size = 24, ...props }) {
  const [group, key] = name.includes(':')
    ? name.split(':', 2)
    : ['actions', name]
  const url = getSpriteUrl(group, key)
  if (url) {
    return <img src={url} alt="" aria-hidden="true" width={typeof size === 'number' ? size : undefined} height={typeof size === 'number' ? size : undefined} draggable={false} {...props} style={{ width: size, height: size, objectFit: 'contain', ...props.style }} />
  }
  const Icon = sprites[group]?.[key]
  return Icon ? <Icon aria-hidden="true" size={size} {...props} /> : null
}
