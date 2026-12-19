import './EmptyState.scss'

function EmptyState({
  icon,
  title,
  description,
  action,
  size = 'medium',
  className = '',
}) {
  return (
    <div className={['ui-empty-state', 'ui-empty-state--' + size, className].filter(Boolean).join(' ')} role="status">
      {icon && <div className="ui-empty-state__icon" aria-hidden="true">{icon}</div>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="ui-empty-state__action">{action}</div>}
    </div>
  )
}

export default EmptyState
