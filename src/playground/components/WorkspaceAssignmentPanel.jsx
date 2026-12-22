import { passiveOutputs, passiveRate, accruedPassive } from '../../game/data/passiveProduction.js'
import { usePlaygroundClock } from '../../game/state/usePlaygroundClock.js'
import { getResource } from '../../data/resources.js'
import ItemSlot from '../../components/ItemSlot.jsx'
import Button from '../../components/Button.jsx'
import AvatarOrb from './AvatarOrb.jsx'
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

      <div className="workspace-assignment__meta">
        <span>{buildingState.workspaces.length} workspace{buildingState.workspaces.length === 1 ? '' : 's'} unlocked</span>
        <span>Level {buildingState.level}</span>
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
          <AvatarOrb heroId={assignedHero.id} variant={assignedHero.aspect.toLowerCase()} label={assignedHero.name}/>
          <div>
            <strong>{assignedHero.name}</strong>
            <span>{assignedHero.title} · {assignedHero.rank}-Rank · Level {state.heroes.levels[assignedHero.id] ?? 1}</span>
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
  const pending=output?Math.floor(accruedPassive(state,building.id,now).pending):0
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
          <p>Every building begins at Level 1 with one available workspace. Additional workspaces unlock at building levels 4, 7 and 10.</p>
        </div>
      )}

      
      {output&&<Paper tone="soft"><strong>Stored production</strong><p>{passiveRate(state,building.id).toLocaleString(undefined,{maximumFractionDigits:2})} / hour · 12-hour storage</p><ItemSlot view="compact" item={{...getResource(output.resource),amount:pending}}/><Button disabled={!pending} onClick={()=>dispatch({type:'production/collect-passive',payload:building.id})}>Collect</Button></Paper>}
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
