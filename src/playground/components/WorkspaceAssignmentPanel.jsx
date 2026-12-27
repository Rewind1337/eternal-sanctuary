import { formatProductionAmount, passiveCollectionPresentation } from '../data/productionPresentation.js'
import { passiveOutputs, passiveRate, accruedPassive } from '../../game/data/passiveProduction.js'
import { usePlaygroundClock } from '../../game/state/usePlaygroundClock.js'
import { getResource } from '../../data/resources.js'
import Button from '../../components/Button.jsx'
import { CompactHero } from './HeroPresentation.jsx'
import { deriveOwnedHeroStats } from '../../game/data/progression.js'
import { economy } from '../../game/data/prototypeEconomy.js'
import Paper from '../../components/Paper.jsx'
import { demoHeroes } from '../data/demoHeroes.js'
import { useGame } from '../../game/state/GameContext.js'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { featureAccess } from '../../game/data/featureUnlocks.js'
import { workspaceDefinitionFor, preferredWorkplaceRole } from '../../game/data/buildingWorkspaces.js'
import { buildings } from '../data/buildings.js'
import './WorkspaceAssignmentPanel.scss'

function findOtherAssignment(sanctuary, heroId, currentWorkspaceId) {
  for (const buildingState of sanctuary?.buildings ?? []) {
    const workspace = (buildingState.workspaces ?? []).find(entry => entry.assignedHeroId === heroId && entry.id !== currentWorkspaceId)
    if (workspace) return buildings.find(building => building.id === buildingState.buildingId)?.name ?? buildingState.buildingId
  }
  return null
}

function WorkspaceSlotCard({ building, buildingState, workspace, definition, workspaceIndex, state, dispatch }) {
  const assignedHero = demoHeroes.find(hero => hero.id === workspace.assignedHeroId)
  const ownedHeroes = demoHeroes.filter(hero => state.heroes.ownedHeroIds.includes(hero.id))

  function assignHero(heroId) {
    dispatch({
      type: 'sanctuary/assign-hero',
      payload: {
        buildingId: building.id,
        workspaceId: workspace.id,
        heroId: heroId || null,
      },
    })
  }

  return (
    <Paper tone="soft" className="workspace-assignment__card" key={workspace.id}>
      <div className="workspace-assignment__header" style={{'--facility-accent':building.color}}>
        <Sprite name={'jobs:' + building.id} size={48}/>
        <div className="workspace-assignment__heading">
          <span className="workspace-assignment__eyebrow">WORKSPACE {workspaceIndex + 1} · BUILDING LEVEL {buildingState.level}</span>
          <h3>{definition.roleTitle}</h3>
          <p>{definition.description}</p>
        </div>
        <span className={assignedHero ? 'workspace-assignment__status is-staffed' : 'workspace-assignment__status'}>
          {assignedHero ? 'Staffed' : 'Vacant'}
        </span>
      </div>


      <label className="workspace-assignment__field">
        <span>Assign hero</span>
        <select value={workspace.assignedHeroId ?? ''} onChange={event => assignHero(event.target.value)}>
          <option value="">Unassigned</option>
          {ownedHeroes.map(hero => {
            const preferredRole = preferredWorkplaceRole(hero, building.name)
            const assignedElsewhere = findOtherAssignment(state.sanctuary, hero.id, workspace.id)
            const suffix = assignedElsewhere
              ? ' · move from ' + assignedElsewhere
              : preferredRole
                ? ' · preferred: ' + preferredRole
                : ' · general assignment'
            return <option key={hero.id} value={hero.id} disabled={state.expeditions?.some(expedition => expedition.heroIds.includes(hero.id))}>{hero.name}{suffix}{state.expeditions?.some(expedition => expedition.heroIds.includes(hero.id)) ? " · on expedition" : ""}</option>
          })}
        </select>
      </label>

      {assignedHero && (
        <div className="workspace-assignment__worker">
          <div>
            <CompactHero hero={{...deriveOwnedHeroStats(assignedHero,state),...state.heroes.upgradePreviews?.[assignedHero.id],level:state.heroes.levels[assignedHero.id]??1}}/>
            <small>{preferredWorkplaceRole(assignedHero, building.name) ? 'Preferred role: ' + preferredWorkplaceRole(assignedHero, building.name) : 'Assigned as a general worker'}</small>
          </div>
          <Button size="small" variant="quiet" onClick={() => assignHero('')}>Remove</Button>
        </div>
      )}

      <div className="workspace-assignment__production">
        <span className="workspace-assignment__eyebrow">{
          definition.outputType === 'service' ? 'SERVICE FOCUS'
            : definition.outputType === 'harvest' ? 'HARVEST FOCUS'
              : definition.outputType === 'manual-exchange' ? 'MANUAL EXCHANGE'
                : definition.outputType === 'undecided' ? 'FUTURE ROLE'
                  : 'PRODUCTION FOCUS'
        }</span>
        <strong>{assignedHero || definition.outputType === 'passive-resource' ? definition.productionLabel : 'Vacant'}</strong>
        <p>{definition.productionDescription}</p>
      </div>
    </Paper>
  )
}

function WorkspaceAssignmentPanel({ building, compact = false }) {
  const { state, dispatch } = useGame()
  const {now}=usePlaygroundClock()
  const output=passiveOutputs[building.id]
  const accrued=output?accruedPassive(state,building.id,now):{pending:0}
  const resource=output?getResource(output.resource):null
  const rate=output?passiveRate(state,building.id):0
  const collection=passiveCollectionPresentation(accrued,state.passiveProduction?.[building.id],rate)
  const buildingState = state.sanctuary?.buildings?.find(entry => entry.buildingId === building.id)
  const definition = workspaceDefinitionFor(building.id)
  const workspaceCards = (buildingState?.workspaces ?? []).map(workspace => ({ workspace, definition }))
  const access = featureAccess(state, building.id, 'Workspaces')
  if (!access.unlocked) return <p className="building-note">{building.name} Workspaces · {access.reason}</p>


  if (!buildingState || !definition || !workspaceCards.length) {
    return <p className="building-note">This building has no configured workspace yet.</p>
  }

  return (
    <section className={compact ? 'workspace-assignment workspace-assignment--compact' : 'workspace-assignment'}>
      {!compact && (
        <div className="workspace-assignment__intro">
          <span className="building-eyebrow">WORKFORCE</span>
          <h3>Building workspaces</h3>
          <p>{workspaceCards.length} / {economy.workforceLevels.length} workspaces unlocked · additional slots at levels 4, 7 and 10.</p>
        </div>
      )}

      
      {output&&<><Paper tone="soft" className="workspace-production-summary"><div className="workspace-production-summary__amount"><Sprite name={resource?.sprite} size={44}/><div><small>Stored {resource?.name}</small><strong>{collection.fractional?formatProductionAmount(accrued.pending):collection.whole.toLocaleString()}</strong></div></div><div><small>Generation rate</small><strong>{formatProductionAmount(rate)} / hour</strong></div><div><small>{collection.fractional?'12-hour production':'12-hour storage at current rate'}</small><strong>{formatProductionAmount(rate*12)} {resource?.name}</strong></div><Button disabled={!collection.canCollect} onClick={()=>dispatch({type:'production/collect-passive',payload:building.id})}>{collection.label}</Button></Paper>{collection.fractional&&<p className="workspace-assignment__note">Bank fractional progress before storage fills. Once at least one full unit is stored, collect it into your inventory; the remainder is retained.</p>}</>}

      <div className="workspace-assignment__slots">
        {workspaceCards.map(({ workspace, definition }, index) => (
          <WorkspaceSlotCard
            key={workspace.id}
            building={building}
            buildingState={buildingState}
            workspace={workspace}
            definition={definition}
            workspaceIndex={index}
            state={state}
            dispatch={dispatch}
          />
        ))}
        {!compact && economy.workforceLevels.slice(workspaceCards.length).map(level=><Paper tone="soft" className="workspace-assignment__locked" key={level}><Sprite name="interface_rewards:lock" size={32}/><div><strong>Locked workspace</strong><small>Building level {level} required</small></div></Paper>)}
      </div>

      {!compact && (
        <p className="workspace-assignment__note">
          A hero can occupy only one sanctuary workspace at a time. Selecting a hero who is working elsewhere automatically moves them to this workspace. Preferred workplaces are recommendations, not restrictions. Assigned heroes can still fight, but cannot go on expeditions.
        </p>
      )}
    </section>
  )
}

export default WorkspaceAssignmentPanel
