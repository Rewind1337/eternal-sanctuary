import test from 'node:test'
import assert from 'node:assert/strict'
import reducer from '../src/game/state/gameReducer.js'
import { createPlaygroundScenario } from '../src/game/state/playgroundTools.js'
import { demoHeroes } from '../src/playground/data/demoHeroes.js'
import { campaignChapters } from '../src/playground/data/demoHarbourActivities.js'
import { deriveOwnedHeroStats } from '../src/game/data/progression.js'
import { createRosterEncounter, createCombatSession, advanceCombatSession, summarizeCombat } from '../src/game/combat/battleSession.js'
import { restrictFormation } from '../src/game/data/formationUnlocks.js'
import { craftingCost, craftingLevel, canAfford } from '../src/game/data/equipment.js'
import { equipmentRoster, equipmentById } from '../src/game/data/equipmentRoster.js'

import { getHeroSkillDefinition } from '../src/game/combat/heroSkillData.js'
import { equipmentStats } from '../src/game/data/equipment.js'
for(const configuration of ['A','B','C','D','B100']) test('isolated tutorial balancing '+configuration, () => {
  const validation=configuration==='B100'
  const revised=configuration==='B'||validation
  const canonical=JSON.stringify(demoHeroes)
  const starters = demoHeroes.filter(hero => validation?hero.id==='neri':['C','B'].includes(hero.rank))
  const chapter = campaignChapters[0]
  assert.equal(starters.length, validation?1:10)
  const rows = []
  for (const starter of starters) for (const strategy of ['retain']) for (let seed = 1; seed <= (validation?100:5); seed++) {
    let hero = starter.id==='neri' ? {...starter,...(revised?{power:24,magic:46,focus:20,health:920,defence:44}:{power:28,magic:40,focus:22,health:880,defence:42}),speed:104}:starter
    let state = createPlaygroundScenario('fresh', 1000)
    state = reducer(state, { type: 'gacha/record-pulls', payload: { count: 1, introAPlusObtained: false, introSObtained: false, pulls: [{ id: 'intro-1', pullNumber: 1, banner: 'Introduction Banner', heroId: hero.id, name: hero.name, title: hero.title, rank: hero.rank, aspect: hero.aspect, isNew: true }] } })
    // B-rank starters are counterfactual fixtures; live introductory summon rules remain unchanged.
    if(starter.rank==='B')state={...state,heroes:{...state.heroes,ownedHeroIds:[hero.id],levels:{...state.heroes.levels,[hero.id]:1}},gacha:{...state.gacha,totalSummons:1},teams:{...state.teams,presets:{...state.teams.presets,Campaign:[hero.id,null]}}}
    assert.equal(state.teams.presets.Campaign[0], hero.id)
    for (const stage of chapter.stages.slice(0, 5)) {
      if (stage.stage === 2) {
        const second = demoHeroes.filter(h => h.rank === 'B'&&h.id!==hero.id)[(seed-1)%4]
        state = reducer(state, { type: 'gacha/record-pulls', payload: { count: 1, introAPlusObtained: false, introSObtained: false, pulls: [{ id: 'intro-2', pullNumber: 2, banner: 'Introduction Banner', heroId: second.id, name: second.name, title: second.title, rank: second.rank, aspect: second.aspect, isNew: true }] } })
        if(strategy === 'switch')hero=second
        state = reducer(state, { type: 'team/set-slot', payload: { presetId: 'Campaign', slotIndex: 0, heroId: hero.id } })
        assert.equal(state.teams.presets.Campaign[0], hero.id)
      }
      const teamIds = restrictFormation(state, state.teams.presets.Campaign)
      assert.equal(teamIds.filter(Boolean).length, 1)
      const derived=deriveOwnedHeroStats(hero,state)
      if(hero.id==='neri')derived.skills={basic:{...getHeroSkillDefinition(hero,'basic'),damageCoefficients:[revised?125:110],status:{id:'Soaked',chance:revised?50:40}},ultimate:{...getHeroSkillDefinition(hero,'ultimate'),damageCoefficients:[revised?110:85],damageBonus:revised?{targetStatus:'Soaked',percent:25}:undefined}}
      if(configuration==='C')for(const item of state.equipment.instances.filter(i=>i.equippedHeroId===hero.id&&i.rarity==='Common')){
        const def=equipmentById[item.definitionId]
        for(const [key,value] of Object.entries(equipmentStats(item)))if(def.slot==='Weapon'?key===def.primary?.toLowerCase():['health','defence'].includes(key))derived[key]=(derived[key]??0)+value*(def.slot==='Weapon'?.25:.15)
      }
      let session = createRosterEncounter({ roster: [derived], teamIds, stage: { ...stage, chapter }, seed })
      if(configuration==='D'&&stage.stage!==5)session=createCombatSession({allies:session.allies.map(u=>({...u,skills:{basic:u.basicSkill,ultimate:u.ultimateSkill}})),waves:session.waves.map(w=>w.map(e=>e.hero.classification==='Regular'?{...e,stats:{...e.stats,health:e.stats.health*.9,defence:e.stats.defence*.9}}:e)),seed})
      let actions = 0
      while (session.status === 'ongoing' && actions < 500) {
        session = advanceCombatSession(session)
        actions++
      }
      const won = session.status === 'victory'
      const remainingHealth = session.battle.units.find(unit => unit.side === 'ally')?.health ?? 0
      if (won) {
        state = reducer(state, { type: 'campaign/clear-stage', payload: { chapter: 1, stage: stage.stage, teamIds, seed } })
        if (stage.stage === 3) {
          state = reducer(state, { type: 'sanctuary/unlock-building', payload: 'forge' })
          state = reducer(state, { type: 'sanctuary/unlock-building', payload: 'hero-hall' })
          const recipe = equipmentRoster.find(d => d.family === 'starter' && d.slot === 'Weapon' && d.primary === hero.primary)
          assert.ok(recipe)
          assert.ok(canAfford(state.resources, craftingCost(recipe, craftingLevel(state))))
          const before = state.equipment.instances.length
          state = reducer(state, { type: 'equipment/craft', payload: { definitionId: recipe.id } })
          assert.equal(state.equipment.instances.length, before + 1)
        }
        if (stage.stage === 4) {
          const before = state.heroes.levels[hero.id]
          while (state.resources.experienceWisp > 0 && state.heroes.levels[hero.id] === before) {
            const next = reducer(state, { type: 'hero/use-experience', payload: { heroId: hero.id, resource: 'experienceWisp' } })
            if (next === state) break
            state = next
          }
        }
        for (const item of state.equipment.instances) {
          if (equipmentById[item.definitionId]?.primary === hero.primary && !item.equippedHeroId) state = reducer(state, { type: 'equipment/equip', payload: { id: item.id, heroId: hero.id } })
        }
      }
      if (won && stage.stage === 3) assert.ok(state.equipment.instances.some(item => item.equippedHeroId === hero.id), 'equipment must be assignable immediately after 1-3')
      rows.push({ configuration, ...summarizeCombat(session), hero: starter.id, deployedHero: hero.id, strategy, seed, stage: stage.stage, won, remainingHealth, actions, level: state.heroes.levels[hero.id], equipment: state.equipment.instances.filter(item => item.equippedHeroId === hero.id).map(item => item.definitionId), resources: state.resources, failedAttempts: Number(!won), blocked: !won })
      if (!won) break
    }
  }
  for (const hero of starters) for (const strategy of ['retain']) for (let stage = 1; stage <= 5; stage++) {
    const attempts = rows.filter(row => row.hero === hero.id && row.strategy === strategy && row.stage === stage)
    const wins = attempts.filter(row => row.won).length
    console.log('TUTORIAL_SUMMARY ' + JSON.stringify({ configuration, hero: hero.id, strategy, stage, attempts: attempts.length, wins, meanHealth: attempts.reduce((sum,row) => sum + row.remainingHealth,0)/(attempts.length || 1), meanActions: attempts.reduce((sum,row) => sum + row.actions,0)/(attempts.length || 1) }))
  }
  console.log('BALANCE_DETAILS ' + JSON.stringify(rows))
  assert.equal(rows.filter(row => row.stage === 1).length, validation?100:50)
  assert.equal(JSON.stringify(demoHeroes),canonical)
  if(validation)for(const stage of [4,5]){const attempts=rows.filter(r=>r.stage===stage);const wins=attempts.filter(r=>r.won);console.log('NERI_VALIDATION '+JSON.stringify({stage,attempts:attempts.length,wins:wins.length,minHealth:wins.length?Math.min(...wins.map(r=>r.remainingHealth)):null,meanActions:attempts.reduce((s,r)=>s+r.actions,0)/Math.max(1,attempts.length)}))}
  // Experimental results are observational, not live acceptance criteria.
})
