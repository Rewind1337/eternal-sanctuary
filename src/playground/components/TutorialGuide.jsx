import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Compass, ScrollText, Shield, Sparkles, Sprout } from 'lucide-react'
import Button from '../../components/Button.jsx'
import Modal from '../../components/Modal.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import { useToast } from '../../components/ToastProvider.jsx'
import './TutorialGuide.scss'

const steps = [
  {
    title: 'Welcome to the sanctuary',
    eyebrow: 'A NEW BEGINNING',
    icon: <Sparkles size={28}/>,
    body: 'A quiet sanctuary rests beside the sea. Restore its buildings, meet the heroes who find their way here and uncover the mysteries beyond the coast.',
    tip: 'Your town panorama is the main way to navigate the game.',
  },
  {
    title: 'Explore your town',
    eyebrow: 'THE SANCTUARY',
    icon: <Compass size={28}/>,
    body: 'Click and drag the panorama to look around. Select an unlocked building to open its workspace. The Harbour and Lighthouse are separate coastal buildings.',
    tip: 'The Quest Board is the small orb near the plaza; the Quests shortcut opens the same interface.',
  },
  {
    title: 'Meet your heroes',
    eyebrow: 'HERO HALL',
    icon: <Shield size={28}/>,
    body: 'Browse your roster, inspect Aspects and skills, improve heroes, manage equipment and arrange a five-hero team.',
    tip: 'Formations use two Front positions and three Back positions.',
  },
  {
    title: 'Welcome new companions',
    eyebrow: 'SUMMONING HALL',
    icon: <Sparkles size={28}/>,
    body: 'The Introduction Banner guides the first 20 summons. It guarantees an A-rank-or-higher hero by summon 10 and an S-rank hero by summon 20.',
    tip: 'A first copy grants the complete hero. Later copies become that hero’s Hero Shards.',
  },
  {
    title: 'Set out from the Harbour',
    eyebrow: 'ADVENTURE',
    icon: <Compass size={28}/>,
    body: 'The Harbour is your adventure hub for Campaign, expeditions, missions, The Endless Descent, Aspect Towers and events.',
    tip: 'Campaign progress is earned by completing stages; the game does not auto-clear battles while you are away.',
  },
  {
    title: 'Keep an eye on your goals',
    eyebrow: 'QUESTS AND COLLECTIONS',
    icon: <ScrollText size={28}/>,
    body: 'Daily and weekly quests offer smaller goals, while the Archive records the heroes, items, Aspects and discoveries you encounter.',
    tip: 'Your Inventory and Mailbox are available from the town HUD.',
  },
  {
    title: 'Grow at your own pace',
    eyebrow: 'SANCTUARY SYSTEMS',
    icon: <Sprout size={28}/>,
    body: 'The Conservatory, Laboratory, Spirit Sanctuary, Forge and Shrine each support a different part of your long-term progression.',
    tip: 'Some values and systems in this Playground are still examples while their final rules are being designed.',
  },
  {
    title: 'Your journey begins',
    eyebrow: 'READY WHEN YOU ARE',
    icon: <BookOpen size={28}/>,
    body: 'That is the beginning of your guided tour. Explore the sanctuary, learn each system and help the town become a place worth returning to.',
    tip: 'This prototype remembers that you completed the tour in this browser.',
  },
]

function TutorialGuide() {
  const [isOpen, setIsOpen] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const addToast = useToast()
  const step = steps[stepIndex]
  const isLastStep = stepIndex === steps.length - 1

  useEffect(() => {
    function replayTutorial() {
      setStepIndex(0)
      setIsOpen(true)
    }
    window.addEventListener('eternal-sanctuary:replay-tutorial', replayTutorial)
    return () => window.removeEventListener('eternal-sanctuary:replay-tutorial', replayTutorial)
  }, [])

  useEffect(() => {
    try {
      if (window.localStorage.getItem('eternal-sanctuary-tutorial-complete') !== 'true') {
        setIsOpen(true)
      }
    } catch {
      setIsOpen(true)
    }
  }, [])

  function completeTutorial() {
    try {
      window.localStorage.setItem('eternal-sanctuary-tutorial-complete', 'true')
    } catch {
      // The guide can still be completed for this session without storage.
    }
    setIsOpen(false)
    addToast({ title: 'Welcome to the sanctuary', description: 'Your guided introduction is complete.' })
  }

  return (
    <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} eyebrow={step.eyebrow} title={step.title} description="A short introduction to the world and its systems." size="medium">
      <div className="tutorial-guide">
        <div className="tutorial-guide__icon">{step.icon}</div>
        <p>{step.body}</p>
        <div className="tutorial-guide__tip"><strong>KEEP IN MIND</strong><span>{step.tip}</span></div>
        <div className="tutorial-guide__progress"><span>Step {stepIndex + 1} of {steps.length}</span><ProgressBar value={stepIndex + 1} max={steps.length}/></div>
        <div className="tutorial-guide__actions">
          <Button variant="quiet" icon={<ArrowLeft size={15}/>} disabled={stepIndex === 0} onClick={() => setStepIndex(value => Math.max(0, value - 1))}>Back</Button>
          {isLastStep
            ? <Button onClick={completeTutorial}>Complete introduction</Button>
            : <Button trailingIcon={<ArrowRight size={15}/>} onClick={() => setStepIndex(value => Math.min(steps.length - 1, value + 1))}>Continue</Button>}
        </div>
        <small className="tutorial-guide__note">This is the first-launch tutorial preview. It is not yet connected to permanent game progress or the actual save system.</small>
      </div>
    </Modal>
  )
}

export default TutorialGuide
