// FSRS activation: fallback for unmeasured skills, 60-card daily intake, recall answers as FSRS observations, rollback and mixed-device merge.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {makeApp}=require('./game-harness.cjs')
const day=864e5
const app=makeApp(),run=app.run
assert.equal(run('SRS_ACTIVE'),true)
run('var day=864e5')

// Studied cards of lessons 1–8, all with a past legacy appointment and no FSRS history yet.
run(`var now=Date.now(),ids=hskCards.filter(c=>!c.support&&c.lesson<=8).map(cardId)
 for(const c of hskCards.filter(c=>c.lesson<=8))book[cardId(c)]={...c,seen:3,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:now-day}
 for(let n=1;n<=8;n++){lessonState.done[n]={0:true,1:true,2:true};navigationData.coverage[n]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(n,a.key)]))}
 persist();navPersist()`)

// 1. Frozen fallback: memoryLegacyDue 0 or stale never pulls a card earlier than its live appointment.
run(`var probe=book[ids[0]];probe.memoryLegacyDue=0;probe.nextReviewAt=now+5*day;var stale=book[ids[1]];stale.memoryLegacyDue=now-30*day;stale.nextReviewAt=now+9*day`)
assert(run('srsCardStatus(probe,probe,now).due>=now+5*day-1'),'memoryLegacyDue=0 must not make a card due at epoch')
assert(run('srsCardStatus(stale,stale,now).due>=now+9*day-1'),'a stale memoryLegacyDue must not pull a card earlier')
run(`probe.nextReviewAt=now-day;stale.nextReviewAt=now-day;delete probe.memoryLegacyDue;delete stale.memoryLegacyDue`)

// 2. Daily intake cap with open mistakes first.
const total=run('srsCandidateDue(now).length')
assert(total>80,'fixture has more due cards than the daily cap: '+total)
run(`var mistakeId=ids.at(-1);book[mistakeId].needsReview=true;book[mistakeId].memorySrs={face:{base:null,events:[[now-day,'r1',1,'game']]}};book[mistakeId].memoryLegacyDue=now-day`)
const capped=run('JSON.stringify(dueReviewCards().map(cardId))'),cappedIds=JSON.parse(capped)
assert.equal(cappedIds.length,60,'no more than 60 due cards per day')
assert.equal(cappedIds[0],run('mistakeId'),'open mistakes come first')
run('srsAdmit(dueReviewCards().slice(0,50).map(cardId),now)')
assert.equal(run('Object.keys(navigationData.srsDaily.ids).length'),50)
assert.equal(run('dueReviewCards().length'),60,'admitted cards stay; ten more fit today')
run('srsAdmit(dueReviewCards().map(cardId),now)')
assert.equal(run('dueReviewCards().filter(c=>!navigationData.srsDaily.ids[cardId(c)]).length'),0,'nothing new once 60 are admitted')
assert.equal(run('srsCappedCandidates(srsCandidateDue(now+day),now+day).length'),60,'a new day starts a new budget')

// 3. Starting a due turn admits its targets and stores the FSRS deadline as the appointment.
run(`navigationData.srsDaily={day:srsDay(now),ids:{}};const far=book[ids[2]];far.nextReviewAt=now+40*day;far.memoryLegacyDue=now-2*day;far.memorySrs={meaning:{base:null,events:[[now-3*day,'r2',3,'game']]}}`)
run("go('#review/due');startDueTurn()")
assert(run("playSession&&playSession.context.adaptiveSrs&&playSession.context.dueBatch"),'FSRS due turn started')
const admitted=run('Object.keys(navigationData.srsDaily.ids).length')
assert(admitted>0&&admitted<=60,'targets admitted: '+admitted)
assert(run('Object.keys(navigationData.srsDaily.ids).sort().join()===playSession.context.reviewIds.slice().sort().join()'),'fallback charges only actual game targets')
assert(run('playSession.context.reviewIds.length===1||duePracticeCount(playSession)<=DUE_WORK_LIMIT'),'fallback uses the same workload budget')
assert(run(`hskCards.filter(c=>!c.radical&&characterPath([c]).tasks.some(t=>!playableAssemblyTask(t))).length>0`),'fixture includes prohibited stroke tasks')
assert(run(`hskCards.filter(c=>!c.radical&&[...c.h].length===1).every(c=>srsCardSkills(c).includes('assembly')===characterPath([c]).tasks.some(playableAssemblyTask))`),'scheduler and assembly game agree for the whole catalogue')
assert(run(`srsCandidatePlan(hskCards.filter(c=>!c.radical&&characterPath([c]).tasks.some(t=>!playableAssemblyTask(t))).map(card=>({id:cardId(card),card,rows:srsCardSkills(card).map(skill=>({skill}))}))).activities.filter(a=>a.key==='assembly').every(a=>a.pool.every(playableAssemblyTask))`),'no forbidden assembly task in adaptive plan')
assert(run('Object.keys(navigationData.srsDaily.ids).every(id=>!book[id]||book[id].nextReviewAt<=now+60000||srsCardStatus(book[id],book[id],now).due>now)'),'admitted due cards carry their FSRS deadline')

// 4. Recall answers are FSRS observations of the tested skill; reading is not modeled.
const card=JSON.parse(run(`JSON.stringify(book[ids.find(id=>[...book[id].h].length===1&&!book[id].radical)])`))
run(`var r=${JSON.stringify(card)};r.nextReviewAt=now-day`)
assert.equal(run("applyFsrsDueGrade(r,true,'due-screen-1',now,0,{modality:'glyph-to-meaning',question:{}})"),true)
assert(run("!!r.memorySrs?.meaning&&srsFold(r.memorySrs.meaning)!==null"),'meaning recall recorded in FSRS history')
assert(run('r.nextReviewAt<=now&&srsCardStatus(r,r,now).dueSkills.includes("face")&&!srsCardStatus(r,r,now).dueSkills.includes("meaning")'),'only the assessed skill moves forward; unknown due skills stay due')
assert.equal(run("r.recallSession"),'due-screen-1')
run(`var w=${JSON.stringify(card)};w.nextReviewAt=now-day`)
assert.equal(run("applyFsrsDueGrade(w,false,'due-screen-2',now,0,{modality:'meaning-to-glyph',question:{ordered:false}})"),true)
assert(run(`w.wrong===${(card.wrong||0)+1}&&w.recallForgottenAt===now&&!!w.memorySrs.face`),'forgotten recall records a face lapse')
// A saved legacy reading question commits reading evidence without moving any core skill.
run(`var rd=${JSON.stringify(card)};rd.nextReviewAt=now-day`)
assert.equal(run("applyFsrsDueGrade(rd,true,'due-screen-3',now,0,{modality:'glyph-to-reading',question:{}})"),true,'reading answer grades the card')
assert(run("rd.recallSession==='due-screen-3'&&!!rd.memorySrs?.reading&&rd.nextReviewAt===srsCardStatus(rd,rd,now).due"),'reading pass is saved and follows the FSRS appointment')
run(`var fresh=${JSON.stringify(card)};delete fresh.memorySrs;delete fresh.memoryLegacyDue;fresh.nextReviewAt=now-day`)
assert.equal(run("applyFsrsDueGrade(fresh,true,'due-screen-4',now,0,{modality:'glyph-to-reading',question:{}})"),true)
assert(run('fresh.nextReviewAt<=now&&srsCardStatus(fresh,fresh,now).risk===null'),'a reading pass does not postpone unmeasured core skills')
assert.equal(run("recallFsrsSkill({modality:'meaning-to-glyph',question:{ordered:true}})"),'composition')

// A true repair flag must remain visible even after all skills have measured history.
run(`var repairCard=hskCards.find(c=>!c.radical&&srsCardSkills(c).includes('assembly')),repairItem={...repairCard,seen:1,tier:0,nextReviewAt:now-day,upgradeTimes:[]};
 for(const skill of srsCardSkills(repairCard))srsRecordItem(repairItem,skill,[now,'repair-'+skill,3,'game'],repairItem.nextReviewAt);
 repairItem.assemblyRetry=true`)
assert(run('srsHasMistake(repairItem,repairCard)'),'open repair remains in Chữ hay nhầm after all skills measured')
run('repairItem.assemblyRetry=false')
assert(!run('srsHasMistake(repairItem,repairCard)'),'resolved repair no longer flagged')
run(`var invalidCard=hskCards.find(c=>!c.radical&&[...c.h].length===1&&characterPath([c]).tasks.some(t=>!playableAssemblyTask(t))),invalidItem={...invalidCard,seen:1,tier:0,nextReviewAt:now-day,upgradeTimes:[],assemblyRetry:true}`)
assert(run("applyFsrsDueGrade(invalidItem,true,'old-invalid-repair',now,0,{modality:'glyph-to-meaning',question:{}})"),'old impossible repair flag must not block a valid recall grade')
// 5. Rollback: the legacy scheduler reads FSRS-written cards without errors and with finite appointments.
app.run('persist();navPersist()')
const legacyApp=makeApp(app.storage,'#review/due',null,{adaptive:false})
assert.equal(legacyApp.run('SRS_ACTIVE'),false)
assert(legacyApp.run('Object.values(book).every(i=>!i.seen||Number.isFinite(i.nextReviewAt))'),'all appointments finite after rollback')
assert(legacyApp.run('Array.isArray(dueReviewCards())&&pendingDueGroups().every(g=>g.length<=REVIEW_BOARD_LIMIT)'),'legacy due planning works on FSRS data')

// 6. Mixed devices: a legacy write and an FSRS write to the same card merge without losing FSRS history.
const mergeSave=vm.runInNewContext(fs.readFileSync('public/save-merge.js','utf8')+'\nmergeSave;')
const K='hanzi-garden-v1',id=card.senseId||card.h
const base={[K]:{[id]:card}}
const legacyWrite={[K]:{[id]:{...card,tier:2,nextReviewAt:card.nextReviewAt+3*day}}}
const fsrsWrite={[K]:{[id]:JSON.parse(run('JSON.stringify(r)'))}}
const merged=mergeSave(base,legacyWrite,fsrsWrite)[K][id]
assert(merged.memorySrs?.meaning,'FSRS history survives a concurrent legacy write')
assert(Number.isFinite(merged.nextReviewAt))
// Date rollover merge: only today's IDs count, equal days combine distinct admissions.
const nav='hanzi-match-navigation-v1',ledger=(day,ids)=>({[nav]:{srsDaily:{day,ids:Object.fromEntries(ids.map(id=>[id,1]))}}});
for(const [left,right] of [[ledger('2026-9-30',['yesterday']),ledger('2026-10-1',['today'])],[ledger('2026-12-9',['yesterday']),ledger('2026-12-10',['today'])]]){
 const base=ledger('2026-9-29',['base']);
 for(const [a,b] of [[left,right],[right,left]])assert.equal(JSON.stringify(mergeSave(base,a,b)[nav].srsDaily),JSON.stringify(right[nav].srsDaily),'rollover must not union past admissions');
}
const a=ledger('2026-12-10',['a','b']),b=ledger('2026-12-10',['b','c']);
assert.equal(JSON.stringify(mergeSave({},a,b)[nav].srsDaily.ids),JSON.stringify({a:1,b:1,c:1}),'same day unions actual IDs once');
console.log('SRS activation OK: fallback, 60/day intake, admission, recall → FSRS, rollback and mixed-device merge')
