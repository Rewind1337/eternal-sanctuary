import './Badge.scss'

function Badge({
  children,
  variant = 'neutral',
  size = 'medium',
  icon,
  className = '',
}) {
  return (
    <span className={['ui-badge', 'ui-badge--' + variant, 'ui-badge--' + size, className].filter(Boolean).join(' ')}>
      {icon}
      {children}
    </span>
  )
}

export default Badge
