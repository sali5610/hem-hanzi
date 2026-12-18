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
assert(run("$('#reviewpage').innerHTML.includes('data-transfer=\"0\"')"))
assert(run("$('#lessonpage').innerHTML.includes('data-transfer=\"6\"')"))
// The lesson entrance is the last in-lesson activity and stays locked until every earlier one is complete.
{
 const row=()=>{const html=run("$('#lessonpage').innerHTML"),acts=html.slice(html.indexOf('lesson-activities'),html.indexOf('id="lesson-resources"'))
  assert(!html.slice(html.indexOf('id="lesson-resources"')).includes('data-transfer'),'resources keep no duplicate entrance')
  assert(acts.lastIndexOf('data-activity=')<acts.indexOf('data-transfer="6"'),'reading row comes after every game')
  return acts.slice(acts.lastIndexOf('<button',acts.indexOf('data-transfer="6"')),acts.indexOf('</button>',acts.indexOf('data-transfer="6"')))}
 run("var keepActivityComplete=activityComplete;activityComplete=(n,k)=>k!=='words';renderLessonPage(6)")
 assert(/disabled/.test(row())&&row().includes('Mở sau khi hoàn thành Ghép thành từ'),row())
 run("activityComplete=()=>true;renderLessonPage(6)")
 assert(!/disabled/.test(row())&&/\d+ câu/.test(row()),row())
 run("activityComplete=keepActivityComplete;renderLessonPage(6)")
}
assert(run('hskLessons.every(l=>transferBank().some(d=>d.fresh&&d.lesson===l.id&&transferEligible(d,l.id)))'))
assert(run('transferBank().every(d=>transferEligible(d,15)===!d.target)'))
assert(run('transferBank().filter(d=>d.h.includes("出租车")).every(d=>!transferEligible(d,6)||d.target)'))
assert(run(`delete book['在-8'];!transferEligible(transferBank().find(d=>d.h.includes('电视')),15)`))
assert(run(`delete book['饭店-11'];transferBank().some(d=>d.target==='饭店'&&transferEligible(d,6))`))
run(`const beforeReading=JSON.stringify([book,navigationData]), bank=transferBank(),key6=transferKey()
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
openTransfer(4,true)
const click6=(parent,label)=>parent.children.find(x=>x.textContent===label).onclick()
const region6=k=>panel6.querySelector('.'+k)
`)
assert(run('panel6.open&&panel6.html.includes("我有两个妹妹。")'))
run(`click6(region6('tools'),'Gợi ý');click6(region6('tips'),'我')
 click6(region6('tips').children.at(-1),'Pinyin')
 const submit6=region6('options').children[0].onclick;submit6();submit6()`)
assert.equal(run("transferHistory(key6)['我有两个妹妹。'].attempts"),1)
assert.equal(run("transferHistory(key6)['我有两个妹妹。'].assisted"),1)
run(`click6(region6('feedback'),'Tiếp tục');click6(region6('tools'),'Phân tích')
 region6('options').children[0].onclick();submit6();panel6.close()`)
assert(run("Object.values(transferHistory(key6)).some(v=>v.hints.includes('Phân tích')&&!v.independent&&!v.assisted)"))
assert(run('beforeReading===JSON.stringify([book,navigationData])'))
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
assert(other.run(`renderTransferFinish(true,1);entry.includes('Thử đọc câu mới')&&entry.includes('data-short')`))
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
