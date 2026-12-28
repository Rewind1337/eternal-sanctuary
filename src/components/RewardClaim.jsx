import Button from './Button.jsx'
import './RewardClaim.scss'

export default function RewardClaim({ready=true,claimed=false,onClaim,label='Claim',waitingLabel='Not reached'}){
  if(claimed||!ready)return <span className="reward-claim-status" data-claimed={claimed}>{claimed?'Claimed':waitingLabel}</span>
  return <Button className="reward-claim-button" size="small" variant="primary" onClick={onClaim}>{label}</Button>
}
