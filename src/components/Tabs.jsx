import Button from './Button.jsx'
import { cx } from '../utility/cx.js'
import './Tabs.scss'

function normalizeTab(tab) {
  return typeof tab === 'string'
    ? { value: tab, label: tab }
    : { ...tab, value: tab.value ?? tab.id, label: tab.label ?? tab.name }
}

function Tabs({
  tabs = [],
  value,
  onChange,
  variant = 'underline',
  size = 'medium',
  className,
  ariaLabel = 'Sections',
}) {
  return (
    <div className={cx('ui-tabs', 'ui-tabs--' + variant, className)}
      role="tablist" aria-label={ariaLabel}>
      {tabs.map((entry) => {
        const tab = normalizeTab(entry)
        const active = tab.value === value
        return (
          <Button
            key={tab.value}
            className="ui-tabs__tab"
            size={size}
            variant={active ? 'selected' : 'quiet'}
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            disabled={tab.disabled}
            title={tab.reason || undefined}
            onClick={() => onChange?.(tab.value)}
          >
            {tab.disabled && tab.reason ? <span aria-hidden="true">🔒</span> : tab.icon}
            {tab.label}
          </Button>
        )
      })}
    </div>
  )
}

export default Tabs
