import { sprites } from './sprites.js'

const images = import.meta.glob('../assets/**/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

const aliases = {
  'buildings:forge': 'forge-armory',
  'resources:tempering-dust': 'tempering-dust-1',
  'resources:summon-token': 'summoning-scroll',
}

export function getSpriteUrl(group, key) {
  const normalized = key.toLowerCase().replace(/['’]/g, '').replace(/\s+/g, '-')
  const filename = aliases[group + ':' + normalized] ?? normalized
  return images['../assets/' + group + '/' + filename + '.webp']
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
