import Button from '../../components/Button.jsx'
import AvatarOrb from './AvatarOrb.jsx'
import Paper from '../../components/Paper.jsx'
import { demoHeroes } from '../data/demoHeroes.js'
import { useGame } from '../../game/state/GameContext.js'
import { buildingWorkspaceDefinitions } from '../../game/data/buildingWorkspaces.js'
import { buildings } from '../data/buildings.js'
import './WorkspaceAssignmentPanel.scss'

function getPreferredRole(hero, buildingName) {
  const prefix = buildingName + ' — '
  const match = (hero.workplace ?? '')
    .split(';')
    .map(entry => entry.trim().replace(/\.$/, ''))
    .find(entry => entry.startsWith(prefix))
  return match ? match.slice(prefix.length) : null
}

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
      <div className="workspace-assignment__header">
        <div>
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
            const preferredRole = getPreferredRole(hero, building.name)
            const assignedElsewhere = findOtherAssignment(state.sanctuary, hero.id, workspace.id)
            const suffix = assignedElsewhere
              ? ' · move from ' + assignedElsewhere
              : preferredRole
                ? ' · preferred: ' + preferredRole
                : ' · general assignment'
            return <option key={hero.id} value={hero.id}>{hero.name}{suffix}</option>
          })}
        </select>
      </label>

      {assignedHero && (
        <div className="workspace-assignment__worker">
          <AvatarOrb heroId={assignedHero.id} variant={assignedHero.aspect.toLowerCase()} label={assignedHero.name}/>
          <div>
            <strong>{assignedHero.name}</strong>
            <span>{assignedHero.title} · {assignedHero.rank}-Rank · Level {state.heroes.levels[assignedHero.id] ?? 1}</span>
            <small>{getPreferredRole(assignedHero, building.name) ? 'Preferred role: ' + getPreferredRole(assignedHero, building.name) : 'Assigned as a general worker'}</small>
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
        <strong>{assignedHero ? definition.productionLabel : 'No active contribution'}</strong>
        <p>{assignedHero ? definition.productionDescription : 'Assign a hero to activate this workplace’s contribution.'}</p>
      </div>
    </Paper>
  )
}

function WorkspaceAssignmentPanel({ building, compact = false }) {
  const { state, dispatch } = useGame()
  const buildingState = state.sanctuary?.buildings?.find(entry => entry.buildingId === building.id)
  const definitions = buildingWorkspaceDefinitions.filter(entry => entry.buildingId === building.id)
  const workspaceCards = (buildingState?.workspaces ?? []).map(workspace => ({
    workspace,
    definition: definitions.find(entry => entry.workspaceId === workspace.id) ?? {
      workspaceId: workspace.id,
      roleTitle: 'Additional Workspace',
      description: 'A new workplace unlocked through a future building upgrade.',
      productionLabel: 'Additional workplace contribution',
      productionDescription: 'This additional workplace is ready for its building-specific role and output to be defined.',
      outputType: 'undecided',
    },
  }))

  if (!buildingState || !workspaceCards.length) {
    return <p className="building-note">This building has no configured workspace yet.</p>
  }

  return (
    <section className={compact ? 'workspace-assignment workspace-assignment--compact' : 'workspace-assignment'}>
      {!compact && (
        <div className="workspace-assignment__intro">
          <span className="building-eyebrow">WORKFORCE</span>
          <h3>Building workspaces</h3>
          <p>Every building begins at Level 1 with one available workspace. Additional workspaces can be unlocked through future building upgrades.</p>
        </div>
      )}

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
          A hero can occupy only one sanctuary workspace at a time. Selecting a hero who is working elsewhere automatically moves them to this workspace. Preferred workplaces are recommendations, not restrictions. In this prototype, an assigned hero can still appear in a combat team; that final rule remains undecided.
        </p>
      )}
    </section>
  )
}

export default WorkspaceAssignmentPanel
