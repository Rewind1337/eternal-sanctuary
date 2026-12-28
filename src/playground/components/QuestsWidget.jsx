import ItemSlot from '../../components/ItemSlot.jsx'
import { getResource } from '../../data/resources.js'
import { useState } from 'react'
import {questRows,completionRewards} from '../../game/data/quests.js'
import {usePlaygroundClock} from '../../game/state/usePlaygroundClock.js'
import { useGame } from '../../game/state/GameContext.js'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import Modal from '../../components/Modal.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import Tabs from '../../components/Tabs.jsx'
import './QuestsWidget.scss'

const tabs = [
  { id: 'daily', label: 'Daily', icon:<Sprite name="interface_rewards:daily_quests" size={22}/> },
  { id: 'weekly', label: 'Weekly', icon:<Sprite name="interface_rewards:calendar" size={22}/> },
  { id: 'achievements', label: 'Achievements', icon:<Sprite name="interface_rewards:achievements" size={22}/> },
]

function QuestsWidget({ isOpen, onOpen, onClose, initialTab='daily' }) {
  const [activeTab, setActiveTab] = useState(initialTab)
  const { state, dispatch } = useGame()
  const {now}=usePlaygroundClock()
  const quests=Object.fromEntries(['daily','weekly','achievements'].map(group=>[group,questRows(state,group,now)]))
  const readyCount = ['daily','weekly'].reduce((count,group)=>count+completionRewards(state,group,now).filter(r=>r.ready&&!r.claimed).length,0)+quests.achievements.filter(q=>q.progress>=q.goal).length
  function claimQuest(id){dispatch({type:'quest/claim',payload:id})}

  return (
    <>
      <Button
        className="quests-widget"
        variant="hud"
        icon={<Sprite name="interface_rewards:daily_quests" size={26} />}
        trailingIcon={readyCount ? <span className="hud-ready-count">{readyCount}</span> : "›"}
        aria-label={readyCount ? `Quests, ${readyCount} rewards ready` : "Quests"}
        disabled={!onOpen}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={onOpen}
      >
        Quests
      </Button>

      <Modal
        size="large"
        isOpen={isOpen}
        onClose={onClose}
        title="Quests"
        eyebrow="SANCTUARY ACTIVITIES"
        description="Small goals and long-term milestones on your journey."
      >
        <div className="quests-modal">
          <Tabs
            tabs={tabs}
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Quest categories"
            variant="pills"
          />

          <div className="quests-modal__summary">
            <span>{tabs.find((tab) => tab.id === activeTab)?.label} progress</span>
            <strong>
              {quests[activeTab].filter(
                (quest) => quest.progress >= quest.goal,
              ).length}
              {' / '}
              {quests[activeTab].length} completed
            </strong>
          </div>

          {activeTab!=='achievements'&&<Paper tone="soft"><ProgressBar value={quests[activeTab].filter(q=>q.progress>=q.goal).length} max={quests[activeTab].length}/><div className="quest-completion-track">{completionRewards(state,activeTab,now).map(r=><div key={r.id}><strong>{r.percent}%</strong><ItemSlot view="compact" item={{...getResource(r.resource),amount:r.amount}}/><Button size="small" disabled={!r.ready||r.claimed} onClick={()=>claimQuest(r.id)}>{r.claimed?'Claimed':'Claim'}</Button></div>)}</div></Paper>}
          <div className="quests-modal__list">
            {quests[activeTab].map((quest) => {
              const isComplete = quest.progress >= quest.goal
              const isClaimed = quest.claimed

              return (
                <Paper className="quest-card" tone="soft" key={quest.id}>
                  <div className="quest-card__top">
                    <div>
                      <h3>{quest.title}</h3>
                      <p>{activeTab==='achievements'?'Milestone '+(quest.tier+1):'Complete '+quest.goal+' this '+(activeTab==='daily'?'day':'week')}</p>
                    </div>
                    {activeTab==='achievements'&&<div className="quest-card__reward"><Sprite name={"interface_rewards:chest_"+(activeTab==="achievements"?"ornate":activeTab==="weekly"?"silver":"bronze")} size={26}/>{quest.resource ? <ItemSlot view="compact" item={{...getResource(quest.resource),amount:quest.amount}}/> : quest.reward}</div>}
                  </div>

                  <div className="quest-card__progress">
                    <ProgressBar
                      value={Math.min(quest.progress,quest.goal)}
                      max={quest.goal}
                    />
                    <span>
                      {quest.progress} / {quest.goal}
                    </span>
                  </div>

                  {activeTab==='achievements'?<div className="quest-card__actions">

                    <Button
                      size="small"
                      variant={isComplete ? 'primary' : 'quiet'}
                      disabled={!isComplete || isClaimed}
                      onClick={() => claimQuest(quest.id)}
                    >
                      {isClaimed ? 'Claimed' : isComplete ? 'Claim reward' : 'In progress'}
                    </Button>
                  </div>:<small>{isComplete?'Completed':'In progress'}</small>}
                </Paper>
              )
            })}
          </div>

          <p className="quests-modal__note">
            Daily resets at 00:00 UTC; weekly resets Monday at 00:00 UTC. Achievement progress never resets.
          </p>
        </div>
      </Modal>
    </>
  )
}

export default QuestsWidget
