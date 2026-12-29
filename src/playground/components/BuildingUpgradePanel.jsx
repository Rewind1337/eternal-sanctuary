import { buildingProductionRates, formatProductionAmount, selectableProductionRate } from '../data/productionPresentation.js'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import ResourceRequirements from '../../components/ResourceRequirements.jsx'
import { getResource } from '../../data/resources.js'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { HeroFragment } from './HeroPresentation.jsx'
import { demoHeroes } from '../data/demoHeroes.js'
import { expeditionOfferCount } from '../../game/data/expeditionOffers.js'
import { energyInterval, formatEnergyDuration } from '../../game/data/expeditionEnergy.js'
import { townShopOffers } from '../../game/data/townShop.js'
import { productionOptions } from '../../game/data/selectableProduction.js'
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
  const selectable=['grand-archive','alchemical-laboratory','shrine'].includes(buildingId)
  const archiveOptions=selectable?productionOptions(state,buildingId):[]
  const archiveTarget=archiveOptions.find(o=>o.id===state.selectableProduction?.[buildingId]?.selected)
  const shopBefore=townShopOffers.filter(o=>o.minBuildingLevel<=building.level),shopAfter=townShopOffers.filter(o=>o.minBuildingLevel<=nextLevel)
  const newShopOffers=shopAfter.filter(o=>!shopBefore.includes(o))
  const newArchiveOptions=cost&&selectable?productionOptions(projectedState,buildingId).filter(o=>!archiveOptions.some(previous=>previous.id===o.id)):[]

  return <Paper tone="ornate" className="workspace-assignment__card building-upgrade-panel">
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
          {buildingId==='lighthouse'&&<><div className="building-upgrade-panel__benefit"><small>Recharge interval per Energy</small><strong>{formatEnergyDuration(energyInterval(state))} → {formatEnergyDuration(energyInterval(projectedState))}</strong><small>{Math.round((energyInterval(state)/energyInterval(projectedState)-1)*100)}% faster regeneration at current account level</small></div><div className="building-upgrade-panel__benefit"><small>Storage capacity</small><strong>{state.resources.expeditionEnergyCap} (unchanged)</strong></div></>}
          {buildingId==='trading-post'&&<div className="building-upgrade-panel__benefit"><small>Available stock offers</small><strong>{shopBefore.length} → {shopAfter.length}</strong><small>{newShopOffers.length?newShopOffers.map(o=>o.rank?o.rank+'-rank hero fragments':o.selection==='aspects'?'Breakthrough materials':o.selection==='manuals'?'Skill manuals':getResource(o.resource)?.name??o.id).join(' · '):'No additional stock at this level.'}</small></div>}
          {buildingId==='shrine'&&<p>Daily fragment cap: 100 (unchanged).</p>}
          {selectable&&<><div className="building-upgrade-panel__benefit"><small>{buildingId==='grand-archive'?'Available manual recipes':buildingId==='shrine'?'Eligible owned heroes':'Available production outputs'}</small><strong>{archiveOptions.length} → {archiveOptions.length+newArchiveOptions.length}</strong>{newArchiveOptions.length>0&&<small>Unlocks {newArchiveOptions.map(o=>getResource(o.id)?.name??o.name).join(' · ')}</small>}</div>{archiveTarget&&<div className="building-upgrade-panel__benefit building-upgrade-panel__rate">{buildingId==='shrine'?<HeroFragment hero={demoHeroes.find(h=>h.id===archiveTarget.id)} size={28}/>:<Sprite name={getResource(archiveTarget.id)?.sprite} size={28}/>}<div><small>{buildingId==='shrine'?archiveTarget.name+' fragments':getResource(archiveTarget.id)?.name??archiveTarget.name} / hour{buildingId==='shrine'?' (before daily cap)':''}</small><strong>{formatProductionAmount(selectableProductionRate(state,buildingId,archiveTarget))} → {formatProductionAmount(selectableProductionRate(projectedState,buildingId,archiveTarget))}</strong></div></div>}</>}
          {buildingId === 'forge' && <p>Item-level cap increases to {nextLevel * 10}.</p>}
          <p>Account experience: +{economy.accountBuildingXp}</p>
        </section>
      </div>
      <Button disabled={!ready} onClick={() => dispatch({type:'sanctuary/upgrade-building',payload:buildingId})}>Upgrade building</Button>
    </>}
  </Paper>
}
