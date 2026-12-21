import test from 'node:test'
import assert from 'node:assert/strict'
import { applyExperience, xpRequired, upgradeLevels, deriveHeroStats } from '../src/game/data/progression.js'
import { createPlaygroundScenario } from '../src/game/state/playgroundTools.js'
import gameReducer from '../src/game/state/gameReducer.js'
import { normalizeGameState } from '../src/game/state/saveService.js'
import { enemyRoster } from '../src/game/data/enemyRoster.js'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'

test('approved XP curve and breakthrough gates',()=>{
  assert.equal(xpRequired(1),100)
  assert.deepEqual(applyExperience(1,0,100),{level:2,experience:0})
  assert.deepEqual(applyExperience(1,0,62500),{level:10,experience:0})
  assert.deepEqual(applyExperience(10,0,xpRequired(10),1),{level:11,experience:0})
})
test('all eight nodes unlock individually and survive level 180 saves',()=>{
  assert.deepEqual(upgradeLevels,[20,40,60,80,100,120,140,160])
  let state=createPlaygroundScenario('fresh',1000)
  const heroId=demoHeroes[0].id
  state=gameReducer(state,{type:'playground/unlock-heroes',payload:{heroIds:[heroId]}})
  state=gameReducer(state,{type:'hero/set-level',payload:{heroId,level:180}})
  for(const track of ['enhancements','basicSkillUpgrades','ultimateSkillUpgrades']){
    for(let index=0;index<8;index++)state=gameReducer(state,{type:'hero/preview-upgrade',payload:{heroId,track,index}})
    assert.equal(normalizeGameState(state).heroes.upgradePreviews[heroId][track].length,8)
  }
  assert.equal(normalizeGameState(state).heroes.levels[heroId],180)
})
test('Bestiary accepts canonical IDs only and persists unique discoveries',()=>{
  const initial=createPlaygroundScenario('fresh',1000)
  const id=enemyRoster[0].id
  const next=gameReducer(initial,{type:'bestiary/discover',payload:[id,id,'invalid']})
  assert.deepEqual(next.campaign.discoveredEnemyIds,[id])
  assert.deepEqual(normalizeGameState(next).campaign.discoveredEnemyIds,[id])
  assert.equal(gameReducer(next,{type:'bestiary/discover',payload:[id]}),next)
})
test('derived growth is linear and breakthroughs increase future gains',()=>{
  const hero=demoHeroes[0]
  assert.ok(Math.abs(deriveHeroStats(hero,2).power-hero.power*1.02)<1e-8)
  assert.ok(Math.abs(deriveHeroStats(hero,11,{breakthroughs:1}).power-hero.power*1.2*1.1)<1e-8)
  assert.equal(deriveHeroStats(hero,180).speed,hero.speed)
})
