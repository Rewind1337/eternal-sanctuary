import { spriteMetrics } from './spriteMetrics.js'

// Pose-specific calibration relative to the original height normalization.
// Pip's crouched Ultimate and seated defeat share the same source-sheet scale.
// Estimated from playtest screenshots; other units require anatomical review.
export const poseScaleCorrections = {
  'heroes/pip/pip_side_ultimate': 0.75,
  'heroes/sable/sable_side_ultimate': 0.70,
  'heroes/vexa/vexa_side_ultimate': 0.75,
  'heroes/neri/neri_side_ultimate': 0.80,
  'heroes/rook/rook_side_ultimate': 0.80,
  'heroes/tessa/tessa_side_ultimate': 0.85,
}

// All values are relative to battlefield width (cqw). Only the idle visible
// silhouette sets the scale; wide attack art may extend beyond the slot.
export function getCombatPoseGeometry(idleKey, poseKey, { rear = false, mirrored = false, boss = false } = {}) {
  const idle = spriteMetrics[idleKey]
  const pose = spriteMetrics[poseKey]
  if (!idle || !pose) return null
  const [, , il, it, ir, ib] = idle
  const [width,height,left,top,right,bottom,anchor] = pose
  const uprightHeight = Math.min(rear ? 11.5 : 13, 12 * (ib-it)/(ir-il)) * (boss ? 1.65 : 1)
  // Defeat and Ultimate are paired art using the same source-sheet scale.
  // Never stretch a collapsed body to standing height.
  const reference = poseKey.endsWith('_defeat') ? spriteMetrics[idleKey+'_ultimate'] : null
  const calibrationKey = reference ? idleKey+'_ultimate' : poseKey
  const scale = uprightHeight/(reference ? reference[5]-reference[3] : bottom-top) * (pose[7] ?? poseScaleCorrections[poseKey] ?? reference?.[7] ?? poseScaleCorrections[calibrationKey] ?? 1)
  const visibleHeight=(bottom-top)*scale
  return {
    width: width*scale,
    height: height*scale,
    offsetX: -(mirrored ? width-anchor : anchor)*scale,
    offsetBottom: -(height-bottom)*scale,
    visibleHeight,
    visibleWidth: (right-left)*scale,
  }
}
