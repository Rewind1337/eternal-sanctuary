import ItemSlot from '../../components/ItemSlot.jsx'
import { getResource } from '../../data/resources.js'
import { useState } from 'react'
import { useToast } from '../../components/ToastContext.js'
import { useGame } from '../../game/state/GameContext.js'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import Modal from '../../components/Modal.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import Tabs from '../../components/Tabs.jsx'
import './QuestsWidget.scss'

const questGroups = {
  daily: [
    {
      id: 'daily-campaign',
      title: 'Make progress in the campaign',
      detail: 'Complete 3 campaign stages.',
      progress: 2,
      goal: 3,
      resource: 'aether', amount: 120, reward: '120 Aether',
    },
    {
      id: 'daily-level',
      title: 'Strengthen a hero',
      detail: 'Use training items or upgrade equipment.',
      progress: 1,
      goal: 1,
      resource: 'experience-tome', amount: 2, reward: '2 Experience Tomes',
    },
    {
      id: 'daily-summon',
      title: 'Answer the call',
      detail: 'Perform 1 summon.',
      progress: 0,
      goal: 1,
      resource: 'summon-token', amount: 1, reward: '1 Summon Token',
    },
  ],
  weekly: [
    {
      id: 'weekly-expedition',
      title: 'Beyond the lighthouse',
      detail: 'Complete 5 expeditions.',
      progress: 2,
      goal: 5,
      resource: 'aether', amount: 600, reward: '600 Aether',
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
  { id: 'daily', label: 'Daily', icon:<Sprite name="interface_rewards:daily_quests" size={22}/> },
  { id: 'weekly', label: 'Weekly', icon:<Sprite name="interface_rewards:calendar" size={22}/> },
  { id: 'achievements', label: 'Achievements', icon:<Sprite name="interface_rewards:achievements" size={22}/> },
]

function QuestsWidget({ isOpen, onOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('daily')
  const { state, dispatch } = useGame()
  const quests = Object.fromEntries(Object.entries(questGroups).map(([group, entries]) => [
    group,
    entries.map(quest => ({ ...quest, progress: state.quests.progress[quest.id] ?? (state.playground.scenario === 'fresh' ? 0 : quest.progress) })),
  ]))
  const claimedQuests = state.quests.claimedIds
  const addToast = useToast()

  function advanceQuest(questId) {
    const quest = quests[activeTab].find(item => item.id === questId)
    if (!quest) return
    dispatch({ type: 'quest/advance', payload: { questId, goal: quest.goal, initialProgress: quest.progress } })
  }

  function claimQuest(questId) {
    dispatch({ type: 'quest/claim', payload: questId })
    addToast({ title: 'Quest reward claimed', description: 'The example claim state is saved locally. Reward delivery and Account Level scaling remain undecided.' })
  }

  return (
    <>
      <Button
        className="quests-widget"
        variant="hud"
        icon={<Sprite name="interface_rewards:daily_quests" size={26} />}
        trailingIcon="›"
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

          <div className="quests-modal__list">
            {quests[activeTab].map((quest) => {
              const isComplete = quest.progress >= quest.goal
              const isClaimed = claimedQuests.includes(quest.id)

              return (
                <Paper className="quest-card" tone="soft" key={quest.id}>
                  <div className="quest-card__top">
                    <div>
                      <h3>{quest.title}</h3>
                      <p>{quest.detail}</p>
                    </div>
                    <div className="quest-card__reward"><Sprite name={"interface_rewards:chest_"+(activeTab==="achievements"?"ornate":activeTab==="weekly"?"silver":"bronze")} size={26}/>{quest.resource ? <ItemSlot view="compact" item={{...getResource(quest.resource),amount:quest.amount}}/> : quest.reward}</div>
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

                  <div className="quest-card__actions">
                    <Button size="small" variant="quiet" disabled={isComplete} onClick={() => advanceQuest(quest.id)}>Advance preview</Button>
                    <Button
                      size="small"
                      variant={isComplete ? 'primary' : 'quiet'}
                      disabled={!isComplete || isClaimed}
                      onClick={() => claimQuest(quest.id)}
                    >
                      {isClaimed ? 'Claimed' : isComplete ? 'Claim example reward' : 'In progress'}
                    </Button>
                  </div>
                </Paper>
              )
            })}
          </div>

          <p className="quests-modal__note">
            These are example objectives. Use Advance preview to test progress and Claim example reward to test the claim state. Reset cadence, real reward delivery and Account Level scaling remain undecided.
          </p>
        </div>
      </Modal>
    </>
  )
}

export default QuestsWidget
