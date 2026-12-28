import {accountXpRequired} from '../../game/data/prototypeEconomy.js'
import { useState } from 'react'
import { useGame } from '../../game/state/GameContext.js'
import Modal from '../../components/Modal.jsx'
import AvatarOrb from './AvatarOrb.jsx'
import ProfileModal from './ProfileModal.jsx'
import { usePlaygroundClock } from '../../game/state/usePlaygroundClock.js'
import { demoHeroes } from '../data/demoHeroes.js'
import './ProfileWidget.scss'

function ProfileWidget({initiallyOpen=false}={}) {
  const [isOpen, setIsOpen] = useState(initiallyOpen)
  const { state, dispatch } = useGame()
  const { now } = usePlaygroundClock()
  const { displayName, avatar, avatarBorder } = state.profile
  const ownedHeroes = demoHeroes.filter(hero => state.heroes.ownedHeroIds.includes(hero.id)).map(hero=>({...hero,...state.heroes.upgradePreviews?.[hero.id],level:state.heroes.levels[hero.id]??1}))
  const showcaseHero = ownedHeroes.find(hero => hero.id === state.profile.showcaseHeroId) ?? null

  return (
    <>
      <button
        className="profile-widget"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <AvatarOrb variant={avatar} border={avatarBorder} size="medium" label={displayName} />
        <span className="profile-widget__copy">
          <span className="profile-widget__name">{displayName}</span>
          <span className="profile-widget__level">Account Level {state.account.level}</span>
          <span className="profile-widget__progress" title={`${state.account.experience} / ${accountXpRequired(state.account.level)} Account XP`}><span style={{width: `${100*state.account.experience/accountXpRequired(state.account.level)}%`}} /></span>
        </span>
        <span className="profile-widget__chevron" aria-hidden="true">›</span>
      </button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        eyebrow="PLAYER PROFILE"
        title="Keeper Profile"
        description="A small snapshot of your journey through the sanctuary."
        size="large"
      >
        <ProfileModal
          displayName={displayName}
          avatar={avatar}
          avatarBorder={avatarBorder}
          onBorderChange={value => dispatch({type:"profile/set-avatar-border",payload:value})}
          accountLevel={state.account.level}
          stagesCleared={state.campaign.clearedStages.length+Object.entries(state.campaign.clearedByChapter??{}).filter(([chapter])=>chapter!=='1').reduce((total,[,stages])=>total+stages.length,0)}
          heroesCollected={state.heroes.ownedHeroIds.length}
          totalPower={state.account.stats.totalPower}
          sanctuaryDays={Math.max(1, Math.floor((now - state.account.createdAt)/86400000)+1)}
          showcaseHero={showcaseHero}
          ownedHeroes={ownedHeroes}
          heroUsage={state.campaign.heroUsage}
          onShowcaseChange={value => dispatch({type:'profile/update',payload:{showcaseHeroId:value}})}
          onNameChange={value => dispatch({ type: 'profile/update', payload: { displayName: value } })}
          onAvatarChange={value => dispatch({ type: 'profile/update', payload: { avatar: value } })}
        />
      </Modal>
    </>
  )
}

export default ProfileWidget

