import { useState } from 'react'
import Modal from '../../components/Modal.jsx'
import AvatarOrb from './AvatarOrb.jsx'
import ProfileModal from './ProfileModal.jsx'
import './ProfileWidget.scss'

function ProfileWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [displayName, setDisplayName] = useState('Sanctuary Keeper')
  const [avatar, setAvatar] = useState('moon')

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
