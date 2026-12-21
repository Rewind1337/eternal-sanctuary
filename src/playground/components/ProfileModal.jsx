import { useState } from 'react'
import Button from '../../components/Button.jsx'
import Paper from '../../components/Paper.jsx'
import { RosterHeroCard } from './HeroPresentation.jsx'
import AvatarOrb from './AvatarOrb.jsx'
import './ProfileModal.scss'

const avatarOptions = ['Verdant', 'Tidal', 'Machine', 'Hollow', 'Radiant'].map(label => ({ id: label.toLowerCase(), label }))

const mostUsedHeroes = [
  { name: 'Tessa', aspect: 'Verdant', variant: 'verdant' },
  { name: 'Maelis', aspect: 'Tidal', variant: 'tidal' },
  { name: 'Dax', aspect: 'Machine', variant: 'machine' },
  { name: 'Serin', aspect: 'Radiant', variant: 'radiant' },
]

function ProfileModal({
  displayName,
  avatar,
  avatarBorder,
  onBorderChange,
  accountLevel = 1,
  stagesCleared = 0,
  heroesCollected = 0,
  totalPower = 0,
  sanctuaryDays = 1,
  showcaseHero,
  ownedHeroes = [],
  onShowcaseChange,
  onNameChange,
  onAvatarChange,
}) {
  const profileStats = [
    { label: 'Stages cleared', value: String(stagesCleared) },
    { label: 'Heroes collected', value: heroesCollected + ' / 25' },
    { label: 'Total power', value: totalPower.toLocaleString() },
    { label: 'Sanctuary days', value: String(sanctuaryDays) },
  ]

  const [isEditingName, setIsEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState(displayName)
  const [showAvatarOptions, setShowAvatarOptions] = useState(false)
  const [showBorders, setShowBorders] = useState(false)

  function saveName() {
    const nextName = nameDraft.trim()
    if (nextName) onNameChange(nextName)
    setIsEditingName(false)
  }

  function cancelNameEdit() {
    setNameDraft(displayName)
    setIsEditingName(false)
  }

  return (
    <div className="profile-modal">
      <div className="profile-modal__identity">
        <div className="profile-modal__avatar-block">
          <AvatarOrb variant={avatar} border={avatarBorder} size="large" label={displayName} />
          <Button
            variant="secondary"
            size="small"
            onClick={() => { setShowBorders(false); setShowAvatarOptions(show => !show) }}
          >
            Change avatar
          </Button>
          <Button variant="secondary" size="small" onClick={() => { setShowAvatarOptions(false); setShowBorders(show => !show) }}>Avatar border</Button>
        </div>

        <div className="profile-modal__name-block">
          <span className="profile-modal__field-label">DISPLAY NAME</span>
          {isEditingName ? (
            <div className="profile-modal__name-editor">
              <input
                value={nameDraft}
                maxLength={24}
                onChange={(event) => setNameDraft(event.target.value)}
                aria-label="Profile display name"
              />
              <div className="profile-modal__name-actions">
                <Button size="small" variant="primary" onClick={saveName}>
                  Save
                </Button>
                <Button size="small" variant="quiet" onClick={cancelNameEdit}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="profile-modal__name-view">
              <strong>{displayName}</strong>
              <Button
                size="small"
                variant="quiet"
                onClick={() => {
                  setNameDraft(displayName)
                  setIsEditingName(true)
                }}
              >
                Change
              </Button>
            </div>
          )}
          <span className="profile-modal__account-id">{displayName} · Level {accountLevel}</span>
        </div>
      </div>

      {showBorders && <Paper tone="soft" className="profile-modal__avatar-options"><span className="profile-modal__section-label">CHOOSE AN AVATAR BORDER</span><div className="profile-modal__avatar-grid">{[{id:null,label:'None'},...avatarOptions].map(option=><button type="button" className={'profile-modal__avatar-choice'+(avatarBorder===option.id?' is-selected':'')} key={option.id??'none'} onClick={()=>onBorderChange(option.id)} aria-pressed={avatarBorder===option.id}><AvatarOrb variant={avatar} border={option.id} size="medium"/><span>{option.label}</span></button>)}</div><small>These five cosmetic borders are available for Playground testing; unlock rules are not finalized.</small></Paper>}
      {showAvatarOptions && (
        <Paper className="profile-modal__avatar-options" tone="soft">
          <span className="profile-modal__section-label">CHOOSE AN AVATAR</span>
          <div className="profile-modal__avatar-grid">
            {[...avatarOptions,...ownedHeroes.map(hero=>({id:'hero:'+hero.id,label:hero.name}))].map((option) => (
              <button
                className="profile-modal__avatar-choice"
                type="button"
                key={option.id}
                onClick={() => {
                  onAvatarChange(option.id)
                  setShowAvatarOptions(false)
                }}
              >
                <AvatarOrb variant={option.id} size="medium" />
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </Paper>
      )}

      {ownedHeroes.length > 0 && (
        <section className="profile-modal__section">
          <div className="profile-modal__section-heading">
            <h3>Showcase hero</h3>
            <span>Choose your featured hero</span>
          </div>
          <label className="building-field">Showcase hero<select value={showcaseHero?.id ?? ''} onChange={event=>onShowcaseChange(event.target.value)}><option value="" disabled>Choose a hero</option>{ownedHeroes.map(hero=><option key={hero.id} value={hero.id}>{hero.name} — {hero.title}</option>)}</select></label>
          {showcaseHero && <div className="profile-modal__showcase">
            <RosterHeroCard hero={showcaseHero}/>
            <div className="profile-modal__showcase-copy">
              <strong>{showcaseHero.name} — {showcaseHero.title}</strong>
              <span>{showcaseHero.aspect} · {showcaseHero.rank} Rank</span>{[["Basic skill",showcaseHero.basicSkillUpgrades],["Ultimate",showcaseHero.ultimateSkillUpgrades],["Hero enhancement",showcaseHero.enhancements]].map(([label,nodes])=><div key={label} className="profile-upgrade"><span>{label} · {nodes?.length ?? 0}/8</span><progress max={8} value={nodes?.length ?? 0}/></div>)}
            </div>
          </div>}
        </section>
      )}

      <section className="profile-modal__section">
        <div className="profile-modal__section-heading">
          <h3>Journey overview</h3>
          <span>Saved account record</span>
        </div>
        <div className="profile-modal__stats">
          {profileStats.map((stat) => (
            <Paper className="profile-stat" tone="soft" key={stat.label}>
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
            </Paper>
          ))}
        </div>
      </section>

      <section className="profile-modal__section">
        <div className="profile-modal__section-heading">
          <h3>Most used heroes</h3>
          <span>Example roster activity</span>
        </div>
        <div className="profile-modal__heroes">
          {mostUsedHeroes.flatMap(example=>ownedHeroes.filter(hero=>hero.name===example.name)).map(hero=><RosterHeroCard key={hero.id} hero={hero}/>)}
        </div>
      </section>
    </div>
  )
}

export default ProfileModal
