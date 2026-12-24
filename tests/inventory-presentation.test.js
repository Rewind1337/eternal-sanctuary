import test from 'node:test'
import assert from 'node:assert/strict'
import { heroShardItems } from '../src/game/data/heroShardInventory.js'
import { tooltipPosition } from '../src/components/tooltipPosition.js'
test('shard inventory is a read-only projection of hero balances',()=>{
 const balances=Object.freeze({neri:10,corin:25,tessa:0})
 assert.deepEqual(heroShardItems(balances).map(i=>[i.heroId,i.amount]).sort(),[['corin',25],['neri',10]])
 assert.deepEqual(heroShardItems(),[])
 assert.equal(heroShardItems(balances).every(i=>i.category==='hero-shards'),true)
})
test('tooltip flips at top and clamps horizontal edges',()=>{
 assert.deepEqual(tooltipPosition({left:0,top:4,right:40,bottom:44,width:40,height:40},{width:100,height:80},300,200),{x:8,y:53})
})
