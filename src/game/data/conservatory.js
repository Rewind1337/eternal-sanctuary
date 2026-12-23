import { demoPlants } from '../../playground/data/demoPlants.js'
import { buildingAccess, preferredWorkplaceRole } from './buildingWorkspaces.js'
import { demoHeroes } from '../../playground/data/demoHeroes.js'
const plantById=id=>demoPlants.find(p=>p.id===id)
const rewardKeys={'Aether':'aether','Experience Wisp':'experienceWisp','Experience Tome':'experienceTome','Tempering Dust':'temperingDust'}
export function gardenSpeed(state){
 const b=state.sanctuary.buildings.find(b=>b.buildingId==='conservatory')
 return 1+.2*(b?.workspaces??[]).reduce((n,w)=>n+(!w.assignedHeroId?0.5:preferredWorkplaceRole(demoHeroes.find(h=>h.id===w.assignedHeroId),'Conservatory')?1.5:1),0)
}
export function gardenPlotCapacity(level=1){return Math.min(6,1+Math.floor(Math.max(1,level)/2))}
export function normalizeGarden(raw,now){
 return {plots:Array.from({length:6},(_,i)=>{
 const p=(Array.isArray(raw?.plots)?raw.plots:[]).find(p=>p?.id===i+1),plant=plantById(p?.plantId)
 return {id:i+1,lastPlantId:plantById(p?.lastPlantId)?.id??plant?.id??null,plantId:plant?.id??null,progress:plant&&Number.isFinite(p.progress)?Math.max(0,Math.min(plant.growthSeconds*1000,p.progress)):0,updatedAt:Number.isSafeInteger(p?.updatedAt)?Math.max(0,Math.min(now,p.updatedAt)):now}
 }),stock:Object.fromEntries(demoPlants.map(p=>[p.id,Number.isSafeInteger(raw?.stock?.[p.id])?Math.max(0,raw.stock[p.id]):0])),marketFactors:Object.fromEntries(demoPlants.map(p=>[p.id,Number.isFinite(raw?.marketFactors?.[p.id])?Math.max(.5,Math.min(2,raw.marketFactors[p.id])):1])),marketUpdatedAt:Number.isSafeInteger(raw?.marketUpdatedAt)?Math.max(0,Math.min(now,raw.marketUpdatedAt)):now}
}
export function accrueGarden(state,now){
 const g=normalizeGarden(state.garden,now),speed=gardenSpeed(state)
 return {...g,plots:g.plots.map(p=>({...p,progress:p.plantId?Math.min(plantById(p.plantId).growthSeconds*1000,p.progress+Math.max(0,now-p.updatedAt)*speed):0,updatedAt:now}))}
}
export function reduceGarden(state,action,now,rng=Math.random){
 if(!buildingAccess(state,'conservatory').unlocked)return state
 const g=accrueGarden(state,now),p=action.payload??{},plot=g.plots.find(x=>x.id===p.plotId),plant=plantById(p.plantId)
 const capacity=gardenPlotCapacity(state.sanctuary.buildings.find(b=>b.buildingId==='conservatory')?.level)
 const harvest=p=>{g.stock[p.plantId]+=plantById(p.plantId).yield;p.lastPlantId=p.plantId;p.plantId=null;p.progress=0}
 const ready=p=>p.plantId&&p.progress>=plantById(p.plantId).growthSeconds*1000
 if(action.type==='garden/collect-all'){const plots=g.plots.filter(ready);if(!plots.length)return state;plots.forEach(harvest)}
 else if(action.type==='garden/replant-all'){const plots=g.plots.filter(p=>p.id<=capacity&&!p.plantId&&plantById(p.lastPlantId));if(!plots.length)return state;for(const p of plots){p.plantId=p.lastPlantId;p.progress=0}}
 else if(action.type==='garden/plant'&&plot&&plot.id<=capacity&&!plot.plantId&&plant){plot.plantId=plant.id;plot.lastPlantId=plant.id;plot.progress=0}
 else if(action.type==='garden/harvest'&&plot?.plantId&&plot.progress>=plantById(plot.plantId).growthSeconds*1000){harvest(plot)}
 else if(action.type==='garden/refresh'&&now-g.marketUpdatedAt>=3600000){g.marketFactors=Object.fromEntries(demoPlants.map(p=>[p.id,Number((.5+rng()*1.5).toFixed(2))]));g.marketUpdatedAt=now}
 else if(action.type==='garden/sell'&&plant&&Number.isSafeInteger(p.amount)&&p.amount>0&&p.amount<=g.stock[plant.id]){
 const key=rewardKeys[plant.rewardType],balance=state.resources[key]+p.amount*Math.round(plant.baseValue*g.marketFactors[plant.id])
 if(!Number.isSafeInteger(balance))return state
 g.stock[plant.id]-=p.amount
 return {...state,garden:g,resources:{...state.resources,[key]:balance}}
 }else return state
 return {...state,garden:g}
}
