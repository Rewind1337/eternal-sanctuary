import { findAssetUrl } from '../../data/assetIndex.js'
import { getResource } from '../../data/resources.js'
import ItemSlot from '../../components/ItemSlot.jsx'
import { useState } from 'react'
import { useGame } from '../../game/state/GameContext.js'
import { useToast } from '../../components/ToastContext.js'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import SideDrawer from '../../components/SideDrawer.jsx'
import { Sprite } from '../../data/spriteDatabase.jsx'
import './MailboxWidget.scss'

const initialMessages = [{id:'keepers-gift',sender:'Sanctuary Keepers',title:'A gift for your journey',body:'You have taken your first steps as Keeper. Please accept these gifts to help your sanctuary grow.',age:'Welcome gift',reward:'500 Aether and 3 Summoning Scrolls',rewardPayload:[{resource:'aether',amount:500},{resource:'summonToken',amount:3}]}]

function MailboxWidget({tutorialTarget=false, initiallyOpen=false}) {
  const [isOpen, setIsOpen] = useState(initiallyOpen)
  const { state, dispatch } = useGame()
  const messages = initialMessages.filter(()=>state.campaign.clearedStages.includes(2)||state.playground.scenario!=='fresh').map(message => ({
    ...message,
    unread: !state.mailbox.readMessageIds.includes(message.id),
    claimed: state.mailbox.claimedMessageIds.includes(message.id),
  }))
  const addToast = useToast()

  const unreadCount = messages.filter((message) => message.unread).length

  const readyCount = messages.filter(message=>message.rewardPayload?.length&&!message.claimed).length

  function markAllRead() {
    dispatch({ type: 'mailbox/mark-all-read', payload: messages.map(message => message.id) })
  }

  function claimMessage(messageId) {
    const message = messages.find(item => item.id === messageId)
    if (!message || message.claimed) return
    dispatch({ type: 'mailbox/claim', payload: { messageId, reward: message.rewardPayload } })
    if(tutorialTarget)setIsOpen(false)
    if (message.reward) addToast({ title: 'Mailbox reward claimed', description: message.reward + ' added to your resources.' })
  }

  return (
    <>
      <Button
        className={tutorialTarget?"tutorial-mail-target":undefined}
        variant="hud"
        size="medium"
        icon={<Sprite name={"interface_rewards:mail_"+(unreadCount?"unread":"read")} size={25} />}
        trailingIcon={readyCount ? <span className="hud-ready-count">{readyCount}</span> : unreadCount ? String(unreadCount) : undefined}
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-label={readyCount ? `Mailbox, ${readyCount} gifts ready` : unreadCount ? 'Mailbox, unread messages' : 'Mailbox'}
      >
        {state.playground.scenario==='fresh'&&state.campaign.clearedStages.includes(2)&&!state.mailbox.claimedMessageIds.includes('keepers-gift')?'Mailbox · Claim gift':'Mailbox'}
      </Button>

      <SideDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        side="right"
        layerClassName="mailbox-layer"
        headerArtwork={findAssetUrl('background/environments/buildings/grand-archive')}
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
            {!messages.length&&<p>No correspondence yet.</p>}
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
                <div className="mail-message__heading"><Sprite name={"interface_rewards:mail_"+(message.unread?"unread":"read")} size={38}/>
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
                      {message.rewardPayload.map(r=><ItemSlot key={r.resource} view="grid" item={{...getResource(r.resource),amount:r.amount}}/>)}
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
