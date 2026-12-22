import { selectableBuildings, productionOptions, accrueSelectable } from '../../game/data/selectableProduction.js'
import { passiveOutputs, passiveRate, accruedPassive } from '../../game/data/passiveProduction.js'
import { forgeDustRate, accruedForgeDust } from '../../game/data/forgeProduction.js'
import { usePlaygroundClock } from '../../game/state/usePlaygroundClock.js'
import { getResource } from '../../data/resources.js'
import { useState } from 'react'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import Modal from '../../components/Modal.jsx'
import Tabs from '../../components/Tabs.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { useGame } from '../../game/state/GameContext.js'
import { buildingAccess, workspaceDefinitionFor } from '../../game/data/buildingWorkspaces.js'
import { demoHeroes } from '../data/demoHeroes.js'
import { buildings } from '../data/buildings.js'
import WorkspaceAssignmentPanel from './WorkspaceAssignmentPanel.jsx'
import './SanctuaryWidget.scss'

function SanctuaryWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const { state,dispatch } = useGame()
  const {now}=usePlaygroundClock()
  const production=Object.entries(passiveOutputs).filter(([id])=>buildingAccess(state,id).unlocked).map(([id,o])=>({id,resource:o.resource,rate:passiveRate(state,id),pending:accruedPassive(state,id,now).pending}))
  if(buildingAccess(state,'forge').unlocked)production.push({id:'forge',resource:'temperingDust',rate:forgeDustRate(state)*60,pending:Math.floor(accruedForgeDust(state,now).pending)})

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
        size="large"
        eyebrow="WORKFORCE & PRODUCTION"
        title="Sanctuary"
        description="Review every building, assign its workers and see each workspace’s production focus."
      >
        <div className="sanctuary-modal">
          <div className="sanctuary-modal__stats">
            <Paper tone="soft" className="sanctuary-stat">
              <strong>{staffedWorkspaces} / {totalWorkspaces}</strong>
              <span>Workspaces staffed</span>
            </Paper>
            <Paper tone="soft" className="sanctuary-stat">
              <strong>{totalWorkspaces - staffedWorkspaces}</strong>
              <span>Vacant workspaces</span>
            </Paper>
            <Paper tone="soft" className="sanctuary-stat">
              <strong>{buildingSummaries.filter(entry => entry.access.unlocked).length}</strong>
              <span>Buildings available</span>
            </Paper>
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

              <Paper tone="soft"><h3>Stored production</h3>{selectableBuildings.filter(id=>buildingAccess(state,id).unlocked).map(id=>{const p=accrueSelectable(state,id,now);return <div key={id}><strong>{buildings.find(b=>b.id===id)?.name}</strong><select aria-label={id+" output"} value={p.selected??""} onChange={e=>dispatch({type:"production/selectable",payload:{id,selection:e.target.value}})}><option value="" disabled>Choose output</option>{productionOptions(state,id).map(o=><option key={o.id} value={o.id}>{getResource(o.id)?.name??o.name} · {(p.bank[o.id]??0).toFixed(3)} stored</option>)}</select><Button size="small" disabled={!p.selected} onClick={()=>dispatch({type:"production/selectable",payload:{id,collect:true}})}>Collect</Button></div>})}{production.map(p=><div key={p.id} className="sanctuary-overview__production-row"><Sprite name={getResource(p.resource)?.sprite??'resources:'+p.resource} size={32}/><span>{getResource(p.resource)?.name??p.resource} · {p.rate.toLocaleString(undefined,{maximumFractionDigits:2})}/h · {p.pending.toLocaleString(undefined,{maximumFractionDigits:3})} stored</span><Button size="small" disabled={!p.pending} onClick={()=>dispatch(p.id==='forge'?{type:'production/collect-forge'}:{type:'production/collect-passive',payload:p.id})}>Collect</Button></div>)}</Paper>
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
                      <span className="sanctuary-overview__icon"><Sprite name={'jobs:' + building.id} size={40} /></span>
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
            </section>
          ) : activeTabBuilding ? (
            <section className="sanctuary-building-detail">
              <div className="sanctuary-building-detail__heading">
                <span className="sanctuary-overview__icon"><Sprite name={'jobs:' + activeTabBuilding.id} size={22} /></span>
                <div>
                  <span className="building-eyebrow">SANCTUARY BUILDING</span>
                  <h3>{activeTabBuilding.name}</h3>
                  <p>{activeTabBuilding.description}</p>
                </div>
              </div>
              <WorkspaceAssignmentPanel building={activeTabBuilding} compact />
            </section>
          ) : null}

          <p className="sanctuary-modal__note">
            Hero assignments and building levels are saved locally. Passive resource production is connected for Hero Hall, Summoning Hall, Forge, Grand Archive and Spirit Sanctuary. Other workplace effects remain incomplete. Each hero can work in one building at a time, and preferred workplaces are recommendations rather than restrictions.
          </p>
        </div>
      </Modal>
    </>
  )
}

export default SanctuaryWidget
