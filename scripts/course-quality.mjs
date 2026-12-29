import {readFileSync,realpathSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,relative,extname} from 'node:path'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import harness from '../tests/game-harness.cjs'
import {renderCatalogue} from './curriculum.mjs'

const publicDir=fileURLToPath(new URL('../public/',import.meta.url))
const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu,'')
const blank=s=>typeof s!=='string'||!s.trim()||/^(?:todo|tbd|placeholder|chưa cập nhật|\.\.\.|…|\?+)$/iu.test(s.trim())
const hash=b=>createHash('sha256').update(b).digest('hex')
function media(file,kind,root,deep){
 const path=realpathSync(resolve(root,file))
 if(relative(realpathSync(root),path).startsWith('..'))throw Error('outside public')
 const b=readFileSync(path),ext=extname(file).slice(1).toLowerCase()
 const tag=(i,s)=>b.toString('ascii',i,i+s.length)===s
 const valid={png:b.subarray(0,8).toString('hex')==='89504e470d0a1a0a'&&tag(12,'IHDR'),
  webp:tag(0,'RIFF')&&tag(8,'WEBP'),jpg:b[0]===255&&b[1]===216&&b[2]===255,
  wav:tag(0,'RIFF')&&tag(8,'WAVE'),ogg:tag(0,'OggS'),mp3:tag(0,'ID3')||(b[0]===255&&(b[1]&224)===224),
  m4a:tag(4,'ftyp'),avif:tag(4,'ftyp')&&tag(8,'avi')}
 if(b.length<24||!valid[ext==='jpeg'?'jpg':ext])throw Error('invalid '+ext+' header')
 if(deep){
  const audio=kind==='audio'
  const result=spawnSync('ffmpeg',['-nostdin','-v','error','-xerror','-protocol_whitelist','file','-i',path,
   '-map',audio?'0:a:0':'0:v:0',...(audio?['-ac','1','-ar','8000','-f','s16le']:['-frames:v','1','-vf','scale=64:64','-f','rawvideo']),'-'],{timeout:15000})
  if(result.error)throw result.error
  if(result.status!==0||!result.stdout.length)throw Error('cannot decode '+kind)
  if(audio&&!result.stdout.some(x=>x))throw Error('silent audio')
 }
 return hash(b)
}

export function audit(data,{root=publicDir,deep=false}={}){
 const errors=[],warnings=[]
 if(!data.lessons.length)return {errors,warnings}
 const source=readFileSync(resolve(publicDir,'hsk-data.js'),'utf8')
 const {run}=harness.makeApp(undefined,'#learn',null,{catalogueSource:renderCatalogue(source,data)})
 const facts=JSON.parse(run(`JSON.stringify({
  prior:[...new Set(hskCards.filter(c=>!c.courseKey).flatMap(c=>[...c.h]))],
  sentences:[...hskLessons.filter(l=>!l.courseKey).flatMap(l=>(l.patternGroups||[]).flatMap(g=>g.examples.map(r=>r[0]))),
   ...transferBank().filter(t=>!t.courseShape).map(t=>t.h)],
  cards:hskCards.filter(c=>c.courseKey).map(c=>[cardId(c),hanVietReading(c),[...c.h].map(h=>{
   const review=characterReview(h,c)
   return [h,characterStructures[h]?.decomposition,characterLiushu(h,c),review,shortOrigins[h]?.[1]]
  })]),
  categories:[...new Set(hskLessons.filter(l=>l.courseKey).flatMap(l=>Object.values(l.practice).flat().flatMap(t=>t.tokens)))].map(k=>[k,curriculumRuntime.card(k).category])
 })`))
 const prior=new Set(facts.prior),sentences=new Set(facts.sentences.map(clean))
 const categories=new Map(facts.categories),info=new Map(facts.cards.map(([k,...rest])=>[k,rest]))
 const assets=new Map(),seen=new Map()
 for(const c of data.cards){
  const id=c.lesson+' / '+c.senseId
  const fail=m=>errors.push(id+' / '+m)
  for(const key of ['pos','m','mnemonic','example','translation','p'])if(blank(c[key]))fail(key)
  if([c.m,c.h,c.example].some(s=>clean(s)===clean(c.mnemonic)))fail('mnemonic repeats card')
  const expected={'Động từ':'verb','Tính từ':'adjective','Số từ':'number','Lượng từ':'measure','Đại từ nhân xưng':'people','Danh từ thời gian':'time','Trợ từ':'grammar'}[c.pos]
  if(expected&&expected!==c.category)warnings.push(id+' / check '+c.pos+' → '+c.category)
  if(c.kind==='word'&&(blank(c.compoundExplanation)||clean(c.compoundExplanation)===clean(c.mnemonic)))fail('compound explanation')
  const [hv,chars]=info.get(c.senseId)
  if(!hv||hv.includes('chưa đối chiếu'))fail('Hán Việt')
  for(const [h,shape,type,review,tip] of chars){
   if(!shape||shape.includes('？'))fail(h+' / decomposition')
   if(!type)fail(h+' / liushu')
   if(!prior.has(h)){
    if(blank(tip))fail(h+' / missing character mnemonic')
    if(!review?.sources?.length||blank(review.note))fail(h+' / origin evidence')
    if(type?.includes('Hình thanh')||type?.includes('hình thanh')){
     if(!review?.parts?.some(p=>['sound','both'].includes(p.kind)))fail(h+' / sound component')
    }
    if(type?.includes('Hội ý')&&!(review?.parts?.length>=2&&review.parts.every(p=>!blank(p.meaning))))fail(h+' / meaning components')
   }
  }
  for(const kind of ['image','audio']){
   const path=c[kind]
   try{
    if(!assets.has(path))assets.set(path,media(path,kind,root,deep))
    const key=kind+assets.get(path),other=seen.get(key)
    if(other&&(kind==='image'?other.m!==c.m:other.p!==c.p))warnings.push(id+' / shared '+kind+' with '+other.senseId)
    else seen.set(key,c)
   }catch(e){fail(path+' / '+e.message)}
  }
 }
 for(const l of data.lessons){
  const patterns=new Set(),templates=new Set()
  for(const k of l.cards){
   const examples=Object.values(l.practice).flat().filter(t=>t.keys.includes(k))
   if(new Set(examples.map(t=>clean(t.text))).size<2)errors.push(l.id+' / '+k+' / two sense-linked examples required')
  }
  let previous=0
  for(const level of ['easy','medium','hard']){
   const scores=[]
   for(const [i,t] of l.practice[level].entries()){
    const id=l.id+' / '+level+' / '+(i+1)
    if(sentences.has(clean(t.text)))errors.push(id+' / repeated HSK 1 sentence')
    const pattern=clean(t.structure)
    if(!pattern||patterns.has(pattern))errors.push(id+' / repeated structure')
    patterns.add(pattern)
    if([t.translation,t.pinyin,t.structure].some(blank))errors.push(id+' / incomplete sentence')
    const roles=t.roles||[]
    if(!roles.some(r=>r.some(Boolean))&&!t.expression)warnings.push(id+' / check syntax roles')
    if(roles.some(r=>r.length>6||r.some(x=>x<0)))errors.push(id+' / invalid syntax roles')
    const template=t.tokens.map((k,j)=>[categories.get(k)==='grammar'?k:categories.get(k),...(roles[j]||[])].join(':')).join('|')
    if(templates.has(template))warnings.push(id+' / possible word substitution')
    templates.add(template)
    scores.push(new Set(t.tokens).size+new Set(roles.flatMap(r=>r.map((x,j)=>x?j:-1)).filter(j=>j>=0)).size)
   }
   const score=scores.sort((a,b)=>a-b)[Math.floor((scores.length-1)/2)]
   if(score<=previous)warnings.push(l.id+' / '+level+' / check vocabulary and syntax progression')
   previous=score
  }
 }
 return {errors,warnings}
}
