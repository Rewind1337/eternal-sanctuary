import Button from './Button.jsx'
import { cx } from '../utility/cx.js'
import './SegmentedControl.scss'

function SegmentedControl({
  options = [],
  value,
  onChange,
  size = 'medium',
  className,
  ariaLabel = 'Choose an option',
}) {
  return (
    <div
      className={cx('segmented-control', className)}
      role="group"
      aria-label={ariaLabel}
    >
      {options.map((entry) => {
        const option = typeof entry === 'string'
          ? { value: entry, label: entry }
          : entry
        const active = option.value === value

        return (
          <Button
            key={option.value}
            className="segmented-control__option"
            size={size}
            variant={active ? 'selected' : 'quiet'}
            disabled={option.disabled}
            aria-pressed={active}
            onClick={() => onChange?.(option.value)}
          >
            {option.icon}
            {option.label}
          </Button>
        )
      })}
    </div>
  )
}

export default SegmentedControl
