const assert=require('node:assert/strict'),fs=require('node:fs')
const {makeApp}=require('./game-harness.cjs')
const app=makeApp(undefined,undefined,null,{legacyStorage:true}),{run}=app
const corpus=['hsk-data','context-data'].map(p=>fs.readFileSync('public/'+p+'.js','utf8'))
const catalogue=run('transferBank()')
assert.equal(new Set(catalogue.map(d=>d.h)).size,catalogue.length)
for(const d of catalogue){
 assert(d.keys.every(k=>k.key&&d.lex[k.w]?.length===3),d.h)
 assert.equal(new Set(d.a).size,2)
 assert.equal(d.t.map(t=>t[0]).join(''),d.h)
 if(d.fresh)assert(!corpus.some(s=>s.includes(d.h.replace(/[。！]$/u,''))),d.h)
}
assert.equal(run('transferBank().filter(d=>transferEligible(d,15)).length'),0)
run(`for(const c of hskCards)if(!c.support)book[cardId(c)]={...c,seen:1}
 for(const l of hskLessons)navigationData.coverage[l.id]={characters:['fixture']}
 renderReview();renderLessonPage(6)`)
assert(run("$('#reviewpage').innerHTML.includes('href=\"#review/reading\"')&&!$('#reviewpage').innerHTML.includes('data-transfer=')"))
assert.equal(run("reviewDrawerKey('#review/reading')"),'reading')
// Shop reading is grouped like due review: priority per sentence from reading history and learned-word state.
{
 run(`renderReview('reading')`)
 const html=run("$('#reviewdrawerpage').innerHTML")
 assert(html.includes('data-reading-group="0"')&&html.includes('data-transfer="0"')&&html.includes('% ưu tiên')&&html.includes('Mức ưu tiên câu đọc'),html.slice(0,300))
 run(`var pri={pool:transferBank().filter(d=>transferEligible(d,Infinity)),now:Date.now()}
  for(const c of hskCards)if(!c.support)book[cardId(c)].nextReviewAt=pri.now+864e5
  pri.a=pri.pool.find(d=>d.h==='我有两个妹妹。');pri.b=pri.pool.find(d=>d.h==='妈妈坐出租车去。')`)
 assert.equal(run("transferPriority(pri.a,{},pri.now)"),60,'unread, no due words')
 assert.equal(run("transferPriority(pri.a,{[pri.a.h]:{at:pri.now-2*864e5,hints:[],correct:true}},pri.now)"),30,'solved alone earlier')
 assert.equal(run("transferPriority(pri.a,{[pri.a.h]:{at:pri.now-1000,hints:['Nghĩa'],correct:true}},pri.now)"),25,'hinted, just read')
 assert.equal(run("transferPriority(pri.a,{[pri.a.h]:{at:pri.now,hints:[],correct:false}},pri.now)"),100,'wrong last time')
 assert.equal(run("book['妹妹'].needsReview=true;transferPriority(pri.a,{},pri.now)"),99,'word marked tricky')
 assert(run("book['妹妹'].needsReview=false;book['妹妹'].nextReviewAt=pri.now-864e5*30;transferPriority(pri.a,{},pri.now)>60"),'due word raises')
 assert.equal(run("transferUrgentWords(pri.a,pri.now).map(k=>k.w).join()"),"妹妹")
 const groups=run(`transferGroups(pri.pool,{[pri.b.h]:{at:pri.now,hints:[],correct:false}},pri.now)`)
 assert(groups[0].error&&groups[0].items.some(d=>d.h==='妈妈坐出租车去。'))
 assert(groups.every(g=>g.items.length<=6)&&groups.slice(0,-1).every(g=>g.items.length===6)&&groups.reduce((n,g)=>n+g.items.length,0)===run('pri.pool.length'))
 assert(groups.slice(1).every((g,i)=>!g.error||groups[i].error)&&groups.filter(g=>!g.error).every((g,i,a)=>!i||a[i-1].priority>=g.priority))
 assert(groups.filter(g=>g.items.length===6).every(g=>new Set(g.items.map(d=>d.id)).size>=4),'groups mix patterns')
 run(`for(const c of hskCards)if(!c.support){book[cardId(c)]={...c,seen:1}}`)
}
assert(run("$('#lessonpage').innerHTML.includes('data-transfer=\"6\"')"))
// The lesson entrance is the last in-lesson activity and stays locked until every earlier one is complete.
{
 const row=()=>{const html=run("$('#lessonpage').innerHTML"),acts=html.slice(html.indexOf('lesson-activities'),html.indexOf('id="lesson-resources"'))
  assert(!html.slice(html.indexOf('id="lesson-resources"')).includes('data-transfer'),'resources keep no duplicate entrance')
  assert.equal(acts.split('Ra phố thử chữ').length-1,1,'single reading title')
  assert(!/class="activity-group">\s*<h3>Ra phố thử chữ/.test(acts))
  assert(acts.lastIndexOf('data-activity=')<acts.indexOf('data-transfer="6"'),'reading row comes after every game')
  return acts.slice(acts.lastIndexOf('<button',acts.indexOf('data-transfer="6"')),acts.indexOf('</button>',acts.indexOf('data-transfer="6"')))}
 run("var keepActivityComplete=activityComplete;activityComplete=(n,k)=>k!=='words';renderLessonPage(6)")
 assert(/disabled/.test(row())&&row().includes('Mở sau khi hoàn thành Ghép thành từ'),row())
 run("activityComplete=()=>true;renderLessonPage(6)")
 assert(!/disabled/.test(row())&&/\d+ câu/.test(row()),row())
 const lessonCopy='Luyện đọc, nghe và ráp câu theo ngữ cảnh.'
 assert(row().includes(lessonCopy),row())
 assert(run(`hskLessons.every(l=>transferActivity(l.id).includes(${JSON.stringify(lessonCopy)}))`),'copy is shared across every lesson')
 run(`var copyPool=transferLessonPool,copyHistory=transferHistory;
  transferHistory=()=>Object.fromEntries(transferLessonPool(6).map(d=>[d.h,{correct:true}]));
  renderLessonPage(6)`)
 assert(row().includes('Đã làm')&&row().includes(lessonCopy)&&!row().includes('disabled'),row())
 run('transferHistory=copyHistory;transferLessonPool=()=>[];renderLessonPage(6)')
 assert(row().includes('Chưa có câu đọc phù hợp với từ đã học')&&row().includes('disabled'),row())
 run('transferLessonPool=copyPool')

 run("activityComplete=keepActivityComplete;renderLessonPage(6)")
}
assert(run('hskLessons.every(l=>transferBank().some(d=>d.fresh&&d.lesson===l.id&&transferEligible(d,l.id)))'))
assert(run('transferBank().every(d=>transferEligible(d,15)===!d.target)'))
assert(run('transferBank().filter(d=>d.h.includes("出租车")).every(d=>transferEligible(d,6)===(!d.target&&d.keys.every(k=>k.at<=6)&&d.a.every(a=>[...a.matchAll(/[\\p{Script=Han}]+/gu)].every(([w])=>hskCards.some(c=>!c.support&&c.h===w&&c.lesson<=6)))))'))
assert(run('transferBank().some(d=>d.h.includes("出租车")&&transferEligible(d,6))&&transferBank().some(d=>d.h.includes("出租车")&&!transferEligible(d,6))'))
assert(run(`delete book['在-8'];!transferEligible(transferBank().find(d=>d.h.includes('电视')),15)`))
assert(run(`delete book['饭店-11'];transferBank().some(d=>d.target==='饭店'&&transferEligible(d,6))`))
run(`const beforeReading=JSON.stringify([book,{...navigationData,reading:undefined}]), bank=transferBank(),key6=transferKey()
 const fam=bank.find(d=>d.h==='我有两个哥哥。')
 transferSave(key6,fam,['Pinyin'],false)`)
assert.equal(run(`transferPlan(bank,transferHistory(key6),'Đọc câu mới')[0].h`),'我有两个妹妹。')
assert(run("transferEvidence(cardFor('哥哥')).includes('Có gợi ý 1')"))
assert(run("transferSave(key6,fam,[],true)&&transferHistory(key6)[fam.h].first.correct===false"))
assert(run("transferPlan(bank,{},'Đoán chữ lạ').every(d=>d.target)"))
assert(run("transferPlan(bank,{},'Đọc ngoài đời').length===3"))
assert(run("transferPlan(bank,{},'Đọc câu mới').every(d=>d.fresh)"))
// Light DOM double exercises the real event handlers, including stale taps.
run(`
function mockNode(){
 return {children:[],slots:{},append(x){this.children.push(x)},replaceChildren(){this.children=[]},
 querySelector(k){return this.slots[k]??=mockNode()},showModal(){this.open=true},focus(){},remove(){},
 close(){this.open=false;this.onclose()},set innerHTML(s){this.html=s;this.children=[];this.slots={}}}
}
document.createElement=mockNode;let panel6
document.body.append=x=>panel6=x;window.removeEventListener=()=>{}
readingExercise=()=>null
openTransfer(4,false,[fam,...readingPool(0,4).filter(d=>d.h!==fam.h).slice(0,2)])
const click6=(parent,label)=>parent.children.find(x=>x.textContent===label).onclick()
const region6=k=>panel6.querySelector('.'+k)
`)
assert(run('panel6.open&&panel6.html.includes(fam.h)'))
run(`click6(region6('tools'),'Gợi ý');click6(region6('tips'),'我')
 if(region6('tips').children.at(-1).children.length!==1)throw Error('unexpected hint controls')
 const submit6=region6('options').children[0].onclick;submit6();submit6()`)
assert.equal(run("transferHistory(key6)[fam.h].attempts"),3)
assert.equal(run("transferHistory(key6)[fam.h].assisted"),2)
run(`click6(region6('feedback'),'Tiếp tục');click6(region6('tools'),'Phân tích')
 region6('options').children[0].onclick();submit6();panel6.close()`)
assert(run("Object.values(transferHistory(key6)).some(v=>v.hints.includes('Phân tích')&&!v.independent&&!v.assisted)"))
assert(run('beforeReading===JSON.stringify([book,{...navigationData,reading:undefined}])'))
run(`readingLevel=2
 const numeric=readingPool(2,Infinity).find(d=>d.accepted?.includes('5'))
 openTransfer(0,false,[numeric])
 const [field,check]=region6('options').children
 field.value=' ！';field.oninput()
 if(!check.disabled)throw Error('blank')
 field.value=' ５。';field.oninput()
 field.onkeydown({key:'Enter',isComposing:true})
 check.onclick();check.onclick();panel6.close()`)
assert(run('transferHistory(key6)[numeric.h].correct&&transferHistory(key6)[numeric.h].attempts===1'))
run(`openTransfer(0,false,[numeric]);region6('options').children[0].value='六'
 region6('options').children[1].onclick();readingLevel=0`)
assert.match(run("region6('feedback').html"),/✕ Sai/);
assert.match(run("region6('feedback').html"),/Đã chọn: .*六.*Đáp án đúng:/);
assert.match(run('panel6.html'),/<footer class="popup-actions">.*class="feedback" role="status"/);
run("panel6.close()");
assert(run('transferHistory(key6)[numeric.h].correct===false'))
assert(run("localStorage.setItem('hanzi-active-player','other');!transferSave(key6,fam,[],true)"))
assert(run("localStorage.removeItem('hanzi-active-player');localStorage.setItem(scoped('reset-epoch'),'new');!transferSave(key6,fam,[],true)"))
console.log('Transfer OK',catalogue.length,'items',catalogue.filter(x=>x.fresh).length,'new strings, 15 lessons, hints, modal, no grade writes, scope/reset')
const other=makeApp(undefined,undefined,null,{legacyStorage:true})
assert(other.run(`let entry=''
 $('#nextstage').insertAdjacentHTML=(where,html)=>entry=html
 renderTransferFinish(true,1);entry===''`))
assert(other.run(`navigationData.coverage[1]={characters:['test']}
 for(const c of hskCards.filter(c=>c.lesson===1))book[cardId(c)]={...c,seen:1}
 renderTransferFinish(false,1);entry===''`))
assert(other.run(`renderTransferFinish(true,1);entry.includes('Ra phố thử chữ')&&entry.includes('data-short')`))
assert(other.run(`const k=transferKey(),item=transferBank().find(d=>d.lesson===1&&d.fresh)
 transferExposure(k,item);transferSave(k,item,[],true,false)
 !transferHistory(k)[item.h].first`))
// Content review 2026-12-18: glossary sense matches the sentence, translation matches 认识.
{
 const bank=run('transferBank()')
 for(const d of bank.filter(d=>d.lesson===11&&d.h.includes('要去')))assert.equal(d.lex['要'][2],'muốn, định làm',d.h)
 assert.equal(bank.find(d=>d.h==='我要三斤苹果。').lex['要'][2],'muốn lấy')
 assert.equal(bank.find(d=>d.h==='你不认识我。').m,'Bạn không quen tôi.')
}
// Content expansion 2026-12-18: every lesson has its own sentences, guesses carry their own clue, menu reports exhaustion.
{
 const bank=run('transferBank()')
 for(let n=1;n<=15;n++)assert(bank.filter(d=>d.lesson===n).length>=6,'lesson '+n+' bank')
 assert(bank.length>=130&&bank.filter(d=>d.mode==='Đoán chữ lạ').length>=9)
 const drug=bank.find(d=>d.h==='我在学校吃药。')
 assert.equal(drug.target,'药');assert(drug.clue.includes('艹')&&drug.keys.some(k=>k.w==='药'&&k.key))
 assert.equal(bank.find(d=>d.h==='您多喝一点儿茶。').keys.find(k=>k.w==='多').key,'多-8')
 assert(bank.filter(d=>!d.fresh&&!d.target).length<=12)
 other.run(`function node6(){return {children:[],slots:{},append(x){this.children.push(x)},replaceChildren(){this.children=[]},
  querySelector(k){return this.slots[k]??=node6()},showModal(){this.open=true},focus(){},remove(){},
  close(){this.open=false;this.onclose?.()},set innerHTML(s){this.html=s;this.children=[];this.slots={}}}}
 document.createElement=node6;var menuPanel;document.body.append=x=>menuPanel=x;window.removeEventListener=()=>{}
 var modeNotes=()=>menuPanel.querySelector(".popup-scroll").children.filter(b=>b.className==='transfer-mode').map(b=>b.textContent+':'+b.children[0].textContent)`)
 other.run(`openTransfer(1,false)`)
 assert(other.run(`modeNotes().length>0&&modeNotes().every(x=>/\\d+ câu chưa đọc$/.test(x))`),other.run('JSON.stringify(modeNotes())'))
 other.run(`menuPanel.close();const readKey=transferKey();for(const d of transferBank().filter(d=>transferEligible(d,1)))transferSave(readKey,d,[],true,true);openTransfer(1,false)`)
 assert(other.run(`modeNotes().length>0&&modeNotes().every(x=>x.endsWith('Đã làm hết, lượt này ôn lại câu cũ'))`),other.run('JSON.stringify(modeNotes())'))
 console.log('Transfer bank',bank.length,'items, every lesson ≥6, guesses with own clues, unread and exhausted notes')
}
// Lesson entrances run one representative per structure, most urgent first; Han text carries lang for the hanzi face.
{
 const run6=run('transferLessonRun(6).map(d=>d.h)'),own=run('transferBank().filter(d=>d.lesson===6&&transferEligible(d,6)).length')
 assert(run6.length===run("new Set(transferLessonPool(6).map(readingShape)).size")&&run6.length<=own&&run6.length>3,run6.length+' vs '+own)
 assert.equal(run('transferZh("饣 gợi ăn, 反 (fǎn)")'),'<span lang="zh-CN">饣</span> gợi ăn, <span lang="zh-CN">反</span> (fǎn)')
}
// Reading history syncs: it lives in navigationData.reading, merges per sentence and migrates the old device-only key once.
{
 const app2=makeApp(undefined,undefined,null,{legacyStorage:true})
 app2.run(`for(const c of hskCards)if(!c.support)book[cardId(c)]={...c,seen:1};for(const l of hskLessons)navigationData.coverage[l.id]={characters:['fixture']}`)
 const k=app2.run('transferKey()')
 assert(k&&app2.run(`var d1=transferBank().find(d=>transferEligible(d,15));transferSave(transferKey(),d1,[],true,true)`))
 assert(app2.run('!!navigationData.reading[d1.h]&&navigationData.reading[d1.h].solved===1'),'saved in navigationData')
 assert.equal(app2.run(`localStorage.getItem(transferKey())`),null,'no device-only copy written')
 // Old local-only history moves into the synced record; newer synced entries are not overwritten.
 app2.run(`var d2=transferBank().filter(d=>transferEligible(d,15))[1];localStorage.setItem(transferKey(),JSON.stringify({[d2.h]:{at:5,hints:[],correct:false},[d1.h]:{at:1,hints:['Nghĩa'],correct:false}}))`)
 assert(app2.run('migrateReadingHistory()'))
 assert(app2.run('navigationData.reading[d2.h].at===5&&navigationData.reading[d1.h].solved===1&&localStorage.getItem(transferKey())===null'),'migration merges and removes the old key')
 // Two devices answering different sentences merge both.
 const vm=require('node:vm'),mergeSave=vm.runInNewContext(fs.readFileSync('public/save-merge.js','utf8')+'\nmergeSave;')
 const N='hanzi-match-navigation-v1',base={[N]:{version:1,coverage:{},sessions:{},unlocked:1}}
 const a={[N]:{...base[N],reading:{'甲':{at:1,hints:[],correct:true}}}},b={[N]:{...base[N],reading:{'乙':{at:2,hints:[],correct:false}}}}
 const m=mergeSave(base,a,b)[N].reading
 assert(m['甲']&&m['乙'],'per-sentence merge keeps both devices')
 console.log('Reading history sync: navigationData record, migration of device-only key, two-device merge')
}
// Pattern exposure is measured: card example sentences, the lesson pattern panel and pattern audio; strongest source wins.
{
 const app3=makeApp(undefined,undefined,null,{legacyStorage:true})
 app3.run(`for(const c of hskCards)if(!c.support)book[cardId(c)]={...c,seen:1};for(const l of hskLessons)navigationData.coverage[l.id]={characters:['fixture']}`)
 const id='6/grammar-2-2'
 assert(app3.run(`patternIdsFor('他坐出租车去超市。').includes('${id}')`))
 assert(app3.run(`!navigationData.patternSeen?.['${id}']`))
 app3.run(`sentencesHTML([['他坐出租车去超市。','tā zuò chūzūchē qù chāoshì','Anh ấy đi taxi đến siêu thị.']])`)
 assert.equal(app3.run(`navigationData.patternSeen['${id}'].via`),'card','visible card sentence counts')
 app3.run(`notePatternSeen(['${id}'],'audio');notePatternSeen(['${id}'],'panel')`)
 assert.equal(app3.run(`navigationData.patternSeen['${id}'].via`),'audio','stronger source kept')
 const tagged=app3.run(`(()=>{const d=transferBank().find(x=>x.id==='${id}'&&transferEligible(x,15)),other=transferBank().find(x=>x.id!=='${id}'&&!navigationData.patternSeen?.[x.id]&&transferEligible(x,15));transferSave(transferKey(),d,[],true,true);transferSave(transferKey(),other,[],true,true);return JSON.stringify([navigationData.reading[d.h].exposure,navigationData.reading[d.h].first.exposure,navigationData.reading[other.h].exposure])})()`)
 assert.equal(tagged,JSON.stringify(['audio','audio','lesson']),'answers record pattern exposure at answer time')
 console.log('Pattern exposure: card, panel and audio sources, strongest kept, answers tagged')
}
{
 const x=makeApp(undefined,undefined,null,{legacyStorage:true}).run
 x(`for(const c of hskCards)if(!c.support)book[cardId(c)]={...c,seen:1}
 for(const l of hskLessons)navigationData.coverage[l.id]={characters:['fixture']}`)
 for(const level of [1,2]){
  const rows=x('readingPool('+level+',Infinity)')
  assert.equal(rows.length,level===1?67:73,rows.map(r=>r.id).join(','))
  assert.equal(new Set(rows.map(r=>r.h)).size,rows.length)
  assert(rows.every(r=>r.t.map(t=>t[0]).join('')===r.h&&r.keys.every(k=>r.lex[k.w].length===3)))
  assert.equal(rows.filter(r=>r.typed).length,level===1?52:56)
  assert(rows.every(r=>r.typed?r.accepted.includes(r.a[0]):new Set(r.a).size===3))
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
  assert(x('transferGroups(readingPool('+level+',Infinity),{}).every(g=>new Set(g.items.map(readingConstruction)).size===g.items.length)'))
  assert.equal(x('readingPool('+level+',1).length'),3)
 }
}
{
 const x=makeApp(undefined,undefined,null,{legacyStorage:true}).run; x("for(const c of hskCards)if(!c.support)book[cardId(c)]={...c,seen:1};for(const l of hskLessons)navigationData.coverage[l.id]={characters:[1]}")
 assert.equal(x('transferLessonPool(9,2,readingPool(2,8)).length'),0)
 assert.equal(x('transferLessonPool(9,1,readingPool(1,8)).length'),0)
 for(const level of [0,1,2]){
  x(`{
   const pool=readingPool(${level},15)
   if(new Set(pool.map(readingConstruction)).size!==pool.length)throw Error('duplicate construction')
   if(!${level}&&(!pool.some(d=>d.h.includes('都不'))||!pool.some(d=>d.h.includes('不都'))))throw Error('lost negation contrast')
   for(let n=1;n<=15;n++){
    const rows=pool.filter(d=>d.lesson===n)
    if(${level}&&new Set(rows.map(readingShape)).size!==rows.length)throw Error("duplicate clause frame "+n)
    const plan=lessonReadingRun(rows,{})
    if(plan.length<3||new Set(plan.map(readingShape)).size!==plan.length)throw Error('repeated structure '+n)
    const history={}
    for(let turn=0;turn<rows.length;turn++){
     if(Object.keys(history).length===rows.length)break
     if(lessonReadingRun(rows,history).some(d=>history[d.h]))throw Error("replayed correct reading")
     for(const d of lessonReadingRun(rows,history))history[d.h]={at:Date.now(),correct:true,hints:[]}
    }
    if(transferReadProgress(rows,history).read!==rows.length)throw Error('unreachable reading '+n)
   }
  }`)
 }
 const exactSenses=x(`(()=>{
  const pool=[...readingPool(1,15),...readingPool(2,15)]
  const mixed=pool.find(d=>d.h.includes('你在哪儿')&&d.h.includes('我在医院工作'))
  const keys=(part,key)=>pool.some(d=>d.h.includes(part)&&d.keys.some(k=>k.key===key))
  return mixed&&keys('买了','了-14')&&keys('生病了','了-12')&&keys('您要喝','要-11')&&keys('哥哥要两杯','要-13')&&
   mixed.keys.some(k=>k.key==='在-7')&&mixed.keys.some(k=>k.key==='在-8')&&
   mixed.t.filter(t=>t[0]==='在').map(t=>readingGloss(mixed,t)[1]).join('/')==='động từ/giới từ'
 })()`)
 assert.equal(exactSenses,true)
 const audit=x(`(()=>{
  const all=[...transferBank(),...readingPool(1,15),...readingPool(2,15)]
  return all.map(d=>{
   const words=d.t.filter(t=>t[1]),html=readingAnalysis(d)
   const frames=d.id.startsWith('reading/')?readingFrames[d.id.split('/')[1]][d.id.split('/')[2]]:null
   const shape=d.t.map(t=>t[1]?'w':' ').join('').trim()
   return {h:d.h,valid:words.every(t=>readingRole(t)&&d.lex[t[0]][1])&&
    (html.match(/data-category=/g)||[]).length===2*words.length&&
    (!frames||frames.replace(/[a-zA-Z]/g,'w')===shape)&&
    (!frames||d.lesson===1||html.includes('data-predicate='))&&
    (!d.t.some((t,i)=>t[4]&&d.t[i-1]?.[2])||html.includes('pattern-clause-divider'))}
  })
 })()`)
 assert.equal(audit.length,274)
 assert.deepEqual(Array.from(audit.filter(r=>!r.valid),r=>r.h),[])
 assert(x("readingPool(2,9).filter(r=>r.lesson===9&&r.id.endsWith('/bài 9')).every(r=>r.lex['在'][1]==='động từ'&&(readingAnalysis(r).match(/pattern-clause-divider/g)||[]).length===3)"))
 assert(x("readingPool(2,14).some(r=>r.lex['给']?.[1]==='giới từ')"))
 const pools=[0,1,2].map(l=>x('readingPool('+l+',Infinity)'))
 assert.deepEqual(pools.map(rows=>rows.length),[102,67,73])
 assert.equal(new Set(pools.flat().map(r=>r.h)).size,pools.flat().length)
 for(let unit=1;unit<=15;unit++){
  const tiers=pools.map(rows=>rows.filter(r=>r.lesson===unit))
  for(const tier of tiers.slice(1)){
   const added=tier.filter(r=>r.id.endsWith('/bài '+unit))
   assert.equal(added.length,1)
   for(const r of added){
    assert(r.keys.every(k=>k.at<=unit)&&r.keys.some(k=>k.at===unit),r.h)
    if(unit>1)assert(r.keys.some(k=>k.at<unit),r.h)
    if(r.typed)assert(r.h.includes(r.a[0]),r.h)
   }
  }
  for(const metric of [r=>r.h.match(/\p{Script=Han}/gu).length,r=>r.keys.length,r=>r.h.split(/[，。！？]/u).filter(Boolean).length]){
   const [easy,medium,hard]=tiers.map(t=>t.reduce((n,r)=>n+metric(r),0)/t.length)
   assert(easy<medium&&medium<hard,[unit,easy,medium,hard].join('/'))
  }
 }
}
const deepReading=makeApp(undefined,'#review/reading',null,{legacyStorage:true})
assert(deepReading.run("$('#reviewdrawerpage').innerHTML.includes('data-difficulty')"))

// Reading-family grouping and legacy SRS use distinct ranked row shapes.
{
 const app=makeApp(undefined,'#review/due',null,{adaptive:false})
 const x=app.run
 assert.equal(x("planDueGroups([cardFor('好'),cardFor('你好')]).flat().length"),2)
 assert(x("planDueGroups([cardFor('好'),cardFor('你好')]).flat().every(c=>!!c.h)"))
}

// Reading progress uses the same per-level scopes as the reader, not the easy pool alone.
{
 const app=makeApp(undefined,undefined,null,{legacyStorage:true}),x=app.run
 x(`
 for(const c of hskCards)if(!c.support)book[cardId(c)]={...c,seen:1}
 for(const l of hskLessons)navigationData.coverage[l.id]={characters:['fixture']}
 activityComplete=()=>true
 const lists7=readingLevels.map((_,i)=>transferLessonPool(4,i)),list7=lists7[0],key7=transferKey()
 const total7=lists7.flat().length
 for(const list of lists7)transferExposure(key7,list[0])
 `)
 assert(x('lists7.every(list=>list.length>0)&&list7.length>3'))
 assert.equal(x('transferActivityState(4).complete'),false)
 assert.equal(x('transferActivityState(4).status'),x('total7+" câu"'))
 assert.deepEqual(Array.from(x('transferActivityState(4).progress.map(p=>p.read)')),[0,0,0],'exposure alone does not count')
 assert.match(x('transferActivity(4)'),/Dễ: 0\/\d+ · Trung bình: 0\/\d+ · Khó: 0\/\d+/)
 x('transferSave(key7,list7[0],[],false,true)')
 assert.equal(x('transferActivityState(4).status'),x('"Đã làm 1/"+total7'))
 const previous=x('JSON.stringify([book,navigationData.coverage])')
 // Update the stable lesson row without replacing the button or page.
 x(`const row7=document.querySelector('#lessonpage .activity-row[data-transfer="4"]')
 const elements7=new Map(['.activity-marker','.activity-meta','.activity-copy small','[data-reading-progress]'].map(k=>[k,row7.querySelector(k)]))
 row7.querySelector=k=>elements7.get(k)
 const origLessonMarkup7=$('#lessonpage').innerHTML
 window.scrollY=326
 refreshTransferActivity(4)`)
 assert.equal(x('row7.dataset.complete'),'false')
 assert.equal(x("elements7.get('.activity-meta').textContent"),x('"Đã làm 1/"+total7'))
 x('for(const d of list7.slice(1))transferSave(key7,d,[],true,true);refreshTransferActivity(4)')
 assert.equal(x('row7.dataset.complete'),'false','finishing easy must not mark the available advanced levels complete')
 x('transferSave(key7,lists7[1][0],["Nghĩa"],false,true);transferSave(key7,lists7[1][0],[],true);refreshTransferActivity(4)')
 assert.deepEqual(Array.from(x('transferActivityState(4).progress.map(p=>p.read)')),[x('list7.length'),1,0],'answer with hint/wrong counts once, retry cannot inflate progress')
 assert.match(x("elements7.get('[data-reading-progress]').textContent"),/Trung bình: 1\/\d+ · Khó: 0\/\d+/)
 x('for(const d of lists7.slice(1).flat())transferSave(key7,d,[],true);refreshTransferActivity(4)')
 assert.equal(x('row7.dataset.complete'),'true')
 assert.equal(x("elements7.get('.activity-marker').textContent"),'✓')
 assert.equal(x("elements7.get('.activity-meta').textContent"),x('"Đã làm "+total7+"/"+total7'))
 assert(x("$('#lessonpage').innerHTML===origLessonMarkup7&&window.scrollY===326"))
 assert.equal(x('JSON.stringify([book,navigationData.coverage])'),previous)
 // Each lesson has its own advanced progress.
 assert.match(x('transferActivity(1)'),/Trung bình: 0\/3 · Khó: 0\/3/)
 assert(x('transferActivityState(15).progress[1].total===readingPool(1,15).filter(d=>d.lesson===15).length'))
 assert(x('transferActivityState(15).progress[2].total===readingPool(2,15).filter(d=>d.lesson===15).length'))
 // All-level progress is shown even when the shop is on a different selected level.
 x('readingLevel=2;renderReview("reading")')
 // Each difficulty tab carries its own read/total count.
 assert.equal((x("$('#reviewdrawerpage').innerHTML").match(/data-difficulty="[0-2]"[^>]*><span>[^<]+<span class="reading-count" data-reading-progress>[0-9]+\/[0-9]+<\/span>/g)||[]).length,3)
 assert.equal(x('transferShopState(true).progress[1].read'),x('transferReadProgress(readingPool(1,Infinity),transferHistory(key7)).read'))
 x('const oldPool7=transferLessonPool;transferLessonPool=()=>[]')
 assert.equal(x('transferActivityState(4).open'),false)
 assert.equal(x('transferActivityState(4).complete'),false)
 x('transferLessonPool=oldPool7')
}
 
// Phase 7: use the actual reader event handlers, including variant navigation.
// The explicit group remains six unique sentences, for both lesson and shop;
// the short chooser stays at most three. No answer or SRS change is fabricated.
{
 const app=makeApp(undefined,undefined,null,{legacyStorage:true}),x=app.run
 x(`
 for(const c of hskCards)if(!c.support)book[cardId(c)]={...c,seen:1}
 for(const l of hskLessons)navigationData.coverage[l.id]={characters:['fixture']}
 activityComplete=()=>true
 const selectExercise=readingExercise
 // Keep deterministic reading-only fixtures for the variant and media checks.
 readingExercise=()=>null
 const bank7=readingPool(0,Infinity),family7=transferBank().filter(d=>d.id==='4/grammar-1-1'&&d.fresh)
 const plan7=[family7[0],...bank7.filter(d=>d.id!==family7[0].id&&d.lesson<=4&&d.fresh).slice(0,4),family7[1]]
 function node7(){return {before(){},children:[],slots:{},append(x){this.children.push(x)},replaceChildren(){this.children=[]},
  querySelector(k){return this.slots[k]??=node7()},querySelectorAll(k){return k==='[data-difficulty]'?this.tabs??=[]:[]},
  showModal(){this.open=true},focus(){},remove(){},setAttribute(){},
  close(){this.open=false;this.onclose?.()},set innerHTML(s){this.html=s;this.children=[];this.slots={};this.tabs=[0,1,2].map(i=>({dataset:{difficulty:String(i)}}))}}}
 document.createElement=node7;let reader7
 document.body.append=n=>reader7=n;window.removeEventListener=()=>{}
 const region7=k=>reader7.querySelector('.'+k)
 const answer7=()=>region7('options').children[0].onclick()
 const action7=label=>region7('feedback').children.find(b=>b.textContent===label)
 const sentence7=()=>reader7.html.match(/class="transfer-text"[^>]*>(.*?)<[/]section>/)?.[1]?.replace(/<small[^>]*>[AB] · <[/]small>|<[^>]+>/g,"")
 const runPlan7=lesson=>{
  openTransfer(lesson,false,plan7)
  const seen=[sentence7()];answer7();action7('Đổi người thân').onclick()
  seen.push(sentence7())
  for(let i=1;i<plan7.length;i++){
   answer7();action7(i===plan7.length-1?'Kết quả':'Tiếp tục').onclick()
   if(i<plan7.length-1)seen.push(sentence7())
  }
  const report=reader7.html
  reader7.close();return {seen,report}
 }
 `)
 for(const lesson of [4,0]){
  const result=x('runPlan7('+lesson+')')
  assert.equal(result.seen.length,6)
  assert.equal(new Set(result.seen).size,6)
  assert.deepEqual([...result.seen].sort(),[...x('plan7.map(d=>d.h)')].sort())
  assert.equal(result.seen[1],x('family7[1].h'))
  assert(result.report.includes('Lịch sử đọc được lưu cùng tiến trình học.')&&!result.report.includes('chỉ lưu trên máy này'))
 }
 // No unrelated sentence can silently displace a frozen priority group.
 x('openTransfer(0,false,plan7.slice(0,5));answer7()')
 assert.equal(x("!!action7('Đổi người thân')"),false)
 x('reader7.close()')
 // Switching levels uses the same varied plan as opening a lesson.
 x('openTransfer(7,false,transferLessonRun(7));reader7.tabs[1].onclick()')
 const mediumLength=x('lessonReadingRun(transferLessonPool(7,1),{}).length')
 assert(mediumLength>=3)
 assert(x('reader7.html').includes('1 / '+mediumLength+' · '),'in-lesson level switch keeps the distinct lesson structures')
 x('reader7.close()')
 x('openTransfer(15,false,transferLessonRun(15));reader7.tabs[1].onclick()')
 assert.equal(x('readingPool(1,15).filter(d=>d.lesson===15).length'),3)
 assert(x('reader7.html').includes('1 / 3 · '),'lesson 15 uses three distinct structures')
 x('reader7.close()')
 // Submit an actual answer in each advanced mode, then close the reader.
 x('openTransfer(7,false,transferLessonRun(7));reader7.tabs[1].onclick()')
 const scoreBefore=x('transferActivityState(7).progress[1].read')
 x(`const answerAdvanced7=()=>{const options=region7('options').children;
   if(options.length===2){options[0].value='wrong';options[1].onclick()}else options[0].onclick()}
  answerAdvanced7();reader7.close()`)
 assert.equal(x('transferActivityState(7).progress[1].read'),scoreBefore+1)
 x('openTransfer(7,false,transferLessonRun(7));reader7.tabs[2].onclick()')
 const hardBefore=x('transferActivityState(7).progress[2].read')
 x('answerAdvanced7();reader7.close()')
 assert.equal(x('transferActivityState(7).progress[2].read'),hardBefore+1)
 // An easy short chooser still caps the run at three, even when substituting a variant.
 x(`readingLevel=0
 const keepPlan7=transferPlan
 transferPlan=()=>plan7.slice(0,3)
 openTransfer(0,true);answer7();action7('Đổi người thân').onclick()`)
 assert(x('reader7.html').includes('2 / 3 · '))
 x("answer7();action7('Tiếp tục').onclick()")
 assert(x('reader7.html').includes('3 / 3 · '))
 x("answer7();action7('Kết quả').onclick();reader7.close();transferPlan=keepPlan7")
 // Real lesson entry: one dialog, one final report, no requeue on skip or error.
 x(`
 readingExercise=selectExercise
 let currentRow,exercise
 readingExercise=(d,...args)=>{currentRow=d;return exercise=selectExercise(d,...args)}
 const walkLesson7=(n,skipFirst=false)=>{
  const counts=transferActivityState(n).progress.map(p=>p.total-p.read)
  const total=counts.reduce((a,b)=>a+b,0)
  openLessonReading(n)
  const dialog=reader7,seen=new Set()
  for(const [level,count] of counts.entries())for(let i=0;i<count;i++){
   if(reader7!==dialog||!dialog.open||!dialog.html.includes('<small>'+readingLevels[level]+' · '))throw Error('wrong level '+level)
   const h=currentRow.h
   if(!h||seen.has(h))throw Error('repeat '+h)
   seen.add(h)
   if(skipFirst&&seen.size===1){
    region7('popup-actions').children.find(b=>b.textContent==='Bỏ qua').onclick()
    continue
   }
   const options=region7('options').children
   if(exercise){
    region7('tools').children.at(-1).onclick()
    const spec=drillSpec(exercise,currentRow)
    if(spec.reply||spec.words){
     for(const w of spec.words||spec.reply.paths[0])options.find(b=>b.textContent===w&&!b.disabled).onclick()
     action7('Kiểm tra').onclick()
    }else if(spec.choices)options[0].onclick()
    else{options[0].value=spec.answer;action7('Kiểm tra').onclick()}
   }else if(options[0].placeholder){options[0].value='錯';options[1].onclick()}
   else options[0].onclick()
   const next=action7(seen.size===total?'Kết quả':'Tiếp tục')
   if(!next)throw Error('unexpected report at '+seen.size)
   next.onclick();next.onclick()
  }
  const ok=dialog.html.includes('Đã trả lời '+(total-Number(skipFirst))+'/'+total+' câu')&&(!skipFirst||dialog.html.includes('Bỏ qua 1'))
  dialog.close()
  return ok
 }
 `)
 assert(x('walkLesson7(15,true)'))
 assert.equal(x('transferActivityState(15).progress[0].read'),x('transferActivityState(15).progress[0].total-1'))
 assert(x('walkLesson7(15)'))
 assert(x('transferActivityState(15).complete'))
 x('for(const d of transferLessonPool(10,1))transferSave(transferKey(),d,[],true,true)')
 assert(x('walkLesson7(10)'),'skip completed middle level')
 // Exercise the shared reader through both entry points and the real media fallback.
 x(`
 readingExercise=()=>null
 const heard7=[]
 var Audio=class{
  constructor(src){this.src=src;this.readyState=4;this.paused=true}
  load(){}
  play(){this.paused=false;heard7.push(this.src);return Promise.resolve()}
  pause(){this.paused=true}
 }
 preloadGameSounds()
 const cueCase7=(lesson,typed,correct,reveal,listening,muted)=>{
  const d=typed?readingPool(1,15).find(r=>r.typed):bank7[0]
  openTransfer(lesson,false,[d])
  if(reveal)region7('tools').children.find(b=>b.textContent==='Phân tích').onclick()
  if(listening)activeSpeech={source:{stop(){heard7.push('stopped')}}}
  heard7.length=0
  progress.sound=!muted
  const buttons=region7('options').children
  if(typed){buttons[0].value=correct?d.a[0]:'錯';buttons[0].oninput()}
  const send=typed?buttons[1]:buttons.find(b=>b.textContent===d.a[correct?0:1])
  send.onclick();send.onclick()
  progress.sound=true
  reader7.close()
  return heard7.slice()
 }
 `)
 for(const lesson of [0,1])for(const typed of [false,true])for(const correct of [false,true]){
  const cue='assets/audio/warm-'+(correct?'place':'wrong')+'.wav?v=1'
  const submit=(reveal,listening,muted=false)=>Array.from(x('cueCase7('+[lesson,typed,correct,reveal,listening,muted].join(',')+')'))
  assert.deepEqual(submit(false,false),[cue])
  assert.deepEqual(submit(false,true),['stopped',cue])
  assert.deepEqual(submit(true,false),[cue])
  assert.deepEqual(submit(false,false,true),[])
 }
 console.log('Phase 7 reader: exact full plans, short cap, level switch, actual progress and synced-history copy PASS')
}

// Result visualization uses the actual answered subset, never awards a viewed solution.
{
 const rows=[{h:'你好。',newText:true,mode:'Tự đọc',correct:true},{h:'我很好。',newText:true,mode:'Tự đọc',correct:false},{h:'谢谢。',newText:false,mode:'Có gợi ý',correct:true},{h:'再见。',newText:false,mode:'Đã xem lời giải',correct:true}];
 const result=run('transferResultHTML('+JSON.stringify(rows)+',5,true)');
 assert.match(result,/Đã trả lời 4\/5 câu · Bỏ qua 1/);
 assert.match(result,/Câu mới chưa gặp/);
 assert.match(result,/Các câu còn lại/);
 assert.match(result,/aria-label="Tự đọc: 1 trên 2 câu đúng"/);
 assert.match(result,/aria-label="Có gợi ý: 1 trên 1 câu đúng"/);
 assert.equal((result.match(/<progress/g)||[]).length,2);
 assert.match(result,/再见。<\/span> · Không tính điểm · Đã xem lời giải/);
 assert.doesNotMatch(result,/再见。<\/span> ✓/);
 const empty=run('transferResultHTML([],3,false)');
 assert.match(empty,/Đã trả lời 0\/3 câu · Bỏ qua 3/);
 assert.match(empty,/Có kết quả chưa lưu/);
 assert.doesNotMatch(empty,/<progress|Câu mới chưa gặp|Các câu còn lại/);
 // Actual dialog report after a revealed answer.
 run("openTransfer(4,false,[fam]);click6(region6('tools'),'Phân tích');region6('options').children[0].onclick()");
 assert.match(run("region6('feedback').html"),/Không tính điểm/);
 run("click6(region6('feedback'),'Kết quả')");
 assert.match(run('panel6.html'),/Đã trả lời 1\/1 câu/);
 assert.match(run('panel6.html'),/Không tính điểm/);
 assert.doesNotMatch(run('panel6.html'),/<progress/);
 run('panel6.close()');
}
console.log('Reading results: actual answered/skipped, fresh/repeated, hinted, revealed and ungraded evidence.');

assert(run(`(()=>{
 const day=864e5,now=20*day
 const a={...pri.a,id:'reading/1/bận'},b={...pri.b,id:'reading/1/bài 3'}
 const v={at:now,hints:[],correct:false},h={[a.h]:v}
 if(readingReviewGroups([a],h,now).length)return false
 const groups=readingReviewGroups([a,b],h,now+day)
 if(groups.length!==1||groups[0].items.length!==1||groups[0].items[0].h!==b.h||groups[0].priority!==99)return false
 if(readingOutcome({...v,hints:['Phân tích']})!=='revealed'||readingOutcome({...v,correct:true,hints:['Nghe']})!=='assisted')return false
 v.correct=true
 return [1,3,7,14].every((days,i)=>{
  v.streak=i+1
  return !readingReviewGroups([a],h,now+day*days-1).length&&readingReviewGroups([a],h,now+day*days).length===1
 })
})()`))
assert(run(`(()=>{
 const pool=readingPool(2,Infinity),a=pool.find(d=>d.id==='reading/2/gọi nước'),b=pool.find(d=>d.id==='reading/2/hỏi nghề')
 const fault=readingError(a,' 茶。')
 if(fault!=='negation'||readingError(a,'咖啡')!=='context'||!readingDialogue(a).includes('B ·'))return false
 const groups=readingReviewGroups([a,b],{[a.h]:{at:1,hints:[],correct:false,fault}},86400001)
 return groups.length===1&&groups[0].items.length===1&&groups[0].items[0].h===b.h
})()`))
const reviewFixture=makeApp(undefined,undefined,null,{legacyStorage:true})
reviewFixture.run('var pri={a:transferBank()[0],b:transferBank()[1]}')
assert(reviewFixture.run(`(()=>{
 const key=transferKey(),now=Date.now(),day=864e5
 const a={...pri.a,id:'reading/1/bận'},b={...pri.b,id:'reading/1/bài 3'}
 const h={[a.h]:{at:now-day,hints:[],correct:false}}
 const alt=readingReviewGroups([a,b],h,now)[0].items[0]
 if(alt.reviewSource!==a.h||!transferWrite(h)||!transferSave(key,alt,[],true,true))return false
 const saved=transferHistory(key)
 if(saved[a.h].correct||saved[a.h].at!==now-day||saved[a.h].retryAfter<now+3*day)return false
 if(readingReviewGroups([a],saved,now+day).length||readingReviewGroups([a],saved,saved[a.h].retryAfter).length!==1)return false
 return readingError({...a,h:'我下午三点上课。',id:'test',typed:false,q:'Hẹn gặp lúc mấy giờ?',a:['9','8']},'8')==='time'
})()`))
const profileTest=makeApp(undefined,undefined,null,{legacyStorage:true})
profileTest.run(`for(const c of hskCards)if(!c.support)book[cardId(c)]={...c,seen:1}
 for(const l of hskLessons)navigationData.coverage[l.id]={characters:['fixture']}
 const pools=[transferBank(),readingPool(1,15),readingPool(2,15)]
 for(const pool of pools)for(const d of pool){
  const goal=readingTarget(d)
  if(!readingLabels[goal]||!pool.some(x=>x.h!==d.h&&readingTarget(x)===goal))throw Error(d.h)
  for(const w of readingContrastsByText.get(d.h)||[])if(d.accepted?.includes(w)||readingError(d,w)!==goal)throw Error(w)
 }
 const row={skill:'context',applicable:true,status:'Chưa đủ dữ liệu'}
 const d=pools[1].find(d=>d.h==='我今天去学校，明天去超市。')
 const id=d.keys.find(k=>k.w==='学校').key
 const before=JSON.stringify(book)
 transferSave(transferKey(),d,['Nghĩa'],true,true,null,[id])
 transferEvidence(hskCards.find(c=>cardId(c)===id),{rows:[row]})
 if(row.readingPractice?.lookedUp!==1||row.readingPractice.solo||JSON.stringify(book)!==before)throw Error('context profile')
 const history=Object.fromEntries(pools[0].slice(0,5).map((d,i)=>[d.h,{correct:i!==0,hints:[],at:i}]))
 if(readingRecommendation(pools,history)!==1)throw Error('advance')
 history[pools[0][1].h].hints=['Nghe']
 if(readingRecommendation(pools,history)!==0)throw Error('support')
`)
profileTest.run(`(()=>{
 const bank=readingLevels.flatMap((_,i)=>readingPool(i,Infinity))
 const key=transferKey(),bookBefore=JSON.stringify(book)
 for(const kind of Object.keys(readingDrills)){
  const rows=bank.filter(d=>drillSpec(kind,d))
  if(!rows.length)throw Error(kind)
  for(const d of rows){
   const spec=drillSpec(kind,d)
   if(!drillCorrect(spec,spec.answer)||drillCorrect(spec,'錯錯')||d.target)throw Error(kind+d.h)
   if(kind==='fill'&&spec.text.replace('＿＿',spec.answer)!==d.h)throw Error('mask')
   if(kind==='order'&&!drillCorrect(spec,spec.words.join('')))throw Error('order')
  }
  const d=rows[0],before=JSON.stringify(transferHistory(key)[d.h])
  if(drillSave('stale',kind,d,true,false)||!drillSave(key,kind,d,true,true))throw Error('save guard')
  const h=transferHistory(key)
  if(!h[drillKey(kind,d)].hints.length||JSON.stringify(h[d.h])!==before)throw Error('reading isolation')
 }
 if(JSON.stringify(book)!==bookBefore)throw Error('SRS mutation')
})()`)
profileTest.run(`(()=>{
 const all=[...transferBank(),...readingPool(1,15),...readingPool(2,15)]
 const short=all.filter(d=>readingShortAnswers.has(d.h))
 if(short.length!==38||all.length!==274)throw Error('short answer coverage')
 for(const d of all){
  if(!readingTarget(d))throw Error('missing target '+d.h)
  if(d.typed&&!readingShortAnswers.has(d.h)&&!readingContrastsByText.has(d.h)&&!readingConfusions[d.id.slice(8)])throw Error('missing typed rule '+d.h)
 }
 for(const d of short){
  const rule=readingShortAnswers.get(d.h),spec=drillSpec('listen',d)
  for(const a of [d.a[0],...rule.accept]){
   if(!readingAccepted(d).includes(a)||shortAnswerFeedback(d,a)||!drillCorrect(spec,' '+a+'。'))throw Error('alias '+d.h+a)
  }
  for(const v of rule.wrong){
   if(drillCorrect(spec,v)||!shortAnswerFeedback(d,v)||readingError(d,v)!==readingTarget(d))throw Error('contrast '+d.h+v)
  }
  if(readingError(d,'無關內容')!=='context'||shortAnswerFeedback(d,'無關內容'))throw Error('unknown')
 }
 const hospital=short.find(d=>d.h.startsWith('你弟弟是大学生'))
 for(const [v,match] of [['医','Chưa đủ'],['医院院','lặp'],['院医','thứ tự'],['医院工作','thêm chữ'],['工作','hành động'],['大学生','sinh viên'],['弟弟','người']]){
  if(!shortAnswerFeedback(hospital,v).includes(match))throw Error(v)
 }
 if(readingError(hospital,'医院院')!=='context'||readingAccepted(hospital).includes('不在医院'))throw Error('false positive')
 const hot=short.find(d=>d.h.includes('热水'))
 if(!readingAccepted(hot).includes('热水')||drillCorrect(drillSpec('fill',hot),'热水'))throw Error('scope')
})()`)
console.log('38 short answers: aliases, distractors, typing, unknown inputs and 274 targets PASS')
profileTest.run(`(()=>{
 const rows=pools.flat().filter(d=>drillSpec('reply',d))
 if(rows.length!==21||replyFrames.size!==21)throw Error('reply coverage')
 for(const d of rows){
  const spec=drillSpec('reply',d),r=spec.reply
  for(const path of r.paths){
   if(path.some(x=>!r.chips.includes(x))||new Set(path).size!==path.length||checkReply(r,path)||!drillCorrect(spec,r.before+path.join('')+r.after))throw Error(d.h)
  }
  if(!checkReply(r,[r.foil])||!checkReply(r,r.paths[0].slice().reverse())||!checkReply(r,[]))throw Error('bad sequence '+d.h)
 }
 const sample=rows.find(d=>d.h==='你想买什么？我想买牛奶。')
 function elem(){return {children:[],slots:{},before(){},append(x){this.children.push(x)},remove(){},setAttribute(){},focus(){},showModal(){},querySelector(k){return this.slots[k]??=elem()},set innerHTML(s){this.html=s;this.children=[];this.slots={}}}}
 document.createElement=elem
 let dialog
 document.body.append=n=>dialog=n
 readingPool=(level)=>level===1?[sample]:[]
 openTransfer(0,false,[sample])
 const region=k=>dialog.querySelector('.'+k)
 if(dialog.html.includes('Luyện thêm'))throw Error('separate entry')
 const choose=w=>region('options').children.find(b=>b.textContent===w).onclick()
 const check=region('feedback').children[0]
 choose('什么');check.onclick()
 if(!region('tips').html.includes('Thử lại')||!check.disabled)throw Error('retry')
 choose('想买');choose('牛奶');check.onclick()
 const v=transferHistory(transferKey())[drillKey('reply',sample)]
 if(transferHistory(transferKey())[sample.h]?.correct!==false)throw Error('shared progress')
 if(!region('feedback').html.includes('Đã sửa đúng')||v.correct||v.fault!=='object'||v.attempts!==1)throw Error('first attempt')
})()`)
console.log('21 replies: two valid paths, wrong chips, order, retry and first attempt PASS')
