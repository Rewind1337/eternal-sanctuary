import test from 'node:test'
import assert from 'node:assert/strict'
import {createPlaygroundScenario} from '../src/game/state/playgroundTools.js'
import {questRows,recordQuestProgress,claimQuest,completionRewards,achievementGoal} from '../src/game/data/quests.js'
const now=Date.UTC(2026,11,21)
test('fresh and demo accounts have five daily and ten weekly objectives',()=>{
 for(const scenario of ['fresh','demo']){
  const s=createPlaygroundScenario(scenario,now)
  assert.equal(questRows(s,'daily',now).length,5)
  assert.equal(questRows(s,'weekly',now).length,10)
 }
 const s=createPlaygroundScenario('fresh',now)
 const rows=questRows(s,'weekly',now)
 assert.equal(rows.find(r=>r.key==='bosses').title,'Win additional campaign stages')
 assert.equal(new Set(rows.filter(r=>r.title.includes('campaign stages')).map(r=>r.goal)).size,rows.filter(r=>r.title.includes('campaign stages')).length)
})
test('unlocking features cannot replace active objectives or duplicate milestone claims',()=>{
 const s=createPlaygroundScenario('fresh',now)
 const next=recordQuestProgress(s,{...s},{type:'campaign/clear-stage'},now)
 const unlocked={...next,playground:{...next.playground,scenario:'demo'}}
 assert.deepEqual(questRows(unlocked,'daily',now),questRows(next,'daily',now))
 assert.deepEqual(questRows(unlocked,'weekly',now),questRows(next,'weekly',now))
 assert.equal(questRows(unlocked,'daily',now+86400000).find(r=>r.key==='equipment').title,'Upgrade or craft equipment')
 assert.equal(questRows(unlocked,'weekly',now+7*86400000).find(r=>r.key==='bosses').title,'Win boss challenges')
 const ready={...next,quests:{...next.quests,daily:{...next.quests.daily,counts:{wins:100,summons:10,training:10,idle:10}}}}
 const reward=completionRewards(ready,'daily',now)[0]
 assert.equal(reward.ready,true)
 const claimed=claimQuest(ready,reward.id,now)
 assert.equal(claimQuest(claimed,reward.id,now),claimed)
 assert.equal(achievementGoal('wins',100)>achievementGoal('wins',99),true)
})

test('malformed objective snapshots cannot grant free completion rewards',()=>{
 const s=createPlaygroundScenario('fresh',now)
 s.quests.daily={key:Math.floor(now/86400000),counts:{},claimed:[],objectives:[]}
 assert.equal(questRows(s,'daily',now).length,5)
 assert.equal(completionRewards(s,'daily',now).some(r=>r.ready),false)
 assert.equal(claimQuest(s,'daily:reward-5',now),s)
})
test('daily reset at UTC midnight preserves weekly progress until Monday',()=>{
 const sunday=Date.UTC(2026,11,27,23,59)
 const s=createPlaygroundScenario('fresh',sunday)
 const next=recordQuestProgress(s,{...s},{type:'campaign/clear-stage'},sunday)
 assert.equal(questRows(next,'daily',sunday)[0].progress,1)
 assert.equal(questRows(next,'daily',sunday+60000)[0].progress,0)
 assert.equal(questRows(next,'weekly',sunday+60000)[0].progress,0)
})
