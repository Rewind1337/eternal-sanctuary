import Paper from './Paper.jsx'
import './SummaryStat.scss'

export default function SummaryStat({label,value,className=''}) {
  return <Paper tone="soft" className={'summary-stat '+className}><span>{label}</span><strong>{value}</strong></Paper>
}
