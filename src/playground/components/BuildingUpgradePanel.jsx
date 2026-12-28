import { buildingProductionRates, formatProductionAmount } from '../data/productionPresentation.js'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import ResourceRequirements from '../../components/ResourceRequirements.jsx'
import { getResource } from '../../data/resources.js'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { expeditionOfferCount } from '../../game/data/expeditionOffers.js'
import { energyInterval } from '../../game/data/expeditionEnergy.js'
import { gardenPlotCapacity, gardenSpeed } from '../../game/data/conservatory.js'
import { buildingAccess } from '../../game/data/buildingWorkspaces.js'
import { buildingUpgradeRequirements, economy } from '../../game/data/prototypeEconomy.js'
import { useGame } from '../../game/state/GameContext.js'
import './WorkspaceAssignmentPanel.scss'

export default function BuildingUpgradePanel({ buildingId }) {
  const { state, dispatch } = useGame()
  const building = state.sanctuary.buildings.find(b => b.buildingId === buildingId)
  if (!building || !buildingAccess(state, buildingId).unlocked) return null
  const cost = buildingUpgradeRequirements(building.level)
  const nextLevel = building.level + 1
  const ready = cost && state.account.level >= cost.accountLevel && state.resources.aether >= cost.aether && (state.resources.buildingSupplies ?? 0) >= cost.buildingSupplies
  const nextWorkspaceCount=economy.workforceLevels.filter(level=>level<=nextLevel).length
  const projectedState=cost&&{...state,sanctuary:{...state.sanctuary,buildings:state.sanctuary.buildings.map(b=>b===building?{...b,level:nextLevel,workspaces:[...b.workspaces,...Array.from({length:Math.max(0,nextWorkspaceCount-b.workspaces.length)},()=>({assignedHeroId:null}))]}:b)}}
  const outputs=buildingProductionRates(state,buildingId)
  const nextOutputs=cost?buildingProductionRates(projectedState,buildingId):[]
  return <Paper tone="soft" className="workspace-assignment__card building-upgrade-panel">
    <div className="workspace-assignment__header">
      <Sprite name="resources:building-supplies" size={48}/>
      <div className="workspace-assignment__heading">
        <h3>Building level {building.level} / {economy.buildingCap}</h3>
        <p>{cost ? `Upgrade to Level ${nextLevel}` : 'Maximum prototype building level reached.'}</p>
      </div>
    </div>
    {cost && <>
      <div className="building-upgrade-panel__grid">
        <section><h4>Upgrade requirements</h4><ResourceRequirements requirements={[{id:'aether',amount:cost.aether},{id:'building-supplies',amount:cost.buildingSupplies}]} balances={state.resources}/><p className="building-upgrade-panel__gate" data-ready={state.account.level>=cost.accountLevel}>Account level {state.account.level} / {cost.accountLevel} · {state.account.level>=cost.accountLevel?'Ready':'Required level not reached'}</p></section>
        <section><h4>Level {nextLevel} benefits</h4>
          <div className="building-upgrade-panel__benefit"><small>Workspaces</small><strong>{building.workspaces.length === nextWorkspaceCount ? nextWorkspaceCount + " (unchanged)" : building.workspaces.length + " → " + nextWorkspaceCount}</strong></div>
          {outputs.length>0&&<small>Production at current account level</small>}
          {outputs.map((output,index)=><div key={output.id} className="building-upgrade-panel__benefit building-upgrade-panel__rate"><Sprite name={getResource(output.resourceId)?.sprite} size={26}/><div><small>{getResource(output.resourceId)?.name} / hour</small><strong>{formatProductionAmount(output.rate)} → {formatProductionAmount(nextOutputs[index].rate)}</strong></div></div>)}
          {economy.workforceLevels.includes(nextLevel) && <p>Unlocks one additional workforce slot.</p>}
          {buildingId === 'conservatory' && <>
            <div className="building-upgrade-panel__benefit"><small>Garden plots</small><strong>{gardenPlotCapacity(building.level) === gardenPlotCapacity(nextLevel) ? gardenPlotCapacity(nextLevel) + ' (unchanged)' : gardenPlotCapacity(building.level) + ' → ' + gardenPlotCapacity(nextLevel)}</strong></div>
            <div className="building-upgrade-panel__benefit"><small>Crop growth speed</small><strong>{formatProductionAmount(gardenSpeed(state))}× → {formatProductionAmount(gardenSpeed(projectedState))}×</strong></div>
          </>}
          {buildingId==='harbour'&&<div className="building-upgrade-panel__benefit"><small>Expedition board slots</small><strong>{expeditionOfferCount(state)} → {expeditionOfferCount(projectedState)}</strong></div>}
          {buildingId==='lighthouse'&&<div className="building-upgrade-panel__benefit"><small>Minutes per Energy</small><strong>{formatProductionAmount(energyInterval(state)/60000)} → {formatProductionAmount(energyInterval(projectedState)/60000)}</strong></div>}
          {buildingId === 'forge' && <p>Item-level cap increases to {nextLevel * 10}.</p>}
          <p>Account experience: +{economy.accountBuildingXp}</p>
        </section>
      </div>
      <Button disabled={!ready} onClick={() => dispatch({type:'sanctuary/upgrade-building',payload:buildingId})}>Upgrade building</Button>
    </>}
  </Paper>
}
