import { tutorialComplete } from './tutorial.js'
export const introductionIds=['conservatory','grand-archive']
export function normalizeIntroductions(saved){
 return Object.fromEntries(introductionIds.map(id=>[id,['started','completed','dismissed'].includes(saved?.[id])?saved[id]:'pending']))
}
export function introductionStep(state,id){
 if(!introductionIds.includes(id)||!tutorialComplete(state)||state.playground?.scenario!=='fresh'||!state.sanctuary.unlockedBuildingIds?.includes(id))return null
 const status=normalizeIntroductions(state.buildingIntroductions)[id]
 if(status==='completed'||status==='dismissed')return null
 return status==='started'?'collect':'start'
}
export function advanceIntroductions(previous,next,action){
 const statuses=normalizeIntroductions(previous.buildingIntroductions)
 const id=action.payload?.id
 if(action.type==='introduction/dismiss'&&introductionStep(previous,id))statuses[id]='dismissed'
 else if(previous!==next){
  const garden=introductionStep(previous,'conservatory')
  if(garden==='start'&&['garden/plant','garden/replant-all'].includes(action.type))statuses.conservatory='started'
  if(garden&&['garden/harvest','garden/collect-all'].includes(action.type))statuses.conservatory='completed'
  const archive=introductionStep(previous,'grand-archive')
  if(archive&&action.type==='production/selectable'&&id==='grand-archive'){
   if(action.payload.collect&&Object.keys(next.resources).some(key=>next.resources[key]>(previous.resources[key]??0)))statuses[id]='completed'
   else if(action.payload.selection)statuses[id]='started'
  }
 }
 return {...next,buildingIntroductions:statuses}
}
