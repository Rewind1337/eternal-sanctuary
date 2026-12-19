import { useState } from 'react'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import SideDrawer from '../../components/SideDrawer.jsx'
import './QuestsWidget.scss'

const questGroups = {
  daily: [
    {
      id: 'daily-campaign',
      title: 'Make progress in the campaign',
      detail: 'Complete 3 campaign stages.',
      progress: 2,
      goal: 3,
      reward: '120 Aether',
    },
    {
      id: 'daily-level',
      title: 'Strengthen a hero',
      detail: 'Use training items or upgrade equipment.',
      progress: 1,
      goal: 1,
      reward: '2 Experience Tomes',
    },
    {
      id: 'daily-summon',
      title: 'Answer the call',
      detail: 'Perform 1 summon.',
      progress: 0,
      goal: 1,
      reward: '1 Summon Token',
    },
  ],
  weekly: [
    {
      id: 'weekly-expedition',
      title: 'Beyond the lighthouse',
      detail: 'Complete 5 expeditions.',
      progress: 2,
      goal: 5,
      reward: '600 Aether',
    },
    {
      id: 'weekly-descent',
      title: 'Into the depths',
      detail: 'Reach a new depth in the Endless Descent.',
      progress: 0,
      goal: 1,
      reward: 'Tempering Dust',
    },
  ],
  achievements: [
    {
      id: 'achievement-heroes',
      title: 'A growing collection',
      detail: 'Collect 10 different heroes.',
      progress: 8,
      goal: 10,
      reward: 'Remembrance Sigils',
    },
    {
      id: 'achievement-sanctuary',
      title: 'A place to call home',
      detail: 'Unlock 5 sanctuary buildings.',
      progress: 4,
      goal: 5,
      reward: 'Aether',
    },
  ],
}

const tabs = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'achievements', label: 'Achievements' },
]

function QuestsWidget({ isOpen, onOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('daily')
  const [claimedQuests, setClaimedQuests] = useState([])

  function claimQuest(questId) {
    setClaimedQuests((current) => [...current, questId])
  }

  return (
    <>
      <Button
        className="quests-widget"
        variant="hud"
        icon="☷"
        trailingIcon="›"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={onOpen}
      >
        Quests
      </Button>

      <SideDrawer
        id="quests-drawer"
        isOpen={isOpen}
        onClose={onClose}
        side="left"
        title="Quests"
        eyebrow="QUEST BOARD"
        description="Small goals and long-term milestones on your journey."
        width="min(470px, 100vw)"
      >
        <div className="quests-drawer">
          <div className="quests-drawer__tabs" role="tablist">
            {tabs.map((tab) => (
              <Button
                key={tab.id}
                size="small"
                variant={activeTab === tab.id ? 'primary' : 'quiet'}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          <div className="quests-drawer__summary">
            <span>{tabs.find((tab) => tab.id === activeTab)?.label} progress</span>
            <strong>
              {questGroups[activeTab].filter(
                (quest) => quest.progress >= quest.goal,
              ).length}
              {' / '}
              {questGroups[activeTab].length} completed
            </strong>
          </div>

          <div className="quests-drawer__list">
            {questGroups[activeTab].map((quest) => {
              const isComplete = quest.progress >= quest.goal
              const isClaimed = claimedQuests.includes(quest.id)

              return (
                <Paper className="quest-card" tone="soft" key={quest.id}>
                  <div className="quest-card__top">
                    <div>
                      <h3>{quest.title}</h3>
                      <p>{quest.detail}</p>
                    </div>
                    <span className="quest-card__reward">{quest.reward}</span>
                  </div>

                  <div className="quest-card__progress">
                    <ProgressBar
                      value={quest.progress}
                      max={quest.goal}
                    />
                    <span>
                      {quest.progress} / {quest.goal}
                    </span>
                  </div>

                  <Button
                    size="small"
                    variant={isComplete ? 'primary' : 'quiet'}
                    disabled={!isComplete || isClaimed}
                    onClick={() => claimQuest(quest.id)}
                  >
                    {isClaimed ? 'Claimed' : isComplete ? 'Claim reward' : 'In progress'}
                  </Button>
                </Paper>
              )
            })}
          </div>

          <p className="quests-drawer__note">
            These are example quests for the Playground. Progress and rewards
            are not connected to game data yet.
          </p>
        </div>
      </SideDrawer>
    </>
  )
}

export default QuestsWidget
