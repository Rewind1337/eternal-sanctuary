import { useMemo } from 'react'
import { ArrowUpRight, Lock, Check } from 'lucide-react'
import Paper from '../../components/Paper.jsx'
import Button from '../../components/Button.jsx'
import Badge from '../../components/Badge.jsx'
import './SkillUpgradeTrack.scss'

const nodeLevels = [40, 40, 60, 60, 80, 80, 100, 100]

function getNodeDescription(index, trackType) {
  const isBasic = trackType === 'basicSkillUpgrades'
  const gaugeText = isBasic
    ? 'Increase Ultimate gauge gained from this Basic Attack.'
    : 'Reduce this hero’s personal Ultimate activation threshold.'
  const descriptions = [
    'Increase the skill’s primary numerical coefficient by 20 percentage points.',
    gaugeText,
    'Improve chance-based status application, or the primary effect when no chance applies.',
    gaugeText,
    'Further increase the primary numerical coefficient by 20 percentage points.',
    gaugeText,
    'Further improve status chance, or the primary effect when no chance applies.',
    gaugeText,
  ]
  return descriptions[index]
}

function SkillUpgradeTrack({ hero, skill, trackType, onPreviewNode }) {
  const unlockedNodes = useMemo(() => hero[trackType] ?? [], [hero, trackType])
  const isBasic = trackType === 'basicSkillUpgrades'

  return (
    <Paper tone="soft" className={"skill-upgrade-track skill-upgrade-track--" + hero.aspect.toLowerCase()}>
      <div className="skill-upgrade-track__header">
        <div>
          <span className="building-eyebrow">{isBasic ? 'BASIC ATTACK' : 'ULTIMATE'} · DEVELOPMENT TRACK</span>
          <h4>{skill.name}</h4>
          <p>Eight sequential nodes · level gates at 40, 60, 80 and 100.</p>
        </div>
        <Badge>{unlockedNodes.length} / 8 previewed</Badge>
      </div>
      <div className="skill-upgrade-track__grid">
        {nodeLevels.map((level, index) => {
          const unlocked = unlockedNodes.includes(index)
          const available = hero.level >= level && (index === 0 || unlockedNodes.includes(index - 1))
          return (
            <div className={[
              'skill-upgrade-node',
              unlocked ? 'is-previewed' : '',
              available && !unlocked ? 'is-available' : '',
            ].filter(Boolean).join(' ')} key={index}>
              <div className="skill-upgrade-node__top">
                <span>{String(index + 1).padStart(2, '0')}</span>
                {unlocked ? <Check size={13} /> : available ? <ArrowUpRight size={13} /> : <Lock size={12} />}
              </div>
              <strong>{['Coefficient', 'Gauge economy', 'Status / effect', 'Gauge economy', 'Coefficient', 'Gauge economy', 'Status / effect', 'Gauge economy'][index]}</strong>
              <p>{getNodeDescription(index, trackType)}</p>
              <small>LEVEL {level}</small>
              <Button
                size="small"
                variant={unlocked ? 'quiet' : 'secondary'}
                disabled={unlocked || !available}
                onClick={() => onPreviewNode(index)}
              >
                {unlocked ? 'Previewed' : available ? 'Preview node' : 'Locked'}
              </Button>
            </div>
          )
        })}
      </div>
      <p className="skill-upgrade-track__note">
        Preview only. Upgrade costs, material consumption and battle calculation are not connected.
      </p>
    </Paper>
  )
}

export default SkillUpgradeTrack
