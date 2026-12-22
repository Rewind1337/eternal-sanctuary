import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { enemyRoster } from '../src/game/data/enemyRoster.js'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { demoCompanions } from '../src/playground/data/demoCompanions.js'
const exists = path => existsSync(new URL('../src/assets/'+path+'.webp',import.meta.url))
const aspects = ['verdant','tidal','machine','hollow','radiant']

test('all twenty-five canonical roster IDs have recovered attack and hit pose art',() => {
  for (const hero of demoHeroes) for (const pose of ['attack','hurt']) {
    assert.ok(exists('heroes/'+hero.id+'/'+hero.id+'_side_'+pose),hero.id+' '+pose)
  }
})
test('companion views, fragment layers and avatar borders cover all five Aspects',() => {
  assert.deepEqual(demoCompanions.map(hero=>hero.aspect.toLowerCase()).sort(),[...aspects].sort())
  for(const aspect of aspects) {
    for(const pose of ['circle','portrait','full','side']) assert.ok(exists('companions/'+aspect+'_'+pose))
    for(const layer of ['background','border']) assert.ok(exists('hero-fragments/fragment_'+layer+'_'+aspect))
    assert.ok(exists('avatar_borders/'+aspect))
    for(const effect of ['impact','area','projectile']) assert.ok(exists('combat-effects/'+aspect+'_'+effect))
  }
})
test('all imported interface sprites and four distinct stages for each crop are bundled',() => {
  for(let plot=1;plot<=4;plot++) for(const stage of ['seed','sprout','growing','mature']) assert.ok(exists('plants/plant_'+plot+'_'+stage))
  for(const sprite of ['achievements','calendar','chest_bronze','chest_silver','chest_gold','chest_ornate','daily_quests','lock','mail_read','mail_unread']) assert.ok(exists('interface_rewards/'+sprite))
  for(const effect of ['physical_impact','physical_projectile','physical_slash','heal','shield','buff','debuff']) assert.ok(exists('combat-effects/'+effect))
})

test('all canonical enemies have six sprite views and hero skill icons use the new directory', () => {
  assert.equal(enemyRoster.length,25)
  for (const enemy of enemyRoster) {
    const id = enemy.id.replaceAll('-', '_')
    for (const pose of ['circle','portrait','full','side','side_attack','side_recoil']) assert.ok(exists('enemies/'+enemy.aspect.toLowerCase()+'/'+id+'/'+id+'_'+pose), enemy.id+' '+pose)
  }
  for (const hero of demoHeroes) for (const skill of [hero.basicSkill,hero.ultimateSkill]) {
    const name = skill.name.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-')
    assert.ok(exists('skills/heroes/'+hero.aspect.toLowerCase()+'/'+hero.id+'-'+name),hero.id+' '+name)
  }
})

test('all 100 paired Ultimate and defeat exports and 18 regional environments are bundled',()=>{
 for(const hero of demoHeroes)for(const pose of ['ultimate','defeat'])assert.ok(exists('heroes/'+hero.id+'/'+hero.id+'_side_'+pose),hero.id+' '+pose)
 for(const enemy of enemyRoster){const id=enemy.id.replaceAll('-','_');for(const pose of ['ultimate','defeat'])assert.ok(exists('enemies/'+enemy.aspect.toLowerCase()+'/'+id+'/'+id+'_side_'+pose),enemy.id+' '+pose)}
 for(const id of ['campaign-world','endless-descent','harbour-expedition-chart'])assert.ok(exists('background/environments/activity/'+id))
 for(const id of ['hero-hall','summoning-hall','forge-armory','alchemical-laboratory','grand-archive','shrine','harbour','lighthouse','conservatory','spirit-sanctuary'])assert.ok(exists('background/environments/buildings/'+id))
 for(const aspect of aspects)assert.ok(exists('background/environments/towers/'+aspect+'-tower'))
})

test('all nine utility and crafting icons are bundled',()=>{
 for(const icon of ['resources/equipment-alloy','resources/enchanted-fibre','stats/life-leech','actions/hero-training','actions/hero-promotion','actions/basic-skill','actions/ultimate-skill','actions/hero-breakthrough','actions/equipment-dismantle'])assert.ok(exists(icon),icon)
})

test('all 45 enemy ability icons are distinct and bundled at their canonical paths', async()=>{
  const { abilityArtworkKey, unitAbilities }=await import('../src/data/skillArtwork.js')
  const seen=new Set()
  for (const enemy of enemyRoster) for (const {skill} of unitAbilities(enemy)) {
    const path='skills/'+abilityArtworkKey(enemy,skill)
    assert.ok(exists(path),path)
    assert.ok(!seen.has(path),path)
    seen.add(path)
  }
  assert.equal(seen.size,45)
})
