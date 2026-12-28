import { ArrowRight } from 'lucide-react'
import Paper from './Paper.jsx'
import './ResourceExchangePreview.scss'

// Presentation only. Transaction validation and confirmation remain with the caller.
export default function ResourceExchangePreview({spend,receive}) {
  const side=(label,entry)=><div className="resource-exchange-preview__side">{entry.art}<div><small>{label}</small><strong>{entry.label}</strong></div></div>
  return <Paper tone="soft" className="resource-exchange-preview" aria-label="Transaction preview">{side('Spend',spend)}<ArrowRight size={20} aria-hidden="true"/>{side('Receive',receive)}</Paper>
}
