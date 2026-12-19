import { useEffect, useState } from 'react'
import Modal from '../../components/Modal.jsx'
import AvatarOrb from './AvatarOrb.jsx'
import ProfileModal from './ProfileModal.jsx'
import './ProfileWidget.scss'

function ProfileWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [displayName, setDisplayName] = useState('Sanctuary Keeper')
  const [avatar, setAvatar] = useState('moon')
  const [profileLoaded, setProfileLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('eternal-sanctuary-profile')
      if (saved) {
        const profile = JSON.parse(saved)
        if (typeof profile.displayName === 'string' && profile.displayName.trim()) setDisplayName(profile.displayName)
        if (typeof profile.avatar === 'string') setAvatar(profile.avatar)
      }
    } catch {
      // Ignore unavailable or malformed profile data.
    }
    setProfileLoaded(true)
  }, [])

  useEffect(() => {
    if (!profileLoaded) return
    try {
      window.localStorage.setItem('eternal-sanctuary-profile', JSON.stringify({ displayName, avatar }))
    } catch {
      // Keep profile editing available for this session if storage is unavailable.
    }
  }, [displayName, avatar, profileLoaded])

  return (
    <>
      <button
        className="profile-widget"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <AvatarOrb variant={avatar} size="medium" label={displayName} />
        <span className="profile-widget__copy">
          <span className="profile-widget__name">{displayName}</span>
          <span className="profile-widget__level">Account Level 1</span>
          <span className="profile-widget__progress">
            <span />
          </span>
        </span>
        <span className="profile-widget__chevron" aria-hidden="true">
          ›
        </span>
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
          onNameChange={setDisplayName}
          onAvatarChange={setAvatar}
        />
      </Modal>
    </>
  )
}

export default ProfileWidget
