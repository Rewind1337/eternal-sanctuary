import { sprites } from './sprites.js'

export function Sprite({ name, ...props }) {
  const [group, key] = name.includes(':')
    ? name.split(':', 2)
    : ['actions', name]
  const Icon = sprites[group]?.[key]
  return Icon ? <Icon aria-hidden="true" {...props} /> : null
}
