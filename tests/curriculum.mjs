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
