import { useMemo } from 'react'
import { Sprite } from '../../data/spriteDatabase.jsx'
import { ArrowUpRight, Lock, Check } from 'lucide-react'
import Paper from '../../components/Paper.jsx'
import Button from '../../components/Button.jsx'
import Badge from '../../components/Badge.jsx'
import Tooltip from '../../components/Tooltip.jsx'
import { getUpgradeNode, upgradeLevels } from '../data/heroUpgradePresentation.js'
import '../../components/ProgressionPath.scss'
import './SkillUpgradeTrack.scss'

function SkillUpgradeTrack({ hero, skill, trackType, onPreviewNode }) {
  const unlockedNodes = useMemo(() => hero[trackType] ?? [], [hero, trackType])
  const isBasic = trackType === 'basicSkillUpgrades'

  return (
    <Paper tone="soft" className={"skill-upgrade-track hero-aspect-surface skill-upgrade-track--" + hero.aspect.toLowerCase()} data-aspect={hero.aspect.toLowerCase()}>
      <div className="skill-upgrade-track__header">
        <div>
          <span className="building-eyebrow">{isBasic ? 'BASIC ATTACK' : 'ULTIMATE'} · DEVELOPMENT TRACK</span>
          <h4><Sprite name={isBasic ? "actions:basic-skill-upgrade" : "actions:ultimate-skill-upgrade"} size={24}/> {skill.name}</h4>
          <p>{upgradeLevels.length} sequential nodes · hover or focus a node for details.</p>
        </div>
        <Badge>{unlockedNodes.length} / {upgradeLevels.length} previewed</Badge>
      </div>
      <div className="skill-upgrade-track__grid progression-path progression-path--skills">
        {upgradeLevels.map((level, index) => {
          const unlocked = unlockedNodes.includes(index)
          const available = hero.level >= level && (index === 0 || unlockedNodes.includes(index - 1))
          return (
            <div className={[
              'skill-upgrade-node hero-overview-skill progression-step',
              unlocked ? 'is-previewed' : '',
              available && !unlocked ? 'is-available' : '',
            ].filter(Boolean).join(' ')} key={index} data-path-complete={unlocked}>
              <Tooltip content={<><strong>{getUpgradeNode(trackType,index).name}</strong><span>{getUpgradeNode(trackType,index).effect}</span><small>Level {level} · {unlocked?'Previewed':available?'Available':'Locked'}</small></>}>
                <span className="skill-upgrade-node__orb" tabIndex={0} aria-label={getUpgradeNode(trackType,index).effect}>
                  <Sprite name={isBasic ? "actions:basic-skill-upgrade" : "actions:ultimate-skill-upgrade"} size={32}/>
                  <span className="skill-upgrade-node__state">{unlocked ? <Check size={13}/> : available ? <ArrowUpRight size={13}/> : <Lock size={12}/>}</span>
                </span>
              </Tooltip>
              <strong>{index % 2 === 0 ? 'Coefficient' : 'Skill effect'}</strong>
              <small>Level {level}</small>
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
        Preview only — nodes do not consume materials or affect combat.
      </p>
    </Paper>
  )
}

export default SkillUpgradeTrack
