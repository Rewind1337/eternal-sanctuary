import { cx } from '../utility/cx.js'
import './Paper.scss'

function Paper({
  as: Element = 'div',
  children,
  className,
  padding = 14,
  tone = 'surface',
  style,
  ...props
}) {
  return (
    <Element
      className={cx('paper', 'paper--' + tone, className)}
      style={{ padding, ...style }}
      {...props}
    >
      {children}
    </Element>
  )
}

export default Paper
