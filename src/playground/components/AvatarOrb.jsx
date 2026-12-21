import { cx } from '../../utility/cx.js'
import { getSpriteUrl } from '../../data/spriteDatabase.jsx'
import './AvatarOrb.scss'

function AvatarOrb({ variant = 'moon', size = 'medium', label, heroId, border }) {
  heroId = heroId ?? (variant.startsWith('hero:') ? variant.slice(5) : undefined)
  if (heroId && variant.startsWith('hero:')) variant = 'moon'
  const aspect = ({ moon: 'hollow', moss: 'verdant', ember: 'radiant', tide: 'tidal' })[variant] ?? variant
  const portrait = heroId && getSpriteUrl('heroes', heroId + '/' + heroId + '_circle')
  const frame = border && getSpriteUrl('avatar_borders',border)
  const emblem = !heroId && getSpriteUrl('aspects', aspect)
  return (
    <span
      className={cx('avatar-orb', 'avatar-orb--' + size, frame && 'avatar-orb--framed')}
      data-variant={aspect}
      aria-label={label}
      role={label ? 'img' : undefined}
    >
      {portrait ? <img className="avatar-orb__portrait" src={portrait} alt="" /> : emblem ? <img className="avatar-orb__emblem" src={emblem} alt="" /> : <span className="avatar-orb__core">{label ? label.slice(0, 2) : '✦'}</span>}
      {!portrait && <span className="avatar-orb__shine" aria-hidden="true" />}
      {frame && <img className="avatar-orb__frame" src={frame} alt="" aria-hidden="true"/>}
    </span>
  )
}

export default AvatarOrb
