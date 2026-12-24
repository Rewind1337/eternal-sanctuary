const clamp = value => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
export function impactPresentation(progress, { hit=false, reducedMotion=false, enemy=false } = {}) {
 const p=clamp(progress)
 return {
  recoil: hit&&!reducedMotion ? Math.sin(Math.PI*Math.min(1,p*1.6))*(enemy?1.25:-1.25) : 0,
  flash: hit&&!reducedMotion ? Math.max(0,1-p*5)*.65 : 0,
  effectOpacity: reducedMotion ? .85 : Math.min(1,Math.max(.25,(1-p)*2.5)),
  numberOffset: reducedMotion ? 0 : -Math.min(1,p*1.5)*30,
 }
}
export function cutInPresentation(progress, reducedMotion=false, enemy=false) {
 const p=clamp(progress), enter=Math.min(1,p/.18), exit=Math.min(1,(1-p)/.22)
 return {opacity:reducedMotion?1:Math.min(enter,exit),offset:reducedMotion?0:(1-enter)*(enemy?36:-36)}
}
