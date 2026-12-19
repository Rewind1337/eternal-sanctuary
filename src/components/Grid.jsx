import './Grid.scss'

function Grid({
  as: Element = 'div',
  children,
  className = '',
  columns = 2,
  minChildWidth,
  gap = 10,
  align = 'stretch',
  style,
  ...props
}) {
  return (
    <Element
      className={['ui-grid', className].filter(Boolean).join(' ')}
      style={{
        '--grid-columns': minChildWidth
          ? 'repeat(auto-fit, minmax(min(100%, ' + minChildWidth + '), 1fr))'
          : 'repeat(' + columns + ', minmax(0, 1fr))',
        '--grid-gap': typeof gap === 'number' ? gap + 'px' : gap,
        '--grid-align': align,
        ...style,
      }}
      {...props}
    >
      {children}
    </Element>
  )
}

export default Grid
