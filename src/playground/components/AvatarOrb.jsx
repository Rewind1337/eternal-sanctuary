import { cx } from '../../utility/cx.js'
import './AvatarOrb.scss'

function AvatarOrb({ variant = 'moon', size = 'medium', label }) {
  return (
    <span
      className={cx('avatar-orb', 'avatar-orb--' + size)}
      data-variant={variant}
      aria-label={label}
      role={label ? 'img' : undefined}
    >
      <span className="avatar-orb__core">{label ? label.slice(0, 2) : '✦'}</span>
      <span className="avatar-orb__shine" aria-hidden="true" />
    </span>
  )
}

export default AvatarOrb
