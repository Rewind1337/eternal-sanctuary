import { useGame } from '../../game/state/GameContext.js'
import { usePlaygroundClock } from '../../game/state/usePlaygroundClock.js'
import { productionOptions, accrueSelectable } from '../../game/data/selectableProduction.js'
import { getResource } from '../../data/resources.js'
import { selectableProductionRate, formatProductionAmount } from '../data/productionPresentation.js'
import { ProductionSummary } from './ProductionSummary.jsx'
import Paper from '../../components/Paper.jsx'
import Button from '../../components/Button.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { HeroFragment } from './HeroPresentation.jsx'
import { demoHeroes } from '../data/demoHeroes.js'
export default function SelectableProductionPanel({id,showStoredOutputs=false,title}){
 const {state,dispatch}=useGame(),{now}=usePlaygroundClock()
 const p=accrueSelectable(state,id,now),options=productionOptions(state,id),selected=options.find(o=>o.id===p.selected)
 const rate=selectableProductionRate(state,id,selected)
 const controls=<label className="building-field">Production target<select value={p.selected??''} onChange={e=>dispatch({type:'production/selectable',payload:{id,selection:e.target.value}})}><option value="" disabled>Choose output</option>{options.map(o=><option key={o.id} value={o.id}>{getResource(o.id)?.name??o.name} · {formatProductionAmount(selectableProductionRate(state,id,o))}/h · {formatProductionAmount(p.bank[o.id]??0)} stored</option>)}</select></label>
 const stored=p.bank[p.selected]??0
 const otherStored=options.filter(o=>o.id!==p.selected&&(p.bank[o.id]??0)>0)
 const collectible=Math.min(Math.floor(stored),id==='shrine'?100-p.claimed:Infinity)
 const canBank=stored>(state.selectableProduction?.[id]?.bank?.[p.selected]??0)
 const groups=selected?[{id,entries:[{id:selected.id,resourceId:selected.id,name:id==='shrine'?selected.name+' fragments':undefined,art:id==='shrine'?<HeroFragment hero={demoHeroes.find(h=>h.id===selected.id)} size={34}/>:undefined,outputLabel:id==='shrine'?'100/day cap (UTC)':undefined,stored:p.bank[selected.id]??0,rate,output:rate*12}],canCollect:collectible>0||canBank,label:collectible>0?'Collect production':canBank?'Bank progress':'Collect production'}]:[]
 return <><ProductionSummary title={title} groups={groups} controls={controls} onCollect={()=>dispatch({type:'production/selectable',payload:{id,collect:true}})} note={id==='shrine'?'Daily cap: '+formatProductionAmount(p.generated)+' / 100 generated · '+p.claimed+' / 100 collected (UTC). Stored fragments are retained per hero.':'Stored amounts are retained per output. Switching targets stops production of the previous material; collect whole units when ready.'}/>
 {showStoredOutputs&&otherStored.length>0&&<Paper tone="soft" className="stored-output-list"><h4>Other stored materials</h4>{otherStored.map(o=><div key={o.id}><Sprite name={getResource(o.id)?.sprite} size={34}/><span><strong>{getResource(o.id)?.name??o.name}</strong><small>{formatProductionAmount(p.bank[o.id])} stored · paused</small></span><Button variant="quiet" size="small" onClick={()=>dispatch({type:'production/selectable',payload:{id,selection:o.id}})}>Select output</Button></div>)}</Paper>}
 </>
}
