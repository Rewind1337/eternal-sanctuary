import test from 'node:test'
import assert from 'node:assert/strict'
import { equipmentRoster,equipmentById,equipmentWeaponEffects } from '../src/game/data/equipmentRoster.js'
import { craftingCost,craftingLevel,createEquipmentInstance,equipmentStats,seededRandom,enhancementCost,rarityCost,salvageReward,getLoadout,applyEquipment,normalizeEquipment,grantEquipmentRewards,emptyEquipment,aspectStatKeys } from '../src/game/data/equipment.js'
import { createInitialGameState } from '../src/game/state/initialGameState.js'
import { createPlaygroundScenario } from '../src/game/state/playgroundTools.js'
import { parseGameSave,serializeGameSave } from '../src/game/state/saveService.js'
import reduce from '../src/game/state/gameReducer.js'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { createBattleState,advanceBattle } from '../src/game/combat/combatEngine.js'

const action=(s,type,payload)=>reduce(s,{type,payload})
const stock=()=>{const s=createInitialGameState();return {...s,resources:Object.fromEntries(Object.keys(s.resources).map(k=>[k,1000000]))}}
test('all definitions create valid deterministic instances in their family, with identical budgets',()=>{
 for(const d of equipmentRoster){
   const item=createEquipmentInstance(d.id,'gear-1',4,d.baseRarity,seededRandom(42))
   assert.deepEqual(item,createEquipmentInstance(d.id,'gear-1',4,d.baseRarity,seededRandom(42)))
   assert.ok(equipmentStats(item)[d.mainStat]>0)
   assert.equal(item.rolls.length,d.family==='starter'?0:2)
   assert.equal(createEquipmentInstance(d.id,'gear-1',1,d.family==='starter'?'Legendary':'Common'),null)
 }
})
test('new account empty; equipped item restrictions, replacement and ownership transfer',()=>{
 assert.deepEqual(createPlaygroundScenario('fresh',1000).equipment,emptyEquipment())
 let s=stock()
 const d=equipmentById.ironwake, hero=demoHeroes.find(h=>h.primary===d.primary), other=demoHeroes.find(h=>h.primary===d.primary&&h.id!==hero.id),wrong=demoHeroes.find(h=>h.primary!==d.primary)
 s=action(s,'playground/unlock-heroes',{heroIds:[hero.id,other.id,wrong.id]})
 const id=s.equipment.instances.find(i=>i.definitionId===d.id).id
 assert.equal(action(s,'equipment/equip',{id,heroId:wrong.id}),s)
 s=action(s,'equipment/equip',{id,heroId:hero.id})
 assert.equal(getLoadout(s,hero.id)[0].id,id)
 assert.equal(action(s,'equipment/equip',{id,heroId:other.id}),s)
 assert.equal(action(s,'equipment/salvage',{id}),s)
 s=action(s,'equipment/equip',{id,heroId:other.id,confirmMove:true})
 assert.equal(getLoadout(s,hero.id).length,0)
 assert.equal(getLoadout(s,other.id)[0].id,id)
 const stats=applyEquipment(other,getLoadout(s,other.id))
 assert.ok(stats.power>other.power)
 assert.equal(stats.weaponEffect.chance,50)
})
test('enhance to +15 and rarity upgrade preserve rolls and pay exact costs; save roundtrip and salvage',()=>{
 let s=stock(),id=s.equipment.instances.find(i=>i.definitionId==='militia-greatsword').id
 const get=()=>s.equipment.instances.find(i=>i.id===id)
 for(let n=1;n<=15;n++){
   const prior=get(),cost=enhancementCost(prior),balance=s.resources
   s=action(s,'equipment/enhance',{id,seed:n})
   assert.equal(get().enhancement,n)
   for(const [key,value] of Object.entries(cost))assert.equal(s.resources[key],balance[key]-value)
   assert.deepEqual(get().rolls.slice(0,prior.rolls.length),prior.rolls)
 }
 assert.equal(action(s,'equipment/enhance',{id}),s)
 for(const rarity of ['Uncommon','Rare','Epic']){
   const prior=get(),cost=rarityCost(prior);assert.ok(cost)
   s=action(s,'equipment/rarity',{id,seed:42})
   assert.equal(get().rarity,rarity);assert.equal(get().enhancement,15)
   assert.deepEqual(get().rolls.slice(0,prior.rolls.length),prior.rolls)
 }
 assert.equal(get().rolls.length,8);assert.ok(new Set(get().rolls.map(r=>r.stat)).size<=4)
 assert.equal(action(s,'equipment/rarity',{id}),s)
 assert.deepEqual(parseGameSave(serializeGameSave(s)).equipment,s.equipment)
 s=action(s,'equipment/lock',{id});assert.equal(action(s,'equipment/salvage',{id}),s)
 s=action(s,'equipment/lock',{id});const returns=salvageReward(get()),before=s.resources
 s=action(s,'equipment/salvage',{id});assert.equal(get(),undefined)
 for(const [k,n] of Object.entries(returns))assert.equal(s.resources[k],before[k]+n)
})
test('crafting costs and rewards are atomic, drop results are deterministic',()=>{
 let s=stock();const before=s.equipment.instances.length
 assert.equal(action(s,'equipment/craft',{definitionId:'ironwake',itemLevel:180}).equipment.instances.at(-1).itemLevel,1)
 const poor={...s,resources:{...s.resources,aether:0}}
 assert.equal(action(poor,'equipment/craft',{definitionId:'ironwake',itemLevel:1}),poor)
 s=action(s,'equipment/craft',{definitionId:'ironwake',itemLevel:1,seed:123})
 assert.equal(s.equipment.instances.length,before+1)
 assert.equal(s.resources.aether,995000)
 for(let seed=0;seed<100;seed++)assert.deepEqual(grantEquipmentRewards(s,1,seed),grantEquipmentRewards(s,1,seed))
})
const skill={name:'Test strike',scaling:'Power',targetPattern:'three-hit-single',damageCoefficients:[100,100,100]}
function unit(id,overrides={}){return {id,name:id,aspect:'Verdant',stats:{power:100,magic:100,focus:100,health:1000,defence:0,speed:id==='actor'?200:100,criticalRate:0},skills:{basic:skill},...overrides}}
for(const [id,effect] of Object.entries(equipmentWeaponEffects)){
 test(id+' makes exactly one independent proc roll per multi-hit action',()=>{
   const weaponEffect={...effect,weaponId:id,primary:equipmentById[id].primary,chance:50}
   const allies=[unit('actor',{weaponEffect,currentHealth:500}),unit('friend',{currentHealth:400})]
   const enemies=[unit('enemy',{shield:50,statuses:[{id:'sample-buff',category:'buff',turns:2}],gauge:40})]
   for(const [value,success] of [[0.1,true],[0.9,false]]){
     const result=advanceBattle(createBattleState({allies,enemies}),{rng:()=>value})
     const events=result.log.filter(e=>e.type==='weapon-proc')
     assert.equal(events.length,1);assert.equal(events[0].success,success)
     assert.equal(result.log.filter(e=>e.type==='damage'&&e.damageKind==='direct').length,3)
     if(success&&effect.payload.type==='apply-status')assert.ok(result.log.some(e=>e.type==='status'&&e.statusId===effect.payload.statusId))
     if(success&&effect.payload.type==='bonus-damage')assert.equal(result.log.filter(e=>e.type==='damage'&&e.damageKind==='weapon').length,1)
   }
 })
}
test('Aspect attack bonus and matching reduction multiply, ignoring unrelated bonuses',()=>{
 const actor=unit('actor',{stats:{power:100,health:1000,defence:0,speed:200,criticalRate:0,verdantDamage:20,tidalDamage:99}})
 const enemy=unit('enemy',{stats:{health:1000,defence:0,speed:100,verdantDamageReduction:25,tidalDamageReduction:99}})
 const out=advanceBattle(createBattleState({allies:[actor],enemies:[enemy]}),{rng:()=>.99})
 assert.equal(out.log.find(e=>e.type==='damage').amount,90)
 assert.equal(aspectStatKeys.length,10)
})
test('legacy saves do not receive demo gear; malformed incompatible ownership is cleared',()=>{
 const s=stock();assert.deepEqual(normalizeEquipment(undefined,s.heroes.ownedHeroIds),emptyEquipment())
 const item={...s.equipment.instances[0],equippedHeroId:'not-owned'}
 assert.equal(normalizeEquipment({instances:[item,item]},[]).instances.length,1)
 assert.equal(normalizeEquipment({instances:[item]},[]).instances[0].equippedHeroId,null)
})
test('two and four named pieces add base-stat set bonuses, starter pieces never do',()=>{
 const hero=demoHeroes.find(h=>h.primary==='Power'),create=id=>createEquipmentInstance(id,'gear-1')
 const two=['ironwake','wardens-carapace'].map(create),four=[...two,...['titans-signet','oathstone'].map(create)]
 const raw=four.reduce((n,i)=>n+(equipmentStats(i).health??0),0)
 assert.equal(applyEquipment(hero,four).health,hero.health+raw+hero.health*.05)
 assert.ok(applyEquipment(hero,two).power>hero.power+equipmentStats(two[0]).power)
 assert.equal(applyEquipment(hero,[create('militia-greatsword')]).weaponEffect,undefined)
 assert.equal(applyEquipment(hero,[]).criticalRate,hero.criticalRate??10)
})
test('named weapon bonus damage never generates its own proc, shields absorb damage and refresh without stacking',()=>{
 const effect={...equipmentWeaponEffects.earthshaker,chance:100,weaponId:'earthshaker',primary:'Power'}
 let result=createBattleState({allies:[unit('actor',{weaponEffect:effect})],enemies:[unit('enemy',{stats:{health:10000,defence:0,speed:1,criticalRate:0}})]})
 result=advanceBattle(result,{rng:()=>.1});assert.equal(result.units[0].shield,60)
 result=advanceBattle(result,{rng:()=>.1});assert.equal(result.units[0].shield,60)
})
test('status procs use one adjusted roll and shield-only damage qualifies',()=>{
 const effect={...equipmentWeaponEffects.ironwake,chance:50,weaponId:'ironwake',primary:'Power'}
 const allies=[unit('actor',{weaponEffect:effect,stats:{power:100,health:1000,defence:0,speed:200,criticalRate:0,effectAccuracy:15}})]
 const enemies=[unit('enemy',{shield:1000,stats:{health:1000,defence:0,speed:100,effectResistance:10}})]
 const result=advanceBattle(createBattleState({allies,enemies}),{rng:()=>.54})
 assert.equal(result.log.find(e=>e.type==='weapon-proc').chance,55)
 assert.ok(result.log.some(e=>e.type==='status'&&e.statusId==='Soaked'))
 assert.equal(result.units[1].health,1000)
})
test('Forge production accrues at the old rate, preserves fractions, and collects only whole dust',async()=>{
 const {accruedForgeDust,collectForgeDust,forgeDustRate}=await import('../src/game/data/forgeProduction.js')
 let state=createInitialGameState(1000)
 const rate=forgeDustRate(state)
 assert.ok(rate>0)
 assert.equal(collectForgeDust(state,1000+3*60000),state)
 const amount=accruedForgeDust(state,1000+7*60000)
 assert.equal(amount.pending,rate*7)
 const collected=collectForgeDust(state,1000+7*60000)
 assert.equal(collected.resources.temperingDust-state.resources.temperingDust,Math.floor(rate*7))
 assert.equal(collected.forgeProduction.pending,rate*7-Math.floor(rate*7))
})
test('Life Leech restores only a percentage of direct Health damage, not shield absorption',()=>{
 const actor=unit('actor',{currentHealth:500,stats:{power:100,health:1000,defence:0,speed:200,criticalRate:0,lifeLeech:20}})
 const enemy=unit('enemy',{shield:150})
 const result=advanceBattle(createBattleState({allies:[actor],enemies:[enemy]}),{rng:()=>.99})
 assert.equal(result.units[0].health,530) // three 100-damage hits, 150 absorbed by shield
 assert.equal(result.log.filter(e=>e.type==='life-leech').reduce((n,e)=>n+e.amount,0),30)
 const fullyShielded=advanceBattle(createBattleState({allies:[actor],enemies:[unit('enemy',{shield:300})]}),{rng:()=>.99})
 assert.equal(fullyShielded.units[0].health,500)
})

test('random, slot and exact crafting charge their quoted costs atomically',()=>{
 const s=stock(),d=equipmentById['militia-greatsword'],level=craftingLevel(s)
 for(const mode of ['random','slot','exact']){
  const payload={mode,slot:d.slot,definitionId:d.id,seed:42},cost=craftingCost(d,level,mode)
  const next=action(s,'equipment/craft',payload),item=next.equipment.instances.at(-1)
  assert.equal(next.equipment.instances.length,s.equipment.instances.length+1)
  for(const [key,n] of Object.entries(cost))assert.equal(next.resources[key],s.resources[key]-n)
  if(mode==='slot')assert.equal(equipmentById[item.definitionId].slot,d.slot)
  if(mode==='exact')assert.equal(item.definitionId,d.id)
  else assert.equal(equipmentById[item.definitionId].family,'starter')
  assert.equal(action({...s,resources:{...s.resources,aether:0}},'equipment/craft',payload).equipment,s.equipment)
 }
 assert.equal(action(s,'equipment/craft',{mode:'slot',slot:'invalid'}),s)
})
test('Forge material outputs cap at twelve hours and persist after collection',async()=>{
 const {passiveRate,accruedPassive,collectPassive}=await import('../src/game/data/passiveProduction.js')
 const now=1000,s=createInitialGameState(now)
 for(const [id,key] of [['forge','equipmentAlloy'],['forge-fibre','enchantedFibre']]){
  const rate=passiveRate(s,id);assert.ok(rate>0)
  const end=now+24*3600000
  assert.equal(accruedPassive(s,id,end).pending,12*rate)
  const next=collectPassive(s,id,end)
  assert.equal(next.resources[key]-s.resources[key],Math.floor(12*rate))
  assert.deepEqual(parseGameSave(serializeGameSave(next)).passiveProduction,next.passiveProduction)
 }
})

test('selector preview matches actual replacement and unequip without mutation',async()=>{
 const {compatibleEquipment,previewEquipmentChange}=await import('../src/game/data/equipment.js')
 let s=stock()
 const d=equipmentById.ironwake,hero=demoHeroes.find(h=>h.primary===d.primary)
 s=action(s,'playground/unlock-heroes',{heroIds:[hero.id]})
 const choices=compatibleEquipment(s.equipment.instances,hero,d.slot)
 const item=choices.find(i=>i.definitionId===d.id)
 assert.ok(item)
 assert.ok(choices.every(i=>equipmentById[i.definitionId].primary===hero.primary&&equipmentById[i.definitionId].slot===d.slot))
 const before=JSON.stringify(s)
 const preview=previewEquipmentChange(getLoadout(s,hero.id),hero,d.slot,item)
 assert.equal(JSON.stringify(s),before)
 s=action(s,'equipment/equip',{id:item.id,heroId:hero.id})
 assert.deepEqual(applyEquipment(hero,preview.loadout),applyEquipment(hero,getLoadout(s,hero.id)))
 const empty=previewEquipmentChange(getLoadout(s,hero.id),hero,d.slot,null)
 s=action(s,'equipment/unequip',{id:item.id})
 assert.deepEqual(empty.loadout,getLoadout(s,hero.id))
})
