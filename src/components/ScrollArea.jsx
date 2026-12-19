import './ScrollArea.scss'

function ScrollArea({
  children,
  className = '',
  axis = 'y',
  maxHeight,
  padding = 0,
  ...props
}) {
  return (
    <div
      className={['ui-scroll-area', 'ui-scroll-area--' + axis, className].filter(Boolean).join(' ')}
      style={{ maxHeight, padding }}
      {...props}
    >
      {children}
    </div>
  )
}

export default ScrollArea
