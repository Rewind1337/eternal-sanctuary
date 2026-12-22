import { useGame } from '../../game/state/GameContext.js'
import { usePlaygroundClock } from '../../game/state/usePlaygroundClock.js'
import { productionOptions, accrueSelectable } from '../../game/data/selectableProduction.js'
import { getResource } from '../../data/resources.js'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
export default function SelectableProductionPanel({id}){
 const {state,dispatch}=useGame(),{now}=usePlaygroundClock()
 const p=accrueSelectable(state,id,now)
 return <Paper tone="soft"><h3>Passive production</h3><select aria-label="Production target" value={p.selected??''} onChange={e=>dispatch({type:'production/selectable',payload:{id,selection:e.target.value}})}><option value="" disabled>Choose output</option>{productionOptions(state,id).map(o=><option key={o.id} value={o.id}>{getResource(o.id)?.name??o.name} · {o.rate}/h base · {(p.bank[o.id]??0).toFixed(3)} stored</option>)}</select><Button disabled={!p.selected} onClick={()=>dispatch({type:'production/selectable',payload:{id,collect:true}})}>Collect production</Button></Paper>
}
