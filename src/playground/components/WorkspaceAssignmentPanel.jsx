import BuildingProductionSummary from './ProductionSummary.jsx'
import Button from '../../components/Button.jsx'
import { CompactHero } from './HeroPresentation.jsx'
import { deriveOwnedHeroStats } from '../../game/data/progression.js'
import { gardenSpeed, gardenPlotCapacity } from '../../game/data/conservatory.js'
import { expeditionOfferCount } from '../../game/data/expeditionOffers.js'
import { energyInterval } from '../../game/data/expeditionEnergy.js'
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

    </Paper>
  )
}

function WorkspaceAssignmentPanel({ building, compact = false, children }) {
  const { state, dispatch } = useGame()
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

      
      <BuildingProductionSummary buildingId={building.id}/>
      {children}
      {!compact&&['harbour','lighthouse','conservatory'].includes(building.id)&&<Paper tone="soft" className="workspace-service-summary">
        {building.id==='conservatory'?<><strong>{gardenSpeed(state).toFixed(2)}× crop growth</strong><span>{gardenPlotCapacity(buildingState.level)} / 6 garden plots</span></>:building.id==='harbour'?<><strong>{expeditionOfferCount(state)} expedition slots</strong><span>{state.expeditions.length} active · {state.expeditionOffers?.length??0} available offers</span></>:<><strong>{(energyInterval(state)/60000).toFixed(1)} min / Energy</strong><span>{state.resources.expeditionEnergy} / {state.resources.expeditionEnergyCap} stored</span></>}
      </Paper>}
      {!compact && <p className="workspace-assignment__note"><strong>{building.id==='forge'?'Tempering Dust, Alloy and Fibre':definition.productionLabel}</strong> · {definition.productionDescription}</p>}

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
