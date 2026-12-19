import { cloneElement, isValidElement, useEffect, useId, useRef, useState } from 'react'
import { cx } from '../utility/cx.js'
import './Popover.scss'

function Popover({
  trigger,
  title,
  children,
  placement = 'bottom',
  className,
  closeOnSelect = false,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    if (!isOpen) return undefined

    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setIsOpen(false)
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const triggerProps = {
    'aria-haspopup': 'dialog',
    'aria-expanded': isOpen,
    onClick: (event) => {
      trigger?.props?.onClick?.(event)
      setIsOpen((open) => !open)
    },
  }

  const triggerElement = isValidElement(trigger)
    ? cloneElement(trigger, triggerProps)
    : <button type="button" className="ui-popover__trigger" {...triggerProps}>{trigger}</button>

  return (
    <div ref={rootRef}
      className={cx('ui-popover', 'ui-popover--' + placement, className)}>
      {triggerElement}
      {isOpen && (
        <section className="ui-popover__panel"
          role="dialog" aria-labelledby={titleId}
          onClick={() => {
            if (closeOnSelect) setIsOpen(false)
          }}>
          {title && <h3 id={titleId}>{title}</h3>}
          {children}
        </section>
      )}
    </div>
  )
}

export default Popover
