import { cloneElement, isValidElement, useId } from 'react'
import { cx } from '../utility/cx.js'
import './Tooltip.scss'

function Tooltip({
  children,
  content,
  placement = 'top',
  className,
}) {
  const id = useId()
  const trigger = isValidElement(children)
    ? cloneElement(children, {
      'aria-describedby': [
        children.props['aria-describedby'],
        id,
      ].filter(Boolean).join(' '),
    })
    : children

  return (
    <span className={cx('ui-tooltip', 'ui-tooltip--' + placement, className)}>
      {trigger}
      <span className="ui-tooltip__content" id={id} role="tooltip">
        {content}
      </span>
    </span>
  )
}

export default Tooltip
