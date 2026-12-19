import { cx } from '../utility/cx.js'
import './Button.scss'

function Button({
  children,
  className,
  icon,
  trailingIcon,
  variant = 'secondary',
  size = 'medium',
  type = 'button',
  ...props
}) {
  return (
    <button
      className={cx(
        'ui-button',
        'ui-button--' + variant,
        'ui-button--' + size,
        className,
      )}
      type={type}
      {...props}
    >
      {icon && (
        <span className="ui-button__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {children && <span className="ui-button__label">{children}</span>}
      {trailingIcon && (
        <span className="ui-button__trailing" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </button>
  )
}

export default Button
