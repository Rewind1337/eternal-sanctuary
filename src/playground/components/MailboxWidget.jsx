import ItemSlot from '../../components/ItemSlot.jsx'
import { useState } from 'react'
import { useGame } from '../../game/state/GameContext.js'
import { useToast } from '../../components/ToastContext.js'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import SideDrawer from '../../components/SideDrawer.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import './MailboxWidget.scss'

const initialMessages = [
  {
    id: 'welcome',
    sender: 'Sanctuary Keepers',
    title: 'Welcome to your sanctuary',
    body: 'A little place by the water is waiting to become your home. We are glad you are here.',
    age: 'Just now',
    reward: '250 Aether',
    rewardPayload: { resource: 'aether', amount: 250 },
    claimed: false,
    unread: true,
  },
  {
    id: 'supplies',
    sender: 'The Harbourmaster',
    title: 'A care package from the harbour',
    body: 'A few supplies for your first expeditions. Keep an eye on the lighthouse as you venture out.',
    age: '2 hours ago',
    reward: '3 Experience Wisps',
    rewardPayload: { resource: 'experienceWisp', amount: 3 },
    claimed: false,
    unread: true,
  },
  {
    id: 'notice',
    sender: 'The Grand Archive',
    title: 'A note about discoveries',
    body: 'New entries will appear in the Archive as you meet heroes, creatures and materials.',
    age: 'Yesterday',
    reward: null,
    claimed: false,
    unread: false,
  },
]

function MailboxWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const { state, dispatch } = useGame()
  const messages = initialMessages.map(message => ({
    ...message,
    unread: !state.mailbox.readMessageIds.includes(message.id),
    claimed: state.mailbox.claimedMessageIds.includes(message.id),
  }))
  const addToast = useToast()

  const unreadCount = messages.filter((message) => message.unread).length

  function markAllRead() {
    dispatch({ type: 'mailbox/mark-all-read', payload: messages.map(message => message.id) })
  }

  function claimMessage(messageId) {
    const message = messages.find(item => item.id === messageId)
    if (!message || message.claimed) return
    dispatch({ type: 'mailbox/claim', payload: { messageId, reward: message.rewardPayload } })
    if (message.reward) addToast({ title: 'Mailbox reward claimed', description: message.reward + ' added to your resources.' })
  }

  return (
    <>
      <Button
        variant="hud"
        size="medium"
        icon={<Sprite name="actions:mailbox" size={17} />}
        trailingIcon={unreadCount ? String(unreadCount) : undefined}
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-label={unreadCount ? 'Mailbox, unread messages' : 'Mailbox'}
      >
        Mailbox
      </Button>

      <SideDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        side="right"
        eyebrow="INCOMING CORRESPONDENCE"
        title="Mailbox"
        description="Letters, rewards and gifts sent to your sanctuary."
      >
        <div className="mailbox-drawer">
          <div className="mailbox-drawer__toolbar">
            <span>{unreadCount} unread</span>
            <Button
              size="small"
              variant="quiet"
              disabled={unreadCount === 0}
              onClick={markAllRead}
            >
              Mark all read
            </Button>
          </div>

          <div className="mailbox-drawer__messages">
            {messages.map((message) => (
              <Paper
                className={[
                  'mail-message',
                  message.unread ? 'mail-message--unread' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                tone="soft"
                key={message.id}
              >
                <div className="mail-message__heading">
                  <div>
                    <span className="mail-message__sender">{message.sender}</span>
                    <h3>{message.title}</h3>
                  </div>
                  {message.unread && (
                    <span className="mail-message__unread">NEW</span>
                  )}
                </div>

                <p>{message.body}</p>

                <div className="mail-message__footer">
                  <span>{message.age}</span>
                  {message.reward && (
                    <div className="mail-message__reward">
                      <ItemSlot view="list" item={{id:message.rewardPayload.resource,name:message.reward.replace(/^\d+\s+/,''),amount:message.rewardPayload.amount,sprite:'resources:'+(message.rewardPayload.resource==='experienceWisp'?'experience-wisp':message.rewardPayload.resource),description:'Mailbox attachment'}}/>
                      <Button
                        size="small"
                        variant={message.claimed ? 'quiet' : 'primary'}
                        disabled={message.claimed}
                        onClick={() => claimMessage(message.id)}
                      >
                        {message.claimed ? 'Claimed' : 'Claim'}
                      </Button>
                    </div>
                  )}
                </div>
              </Paper>
            ))}
          </div>
        </div>
      </SideDrawer>
    </>
  )
}

export default MailboxWidget
