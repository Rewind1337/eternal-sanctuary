import './ProgressBar.scss'

function ProgressBar({
  value = 0,
  max = 100,
  label,
  showPercent = false,
  className = '',
}) {
  const safeMax = Math.max(1, max)
  const safeValue = Math.min(safeMax, Math.max(0, value))
  const percentage = Math.round((safeValue / safeMax) * 100)

  return (
    <div
      className={['progress-bar', className].filter(Boolean).join(' ')}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={safeValue}
    >
      <span
        className="progress-bar__fill"
        style={{ width: percentage + '%' }}
      />
      {showPercent && (
        <span className="progress-bar__value">{percentage}%</span>
      )}
    </div>
  )
}

export default ProgressBar
