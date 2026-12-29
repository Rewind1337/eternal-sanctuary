import { selectableBuildings } from '../../game/data/selectableProduction.js'
import SelectableProductionPanel from './SelectableProductionPanel.jsx'
import BuildingProductionSummary from './ProductionSummary.jsx'
import { useState } from 'react'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import SummaryStat from '../../components/SummaryStat.jsx'
import BuildingResourceStrip from './BuildingResourceStrip.jsx'
import Modal from '../../components/Modal.jsx'
import Tabs from '../../components/Tabs.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { useGame } from '../../game/state/GameContext.js'
import { buildingAccess, workspaceDefinitionFor } from '../../game/data/buildingWorkspaces.js'
import { demoHeroes } from '../data/demoHeroes.js'
import { buildings } from '../data/buildings.js'
import WorkspaceAssignmentPanel, { WorkspaceRoleIcon } from './WorkspaceAssignmentPanel.jsx'
import './SanctuaryWidget.scss'

function SanctuaryWidget({initiallyOpen=false,initialTab='overview'}={}) {
  const [isOpen, setIsOpen] = useState(initiallyOpen)
  const [activeTab, setActiveTab] = useState(initialTab)
  const { state } = useGame()

  const buildingSummaries = buildings.map(building => {
    const buildingState = state.sanctuary?.buildings?.find(entry => entry.buildingId === building.id)
    const slots = (buildingState?.workspaces ?? []).map(workspace => {
      const definition = workspaceDefinitionFor(building.id)
      const hero = demoHeroes.find(entry => entry.id === workspace.assignedHeroId)
      return { workspace, definition, hero }
    })
    return { building, buildingState, slots, access: buildingAccess(state, building.id) }
  })
  const totalWorkspaces = buildingSummaries.reduce((total, entry) => total + (entry.access.unlocked ? entry.slots.length : 0), 0)
  const staffedWorkspaces = buildingSummaries.reduce((total, entry) => total + (entry.access.unlocked ? entry.slots.filter(slot => slot.hero).length : 0), 0)
  const activeTabBuilding = buildings.find(building => building.id === activeTab)

  function openSanctuary() {
    setActiveTab('overview')
    setIsOpen(true)
  }

  return (
    <>
      <Button
        className="sanctuary-widget"
        variant="hud"
        icon={<Sprite name="actions:home" size={17} />}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={openSanctuary}
      >
        Sanctuary
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        size="wide"
        eyebrow="WORKFORCE & PRODUCTION"
        title="Sanctuary"
        description="Review every building, assign its workers and see each workspace’s production focus."
      >
        <div className="sanctuary-modal">
          <div className="sanctuary-modal__stats">
            <SummaryStat label="Workspaces staffed" value={staffedWorkspaces+' / '+totalWorkspaces}/>
            <SummaryStat label="Vacant workspaces" value={totalWorkspaces-staffedWorkspaces}/>
            <SummaryStat label="Buildings available" value={buildingSummaries.filter(entry=>entry.access.unlocked).length}/>
          </div>

          <div className="sanctuary-modal__tabs">
            <Tabs
              tabs={[
                { id: 'overview', label: 'Overview' },
                ...buildings.map(building => ({ id: building.id, label: building.name })),
              ]}
              value={activeTab}
              onChange={setActiveTab}
              ariaLabel="Sanctuary buildings"
              variant="pills"
              size="small"
            />
          </div>

          {activeTab === 'overview' ? (
            <section className="sanctuary-overview">
              <div className="sanctuary-overview__heading">
                <div>
                  <span className="building-eyebrow">WORKFORCE OVERVIEW</span>
                  <h3>Building workforce</h3>
                </div>
                <span>{staffedWorkspaces} staffed · {totalWorkspaces - staffedWorkspaces} vacant</span>
              </div>

              <div className="sanctuary-overview__columns">
              <Paper tone="ornate" className="sanctuary-overview__stored"><h3>Stored production</h3><div className="sanctuary-overview__production">{buildingSummaries.filter(entry=>entry.access.unlocked).map(({building})=>selectableBuildings.includes(building.id)?<SelectableProductionPanel key={building.id} id={building.id} title={building.name}/>:<BuildingProductionSummary key={building.id} buildingId={building.id} title={building.name}/>)}</div></Paper>
              <div className="sanctuary-overview__grid">
                {buildingSummaries.map(({ building, buildingState, slots, access }) => (
                  <button
                    className="sanctuary-overview__building"
                    style={{'--facility-accent':building.color}}
                    type="button"
                    key={building.id}
                    onClick={() => setActiveTab(building.id)}
                  >
                    <div className="sanctuary-overview__building-header">
                      <span className="sanctuary-overview__icon"><WorkspaceRoleIcon buildingId={building.id} size={40}/></span>
                      <strong>{building.name}</strong>
                      <span className="sanctuary-overview__level">{access.unlocked ? 'Lv. ' + (buildingState?.level ?? 1) : 'Locked'}</span>
                    </div>
                    {!access.unlocked ? <p>{access.reason}</p> : slots.map(({ workspace, definition, hero }, index) => (
                      <div className="sanctuary-overview__slot" key={workspace.id}>
                        <span className="sanctuary-overview__slot-title">Workspace {index + 1} · {definition?.roleTitle ?? 'Workplace'}</span>
                        <span className={hero ? 'sanctuary-overview__worker is-staffed' : 'sanctuary-overview__worker'}>
                          {hero?.name ?? 'Vacant'}
                        </span>
                        <span className="sanctuary-overview__output">
                          {hero || definition.outputType==='passive-resource' ? definition.productionLabel : 'Vacant'}
                        </span>
                      </div>
                    ))}
                  </button>
                ))}
              </div>
              </div>
            </section>
          ) : activeTabBuilding ? (
            <section className="sanctuary-building-detail">
              <div className="sanctuary-building-detail__heading">
                <span className="sanctuary-overview__icon"><Sprite name={"buildings:"+activeTabBuilding.id} size={34}/></span>
                <div>
                  <span className="building-eyebrow">SANCTUARY BUILDING</span>
                  <h3>{activeTabBuilding.name}</h3>
                  <p>{activeTabBuilding.description}</p>
                </div>
              </div>
              {buildingAccess(state,activeTabBuilding.id).unlocked&&<BuildingResourceStrip buildingId={activeTabBuilding.id} resources={state.resources}/>}
              <WorkspaceAssignmentPanel building={activeTabBuilding} compact>{selectableBuildings.includes(activeTabBuilding.id)&&buildingAccess(state,activeTabBuilding.id).unlocked&&<SelectableProductionPanel id={activeTabBuilding.id}/>}</WorkspaceAssignmentPanel>
            </section>
          ) : null}

          <p className="sanctuary-modal__note">
            Hero assignments and building levels are saved locally. Passive production and selectable outputs use the same controls as the individual buildings. Trading Post staffing does not currently change offers or prices. Each hero can work in one building at a time, and preferred workplaces are recommendations rather than restrictions.
          </p>
        </div>
      </Modal>
    </>
  )
}

export default SanctuaryWidget
