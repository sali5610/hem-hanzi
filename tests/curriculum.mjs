import assert from 'node:assert/strict'
import {baseline,compile} from '../scripts/curriculum.mjs'

const base=baseline()
const original=JSON.stringify(base)
const keys=new Set(base.cards.map(c=>c.senseId||c.h))
assert.deepEqual(base.lessons.map(l=>l.id),Array.from({length:15},(_,i)=>i+1))
assert.equal(base.cards.length,653)
assert.equal(keys.size,641)
const q={prompt:'Chọn âm',answer:'mā mi',options:['mā mi','mà mi']}
const card={senseId:'fixture-ma',h:'妈咪',traditional:'媽咪',p:'mā mi',m:'mẹ',kind:'word',
  category:'people',pos:'Danh từ',example:'妈咪！',translation:'Mẹ ơi!',mnemonic:'Gọi mẹ',
  audio:'fixture.mp3',image:'fixture.webp',review:{
    recognition:{prompt:'妈咪',answer:'mẹ',options:['mẹ','ba']},pinyin:q,
    context:{prompt:'Gọi mẹ',answer:'妈咪',options:['妈咪','爸']}}}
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
for (const [edit,error] of [
  [l=>l.number=2,/order/],
  [l=>l.cards[0].senseId='你好',/duplicate/],
  [l=>l.cards.push({...card,senseId:'other'}),/duplicate/],
  [l=>delete l.cards[0].review.context,/context/],
  [l=>l.cards[0].review.pinyin.options.push('bā'),/tones/],
  [l=>l.cards[0].category='red',/category/],
  [l=>l.cards[0].image='',/image/],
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
