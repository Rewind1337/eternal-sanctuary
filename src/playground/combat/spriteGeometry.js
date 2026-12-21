import { spriteMetrics } from './spriteMetrics.js'

// All values are relative to battlefield width (cqw). Only the idle visible
// silhouette sets the scale; wide attack art may extend beyond the slot.
export function getCombatPoseGeometry(idleKey, poseKey, { rear = false, mirrored = false } = {}) {
  const idle = spriteMetrics[idleKey]
  const pose = spriteMetrics[poseKey]
  if (!idle || !pose) return null
  const [, , il, it, ir, ib] = idle
  const [width,height,left,top,right,bottom,anchor] = pose
  const visibleHeight = Math.min(rear ? 11.5 : 13, 12 * (ib-it)/(ir-il))
  const scale = visibleHeight/(bottom-top)
  return {
    width: width*scale,
    height: height*scale,
    offsetX: -(mirrored ? width-anchor : anchor)*scale,
    offsetBottom: -(height-bottom)*scale,
    visibleHeight,
    visibleWidth: (right-left)*scale,
  }
}
