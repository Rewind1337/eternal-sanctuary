import { demoHeroes } from '../../playground/data/demoHeroes.js'
export function heroShardItems(fragments={}){
 return demoHeroes.flatMap(hero=>{
  const amount=fragments?.[hero.id]??0
  return amount>0?[{id:'hero-shard:'+hero.id,heroId:hero.id,name:hero.name+' Shard',category:'hero-shards',rarity:hero.rank+' Rank',amount,description:'Hero-specific shards for '+hero.name+'.',sources:'Duplicate summons and Shrine',uses:'Rank promotion and Shrine exchange'}]:[]
 })
}
