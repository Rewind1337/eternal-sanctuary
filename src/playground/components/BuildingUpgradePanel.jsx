import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import RewardItems from '../../components/RewardItems.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { buildingAccess } from '../../game/data/buildingWorkspaces.js'
import { buildingUpgradeRequirements, economy } from '../../game/data/prototypeEconomy.js'
import { useGame } from '../../game/state/GameContext.js'

export default function BuildingUpgradePanel({ buildingId }) {
  const { state, dispatch } = useGame()
  const building = state.sanctuary.buildings.find(b => b.buildingId === buildingId)
  if (!building || !buildingAccess(state, buildingId).unlocked) return null
  const cost = buildingUpgradeRequirements(building.level)
  const nextLevel = building.level + 1
  const ready = cost && state.account.level >= cost.accountLevel && state.resources.aether >= cost.aether && (state.resources.buildingSupplies ?? 0) >= cost.buildingSupplies
  return <Paper tone="soft" className="workspace-assignment__card">
    <div className="workspace-assignment__header">
      <Sprite name="resources:building-supplies" size={48}/>
      <div className="workspace-assignment__heading">
        <h3>Building level {building.level} / {economy.buildingCap}</h3>
        <p>{cost ? `Upgrade to Level ${nextLevel}` : 'Maximum prototype building level reached.'}</p>
      </div>
    </div>
    {cost && <>
      <RewardItems rewards={[{id:'aether',amount:cost.aether},{id:'building-supplies',amount:cost.buildingSupplies}]} compact/>
      <div className="building-stack"><p>Aether: {state.resources.aether.toLocaleString()} / {cost.aether.toLocaleString()} · {state.resources.aether>=cost.aether?'Ready':'Insufficient'}</p><p>Building Supplies: {(state.resources.buildingSupplies??0).toLocaleString()} / {cost.buildingSupplies.toLocaleString()} · {(state.resources.buildingSupplies??0)>=cost.buildingSupplies?'Ready':'Insufficient'}</p></div>
      <p>Account Level {cost.accountLevel} required · Current: {state.account.level}</p>
      {economy.workforceLevels.includes(nextLevel) && <p>Unlocks one additional workforce slot.</p>}
      {buildingId === 'forge' && <p>Item-level cap increases to {nextLevel * 10}.</p>}
      <Button disabled={!ready} onClick={() => dispatch({type:'sanctuary/upgrade-building',payload:buildingId})}>Upgrade building</Button>
    </>}
  </Paper>
}
