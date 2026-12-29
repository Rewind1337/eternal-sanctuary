import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../utility/cx.js'
import IconOrb from './IconOrb.jsx'
import './Modal.scss'

function Modal({
  isOpen,
  onClose,
  eyebrow,
  icon,
  title,
  description,
  children,
  size = 'medium',
  accent,
  headerActions,
  layerClassName,
}) {
  const titleId = useId()
  const layerRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape' && document.querySelectorAll('.ui-modal-layer')[document.querySelectorAll('.ui-modal-layer').length - 1] === layerRef.current) onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const ornamented = ['large','wide','screen'].includes(size)

  return createPortal(
    <div ref={layerRef} className={cx("ui-modal-layer", layerClassName)} data-town-ui>
      <button
        className="ui-modal-backdrop"
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
      />

      <section
        className={cx('ui-modal', 'ui-modal--' + size, ornamented && 'ui-modal--ornamented')}
        style={accent ? { '--dialog-accent': accent } : undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {ornamented && <span className="ui-modal__corners" aria-hidden="true"><span/><span/><span/><span/></span>}
        <header className="ui-modal__header">
          <div className="ui-modal__heading">
            {icon && <IconOrb name={icon} tone="gold" size={48} iconSize={34}/>}
            <div>
            {eyebrow && <span className="ui-modal__eyebrow">{eyebrow}</span>}
            <h2 className="ui-modal__title" id={titleId}>
              {title}
            </h2>
            {description && (
              <p className="ui-modal__description">{description}</p>
            )}
            </div>
          </div>

          <div className="ui-modal__actions">
          {headerActions}
          <button
            className="ui-modal__close"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            ×
          </button>
          </div>
        </header>

        <div className="ui-modal__content">{children}</div>
      </section>
    </div>,
    document.body,
  )
}

export default Modal
