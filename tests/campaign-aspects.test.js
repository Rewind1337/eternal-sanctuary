import test from 'node:test'
import assert from 'node:assert/strict'
import {createEncounterWaves} from '../src/game/combat/battleSession.js'
import {campaignChapters} from '../src/playground/data/demoHarbourActivities.js'
test('campaign reserves Hollow and Radiant for four elite encounters',()=>{
 for(const chapter of campaignChapters)for(const stage of chapter.stages){
  const special=[5,10].includes(stage.stage)?({4:'Hollow',5:'Radiant'})[chapter.number]:undefined
  const restricted=createEncounterWaves({...stage,chapter}).flat().filter(e=>['Hollow','Radiant'].includes(e.hero.aspect))
  assert.equal(restricted.length,special?1:0)
  if(special){assert.equal(restricted[0].hero.aspect,special);assert.equal(restricted[0].hero.classification,'Elite')}
 }
})
