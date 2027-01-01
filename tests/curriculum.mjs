import assert from 'node:assert/strict'
import {baseline,compile} from '../scripts/curriculum.mjs'

const base=baseline()
const original=JSON.stringify(base)
const keys=new Set(base.cards.map(c=>c.senseId||c.h))
assert.deepEqual(base.lessons.map(l=>l.id),Array.from({length:15},(_,i)=>i+1))
assert.equal(base.cards.length,653)
assert.equal(keys.size,641)
const q={prompt:'Chọn âm',answer:'mā mi',options:['mā mi','mà mi','má mi','mǎ mi']}
const card={senseId:'fixture-ma',h:'妈咪',traditional:'媽咪',p:'mā mi',m:'mẹ',kind:'word',
  category:'people',pos:'Danh từ',compoundExplanation:'妈 chỉ mẹ, 咪 ghi âm trong cách gọi thân mật.',example:'妈咪！',translation:'Mẹ ơi!',mnemonic:'Gọi mẹ',
  audio:'assets/curriculum/hsk2/fixture.mp3',image:'assets/curriculum/hsk2/fixture.webp',review:{
    recognition:{prompt:'妈咪',answer:'mẹ',options:['mẹ','ba','chị','anh']},pinyin:q,
    context:{prompt:'Gọi mẹ',answer:'妈咪',options:['妈咪','爸爸','哥哥','姐姐']}}}
const task=(text,tokens,structure)=>({text,tokens,structure,keys:['fixture-ma'],pinyin:'mā mi',translation:'Mẹ!'})
const lesson={number:1,name:'Mẫu',title:'妈咪',pinyin:'mā mi',pages:'1',pdfPages:'1',cards:[card],
  targets:['fixture-ma','你好'],practice:{
    easy:[task('妈咪！',['fixture-ma'],'vocative')],
    medium:[{...task('妈咪，你好！',['fixture-ma','你好'],'greeting'),keys:['你好'],pinyin:'Mā mi, nǐ hǎo!',translation:'Chào mẹ!'}],
    hard:[{...task('我很想妈咪。',['我','很','想','fixture-ma'],'subject + degree + verb + object'),pinyin:'Wǒ hěn xiǎng mā mi.',translation:'Con nhớ mẹ lắm.'}]}}
const pack={version:1,course:'hsk2',source:'Unit test only',lessons:[lesson]}
const run=p=>compile(p,base,()=>{})
const result=run([pack])
assert.equal(result.cards.length,1)
assert.equal(result.cards[0].bg,'#f4b6c3')
assert.equal(result.lessons[0].id,'hsk2/1')
assert.deepEqual(run([pack]),result)
assert.throws(()=>compile([pack],base),/ENOENT/)
const next=structuredClone(pack)
next.course='hsk3'
next.lessons[0].cards=[]
for(const t of Object.values(next.lessons[0].practice)) {
  t[0].tokens.push('吗')
  t[0].text+='吗'
}
assert.equal(run([pack,next]).cards.length,1)
const shared=structuredClone(pack);shared.sharedAssets=['assets/mandarin/existing.mp3'];shared.lessons[0].cards[0].audio=shared.sharedAssets[0];assert.equal(run([shared]).cards[0].audio,shared.sharedAssets[0]);
for (const [edit,error] of [
  [l=>l.number=2,/order/],
  [l=>l.cards[0].senseId='你好',/duplicate/],
  [l=>l.cards.push({...card,senseId:'other'}),/duplicate/],
  [l=>delete l.cards[0].review.context,/context/],
  [l=>l.cards[0].review.pinyin.options.push('bā'),/tones/],
  [l=>l.cards[0].review.context.options=['妈咪','爸','哥','姐'],/unique length/],
  [l=>l.cards[0].review.context.options[1]='爸爸!',/Hanzi choices/],
  [l=>l.cards[0].review.recognition.options[1]='ba; bố',/short gloss/],
  [l=>l.cards[0].review.recognition.options[1]='người thân trong nhà',/isolated long/],
  [l=>l.cards[0].review.recognition.options=['mẹ','người chị cả','người anh cả','người em út'],/isolated short/],
  [l=>l.cards[0].review.recognition.options[1]='MẸ',/duplicate visible/],
  [l=>l.cards[0].review.pinyin.options[1]='mà  mi',/whitespace/],
  [l=>l.cards[0].category='red',/category/],
  [l=>l.cards[0].image='',/image/],
  [l=>l.cards[0].image='assets/hsk/new.webp',/asset namespace/],
  [l=>l.cards[0].audio='assets/curriculum/hsk3/future.mp3',/asset namespace/],
  [l=>l.cards[0].audio='',/audio/],
  [l=>l.targets.push('future'),/unknown/],
  [l=>l.practice.medium[0].tokens.push('future'),/unknown token/],
  [l=>l.practice.medium[0].structure='vocative',/repeated/],
  [l=>delete l.practice.hard,/hard/],
  [l=>l.practice.medium[0].keys=['fixture-ma'],/coverage/]
]) {
  const candidate=structuredClone(pack)
  edit(candidate.lessons[0])
  assert.throws(()=>run([candidate]),error)
}
assert.equal(JSON.stringify(base),original)
console.log('Curriculum regression OK: HSK1 baseline, reuse, HSK2/3, invalid imports')

import {readdirSync,readFileSync} from 'node:fs'
const directory=new URL('../curriculum/',import.meta.url)
const files=readdirSync(directory).filter(f=>f.endsWith('.json')).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
const packs=files.map(f=>{
  const pack=JSON.parse(readFileSync(new URL(f,directory),'utf8'))
  assert.equal(f,pack.course+'.json')
  return pack
})
const output=compile(packs,base)
console.log(files.length,'extension packs,',output.lessons.length,'lessons,',output.cards.length,'new cards')

import {renderCatalogue} from '../scripts/curriculum.mjs'
const read=name=>readFileSync(new URL('../public/'+name+'.js',import.meta.url),'utf8')
const nav=read('navigation'), app=read('app')
function section(text,start,end){
 const i=text.indexOf(start),j=text.indexOf(end,i+1)
 assert(i>=0 && j>i,start)
 return text.slice(i,j)
}
const compiled=run([pack,next])
const source=renderCatalogue(read('hsk-data'),compiled)
assert.equal(renderCatalogue(source,compiled),source)
const runtime=new Function(source+'\n'+[
 'const recordedMandarin=new Set(),wordsWithPrerequisites=x=>x;',
 section(nav,'function poolFor(','function lessonContext('),
 section(nav,'function curriculumReadings(','function transferBank('),
 section(app,'const courseAudio=','function recordingBuffer('),
 'return {hskLessons,hskCards,curriculumRuntime,practisedIn,poolFor,curriculumReadings,recordingURL,recordingKey}'
].join('\n'))()
const r=runtime.curriculumRuntime
assert.deepEqual(runtime.hskLessons.slice(0,15),base.lessons)
assert.deepEqual(runtime.hskCards.slice(0,653),base.cards)
assert.equal(r.slot('hsk1/1'),1)
assert.equal(r.slot('hsk2/1'),16)
assert.equal(r.key(17),'hsk3/1')
assert.equal(r.slot('hsk4/1'),undefined)
const added=r.card('fixture-ma')
assert.equal(runtime.recordingURL(runtime.recordingKey(added)),card.audio)
assert.equal(r.review('fixture-ma','pinyin').answer,card.p)
assert(!runtime.practisedIn(added,[1]))
for(const id of [16,17]){
 const pool=runtime.poolFor('words',{type:'lesson',ids:[id]})
 assert.deepEqual(pool,[r.card('你好'),added])
 assert(runtime.practisedIn(r.card('你好'),[id]))
 for(let level=0;level<3;level++){
  const rows=runtime.curriculumReadings(level).filter(x=>x.lesson===id)
  assert.equal(rows.length,1)
  const row=rows[0]
  assert.equal(row.t.map(t=>t[0]).join(''),row.h)
  assert.equal(new Set(row.a).size,2)
  assert(row.keys.every(k=>k.at<=id))
 }
}
assert.equal(runtime.hskCards.length,654)
console.log('Runtime catalogue, word pools, audio lookup and three reading levels OK')

import harness from './game-harness.cjs'
const {run:execute}=harness.makeApp(undefined,'#learn',null,{catalogueSource:source})
execute('renderLearn()')
const courseMenu=execute("$('#learnpage').innerHTML").match(/<select aria-label="Chọn cấp HSK">.*?<\/select>/)?.[0]
assert.match(courseMenu,/<option value="hsk1" selected>HSK 1<\/option>/)
assert.match(courseMenu,/<option value="hsk2" disabled>HSK 2<\/option>/)
assert(execute(`$('#learnpage').innerHTML.includes('href="#lesson/16"')`))
for(const id of [16,17]){
 execute('renderLessonPage('+id+')')
 assert(execute(`$('#lessonpage').innerHTML.includes('Mẫu')`))
 assert(execute(`poolFor('words',lessonContext(${id})).some(c=>cardId(c)==='fixture-ma')`))
}
assert(execute("cardSentenceIndex.get('fixture-ma').length>=3"))
console.log('Game harness: street, both extension lessons, word pool and sentence index OK')
execute("for(const k of ['fixture-ma','你好','我','很','想','吗'])book[k]={seen:1};lessonState.done[16]={words:true};lessonState.done[17]={words:true}")
for(const level of [0,1,2]){
 assert(execute('transferLessonPool(16,'+level+').some(d=>d.lesson===16&&d.courseShape)'))
 assert(!execute('readingPool('+level+',15).some(d=>d.courseShape)'))
}
console.log('Reading eligibility and cross-course isolation OK')

import {courseReview,embed} from '../scripts/course-review.mjs'
import {legacyIdentityRegistry} from '../public/storage-legacy-registry.mjs'
import {legacyToRecords,recordsToLegacy} from '../public/storage-model-v2.mjs'
const {rows,descriptors}=courseReview(compiled.cards)
assert.equal(rows.length,1)
assert.throws(()=>courseReview([{...added,senseId:'你好'}]),/reserved/)
assert.throws(()=>courseReview([{...added,senseId:'radical-木'}]),/reserved/)
const moduleSource=embed(read('active-recall'),'COURSE_RECALL',rows)
const {recallEngine:engine}=await import('data:text/javascript;base64,'+Buffer.from(moduleSource).toString('base64'))
const registry=legacyIdentityRegistry(descriptors)
const legacy=legacyIdentityRegistry([])
for(const [id,key] of legacy.aliases)assert.equal(registry.resolve(id),legacy.resolve(id),key)
assert.equal(registry.resolve(added.senseId,added),'hh:word:fixture-ma')
const sameGlyph={...added,senseId:'fixture-other'}
const second=legacyIdentityRegistry([...descriptors,[sameGlyph.senseId,sameGlyph.h,sameGlyph.kind]])
assert.notEqual(second.resolve(sameGlyph.senseId),second.resolve(added.senseId))
for(const modality of ['meaning-to-glyph','glyph-to-meaning','glyph-to-reading']){
 const opts={sessionId:'s',questionId:'q',modality,rng:()=>0.25}
 const question=engine.makeDueQuestion(added,opts)
 assert(question,modality)
 assert(engine.validateFrozenQuestion(added,JSON.parse(JSON.stringify(question))))
 assert(!engine.validateFrozenQuestion(sameGlyph,question))
 assert(!engine.validateFrozenQuestion(added,{...question,answer:['bad']}))
}
execute('smartReviewRuntime={engine:{}}')
for(const skill of ['reading','context']){
 const question=execute("srsSupplementalQuestion(curriculumRuntime.card('fixture-ma'),'"+skill+"')")
 const expected=card.review[skill==='reading'?'pinyin':skill]
 assert.equal(question.answer,expected.answer)
 assert.equal(question.prompt,expected.prompt)
 assert(!execute("srsSupplementalQuestion({...curriculumRuntime.card('fixture-ma'),m:'changed'},'"+skill+"')"))
}
const history=execute("JSON.stringify(srsObserve(null,[1700000000000,'first',3,'reading-choice'],true))")
const save={'hanzi-garden-v1':{'你好':{h:'你好',kind:'word',memorySrs:{face:JSON.parse(history)}},
 [added.senseId]:{h:added.h,kind:added.kind,memorySrs:{reading:JSON.parse(history)}}},
 'hanzi-match-hsk-v1':{current:17,selected:[1,16,17]},
 'hanzi-match-navigation-v1':{sessions:{'lesson-17':{context:{lesson:17,ids:[17]},index:1,page:2}},coverage:{16:{words:[added.senseId]}}}}
const bundle=legacyToRecords(save,registry)
assert(bundle.records.some(x=>x.kind==='review-event'&&x.cardId===registry.resolve(added.senseId)))
const restored=recordsToLegacy(JSON.parse(JSON.stringify(bundle))).save
assert.deepEqual(restored,save)
const prediction=h=>execute('JSON.stringify(srsPrediction('+JSON.stringify(h)+',1700000005000))')
assert.equal(prediction(restored['hanzi-garden-v1'][added.senseId].memorySrs.reading),prediction(JSON.parse(history)))
console.log('Course recall, supplemental skills, FSRS and storage V2 round-trip OK')
const reloaded=harness.makeApp(undefined,'#learn',null,{catalogueSource:source}).run
const restoredBook=restored['hanzi-garden-v1']
reloaded('Object.assign(book,'+JSON.stringify(restoredBook)+')')
const afterReload=reloaded(`JSON.stringify(srsPrediction(book['fixture-ma'].memorySrs.reading,1700000005000))`)
assert.equal(afterReload,prediction(JSON.parse(history)))
assert.equal(reloaded(`srsUniqueEntries([16,17].map(n=>{
 const card=poolFor('words',lessonContext(n)).find(c=>cardId(c)==='fixture-ma')
 return {card,id:cardId(card),item:book[cardId(card)]}
})).length`),1)
assert.throws(()=>courseReview([{...added,review:{...added.review,context:{...added.review.context,answer:'爸'}}}]),/context/)
console.log('Fresh runtime: shared FSRS history and single due entry across courses OK')

const noteHTML=execute("compoundNotesHTML('妈咪',curriculumRuntime.card('fixture-ma'))")
assert(noteHTML.includes(card.compoundExplanation)&&noteHTML.includes(card.mnemonic))
assert(execute("compoundNotesHTML('妈咪',{courseKey:'hsk2/1',compoundExplanation:'<test>',mnemonic:'demo'})").includes('&lt;test&gt;'))
assert(execute("conciseOriginHTML('好',characterReview('好'),{h:'好',courseKey:'hsk2/1',mnemonic:'fixture-special-tip'},[])").includes('fixture-special-tip'))

// Exercise the same reveal lifecycle on a compiled extension card.
import checkReveal from './choice-reveal.cjs'
assert.equal(execute("recordingKey(curriculumRuntime.card('fixture-ma'))"),'course/fixture-ma')
checkReveal(execute,"curriculumRuntime.card('fixture-ma')")
