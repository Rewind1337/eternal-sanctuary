import test from 'node:test'
import assert from 'node:assert/strict'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { duplicateShardAmount, resolveExpeditionRewardPreview } from '../src/game/data/rewardPolicies.js'

test('original rank selects the duplicate payout using approved quantities',()=>{
  const example={C:3,B:5,A:8,S:13}
  for(const hero of demoHeroes){
    assert.equal(duplicateShardAmount(hero.id),{C:10,B:25,A:50,S:100}[hero.rank])
    assert.equal(duplicateShardAmount(hero.id,example),example[hero.rank])
  }
  assert.equal(duplicateShardAmount('unknown',example),null)
  assert.equal(duplicateShardAmount('tessa',{C:-1}),null)
})

test('expedition bonus uses one roll for a whole package, guaranteed rewards are never rolled',()=>{
  const guaranteed=[{id:'aether',amount:100}]
  const bonus=[{id:'faint-verdant-shard',amount:3},{id:'experience-wisp',amount:2}]
  const expedition={rewards:guaranteed,bonus:{chance:.25,rewards:bonus}}
  let rolls=0
  assert.deepEqual(resolveExpeditionRewardPreview(expedition,()=>{rolls++;return .2}),{guaranteed,bonus,configured:true})
  assert.equal(rolls,1)
  assert.deepEqual(resolveExpeditionRewardPreview(expedition,()=>{rolls++;return .25}),{guaranteed,bonus:[],configured:true})
  assert.equal(rolls,2)
  assert.deepEqual(resolveExpeditionRewardPreview({rewards:guaranteed},()=>{throw Error('unconfigured bonus must not roll')}),{guaranteed,bonus:[],configured:false})
})
