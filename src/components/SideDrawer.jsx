import { useEffect, useId } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../utility/cx.js'
import './SideDrawer.scss'

function SideDrawer({
  id,
  isOpen,
  onClose,
  side = 'right',
  eyebrow,
  title,
  description,
  children,
  footer,
  width = 'min(480px, 100vw)',
  layerClassName,
  headerArtwork,
  headerIcon,
  viewportBackdrop = false,
}) {
  const titleId = useId()

  useEffect(() => {
    if (!isOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (viewportBackdrop && !isOpen) return null

  const drawer = (
    <div
      className={cx('side-drawer-layer', isOpen && 'side-drawer-layer--open', viewportBackdrop && 'side-drawer-layer--viewport', layerClassName)}
      aria-hidden={!isOpen}
      data-town-ui
    >
      {isOpen && (
        <button
          className="side-drawer__backdrop"
          type="button"
          aria-label="Close drawer"
          onClick={onClose}
        />
      )}

      <aside
        id={id}
        className={cx(
          'side-drawer',
          'side-drawer--' + side,
          isOpen && 'side-drawer--open',
        )}
        style={{ '--side-drawer-width': width }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="side-drawer__header" style={headerArtwork ? {backgroundImage:`linear-gradient(90deg, #121e2bec, #121e2b9c), url("${headerArtwork}")`, backgroundSize:"cover",backgroundPosition:"center"} : undefined}>
          {headerIcon && <div className="side-drawer__header-icon">{headerIcon}</div>}
          <div className="side-drawer__heading">
            {eyebrow && (
              <span className="side-drawer__eyebrow">{eyebrow}</span>
            )}
            <h2 className="side-drawer__title" id={titleId}>
              {title}
            </h2>
            {description && (
              <p className="side-drawer__description">{description}</p>
            )}
          </div>

          <button
            className="side-drawer__close"
            type="button"
            aria-label="Close drawer"
            onClick={onClose}
            tabIndex={isOpen ? 0 : -1}
          >
            ×
          </button>
        </header>

        <div className="side-drawer__content">{children}</div>
        {footer && <footer className="side-drawer__footer">{footer}</footer>}
      </aside>
    </div>
  )

  return viewportBackdrop ? createPortal(drawer, document.body) : drawer
}

export default SideDrawer
