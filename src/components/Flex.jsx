import './Flex.scss'

function Flex({
  as: Element = 'div',
  children,
  className = '',
  direction = 'row',
  align = 'center',
  justify = 'flex-start',
  wrap = false,
  gap = 8,
  padding = 0,
  style,
  ...props
}) {
  return (
    <Element
      className={['ui-flex', className].filter(Boolean).join(' ')}
      style={{
        '--flex-direction': direction,
        '--flex-align': align,
        '--flex-justify': justify,
        '--flex-wrap': wrap ? 'wrap' : 'nowrap',
        '--flex-gap': typeof gap === 'number' ? gap + 'px' : gap,
        padding,
        ...style,
      }}
      {...props}
    >
      {children}
    </Element>
  )
}

export default Flex
