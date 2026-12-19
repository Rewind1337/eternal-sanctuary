import Paper from '../../components/Paper.jsx'
import './CurrencyWidget.scss'

function CurrencyWidget({ icon, label, value }) {
  return (
    <Paper className="currency-widget" padding="8px 11px">
      <span className="currency-widget__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="currency-widget__content">
        <strong>{value}</strong>
        <span>{label}</span>
      </span>
    </Paper>
  )
}

export default CurrencyWidget
