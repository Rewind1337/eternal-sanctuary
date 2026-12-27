import test from 'node:test'
import assert from 'node:assert/strict'
import { summonProgress, nextSummonRates, rollSummonRank, advanceSummonPity, migrateSummonPity, summonRates, summonBatchLimit } from '../src/game/data/summoning.js'
import { createInitialGameState } from '../src/game/state/initialGameState.js'

const empty=()=>createInitialGameState(0).gacha
function simulate(count,lucky={}) {
  let gacha=empty()
  const history=[]
  for(let i=1;i<=count;i++){
    const rank=rollSummonRank(gacha,lucky[i]??0)
    history.push(rank)
    gacha=advanceSummonPity(gacha,rank)
  }
  return {gacha,history}
}
test('tutorial counts toward pity and unlucky pulls guarantee rolling A and S',()=>{
  const {gacha,history}=simulate(2)
  assert.deepEqual(history,['C','B'])
  assert.deepEqual(summonProgress(gacha),{aRemaining:8,sRemaining:23,introS:true,guaranteedRank:null})
  const worst=simulate(125)
  assert.equal(worst.history[9],'A')
  assert.equal(worst.history[19],'A')
  assert.equal(worst.history[24],'S')
  assert.equal(worst.history[124],'S')
  assert.equal(summonProgress(worst.gacha).sRemaining,100)
})
test('early A shifts next guarantee rather than forcing pulls 10 and 20',()=>{
  const {history,gacha}=simulate(20,{7:.85})
  assert.equal(history[6],'A')
  assert.equal(history[9],'C')
  assert.equal(history[16],'A')
  assert.equal(history[19],'C')
  assert.equal(summonProgress(gacha).aRemaining,7)
})
test('early S consumes intro deadline and resets both confirmed counters',()=>{
  const {history,gacha}=simulate(25,{6:.995})
  assert.equal(history[5],'S')
  assert.equal(history[24],'C')
  assert.equal(summonProgress(gacha).sRemaining,81)
  assert.equal(summonProgress(gacha).aRemaining,1)
  assert.equal(simulate(106,{6:.995}).history[105],'S')
})
test('next-pull odds use unchanged base rates or exact forced rank; S takes precedence',()=>{
  assert.deepEqual(nextSummonRates(empty()),{C:100,B:0,A:0,S:0})
  assert.deepEqual(nextSummonRates(simulate(1).gacha),{C:0,B:100,A:0,S:0})
  const regular=simulate(2).gacha
  assert.deepEqual(nextSummonRates(regular),summonRates)
  assert.deepEqual([0,.44999,.45,.79999,.8,.98999,.99].map(r=>rollSummonRank(regular,r)),['C','C','B','B','A','A','S'])
  assert.deepEqual(nextSummonRates(simulate(9).gacha),{C:0,B:0,A:100,S:0})
  assert.equal(rollSummonRank({...regular,totalSummons:24,aPity:9,permanentPity:24},0),'S')
  assert.equal(rollSummonRank({...regular,totalSummons:128,introSObtained:true,aPity:9,permanentPity:99},0),'S')
})
test('legacy migration uses last observed rank and known historical guarantees',()=>{
  assert.deepEqual(migrateSummonPity({},[{pullNumber:7,rank:'A'}],9),{aPity:2,permanentPity:9,introSObtained:false,introAPlusObtained:true})
  const old=migrateSummonPity({permanentPity:30},[],55)
  assert.equal(old.aPity,9)
  assert.equal(old.permanentPity,30)
  assert.equal(old.introSObtained,true)
  const {gacha}=simulate(18,{6:.995})
  const migrated=migrateSummonPity(gacha,[],18)
  assert.equal(migrated.aPity,gacha.aPity)
  assert.equal(migrated.permanentPity,gacha.permanentPity)
})

test('batch button respects onboarding, exact final intro count and permanent boundary',()=>{
  const counts=[0,1,2,15,16,19,21,23,24,25,26,125]
  assert.deepEqual(counts.map(totalSummons=>summonBatchLimit({totalSummons})),[1,1,10,10,9,6,4,2,1,10,10,10])
  const early=simulate(21,{6:.995}).gacha
  assert.equal(summonBatchLimit(early),4)
  assert.equal(summonProgress(early).sRemaining,85)
})
