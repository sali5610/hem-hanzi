import assert from 'node:assert/strict'
import {readFileSync, statSync} from 'node:fs'
import {resolve, relative} from 'node:path'
import {fileURLToPath} from 'node:url'

// Check both sides of each choice set, before writing generated catalogues.
function checkChoices(id,skill,q){
  const at=id+' review.'+skill
  const labels=q.options.map(s=>s.normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('vi'))
  assert(new Set(labels).size===labels.length,at+' duplicate visible labels')
  assert(q.options.every(s=>s===s.trim()&&!/\s{2}|[\r\n\t\u200b]/u.test(s)),at+' inconsistent whitespace')
  if(skill==='recognition'){
    assert(labels.every(s=>s.length<=22&&!/[;,:.。，“”()（）!?…/\p{Script=Han}]/u.test(s)),at+' use a short gloss without explanations')
    const sizes=labels.map(s=>s.length).sort((a,b)=>a-b)
    assert(sizes.at(-1)<10||sizes.at(-1)<=1.55*sizes.at(-2),at+' isolated long label')
    assert(sizes[1]<10||sizes[1]<=1.55*sizes[0],at+' isolated short label')
  }
  if(skill==='context'){
    assert(labels.every(s=>/^\p{Unified_Ideograph}+$/u.test(s)),at+' expected Hanzi choices')
    // A two-way contrast may intentionally compare different word lengths.
    const n=[...q.answer].length
    assert(labels.length===2||labels.filter(s=>[...s].length===n).length>=2,at+' answer has unique length')
  }
}

const root = fileURLToPath(new URL('../public/', import.meta.url))
export function renderCatalogue(source,data) {
  const start=source.indexOf('// BEGIN compiled curriculum')
  if(start<0) throw Error('Missing curriculum marker')
  const end=source.indexOf('// END compiled curriculum',start)
  if(end<0) throw Error('Missing curriculum end')
  return source.slice(0,start)+'// BEGIN compiled curriculum\ncurriculumRuntime=mountCurriculum('+JSON.stringify(data)+');\n// END compiled curriculum'+source.slice(end+'// END compiled curriculum'.length)
}
export function baseline() {
  // Only the repository's trusted script is executable. Imports are JSON.
  const data = readFileSync(resolve(root,'hsk-data.js'),'utf8')
  return new Function(renderCatalogue(data,{version:1,lessons:[],cards:[]})+'\nreturn {lessons:hskLessons,cards:hskCards}')()
}
const key = c => c.senseId || c.h
const norm = s => s.normalize('NFC').trim().replace(/\s+/gu,' ')
const signature = c => [c.h,c.p,c.m].map(norm).join('|')
function fields(row,names,label) {
  for (const name of names.split(' ')) {
    assert(typeof row[name]==='string' && row[name] && norm(row[name])===row[name], label+' / '+name)
  }
}
function unique(list,label) {
  assert(Array.isArray(list) && list.length && new Set(list).size===list.length,label)
}
function asset(path,type) {
  const target=resolve(root,path)
  assert(/^[\p{L}\p{N}_./-]+$/u.test(path) && !path.startsWith('/') && !path.includes('..'),path)
  assert(!relative(root,target).startsWith('..') && type.test(path),path)
  const info=statSync(target)
  assert(info.isFile() && info.size>0,path)
}
export function compile(packs,base=baseline(),checkAsset=asset) {
  const ids=new Map(base.cards.map(c=>[key(c),c]))
  const signatures=new Set(base.cards.map(signature))
  const colors=new Map(base.cards.map(c=>[c.category,c.bg]))
  const courses=new Set(['hsk1'])
  const lessons=[],cards=[],patterns=new Set(),sentences=new Set()
  for (const pack of packs) {
    const {course,lessons:rows}=pack
    assert(/^hsk[1-9]\d*$/.test(course) && !courses.has(course),'course '+course)
    assert(courses.has('hsk'+(Number(course.slice(3))-1)),'missing previous course')
    courses.add(course)
    fields(pack,'source',course)
    const shared=new Set(pack.sharedAssets||[])
    assert(Array.isArray(pack.sharedAssets||[])&&[...shared].every(p=>typeof p==='string'&&p.startsWith('assets/')&&!p.includes('..')),course+' sharedAssets')
    const mediaPath=p=>{
      const match=/^assets\/curriculum\/(hsk[1-9]\d*)\//.exec(p)
      assert(match?match[1]!=='hsk1'&&courses.has(match[1]):shared.has(p),course+' asset namespace: '+p)
    }
    assert(pack.version===1 && Array.isArray(rows) && rows.length,course+' version/lessons')
    for (const [i,l] of rows.entries()) {
      const id=course+'/'+(i+1)
      assert.equal(l.number,i+1,id+' order')
      fields(l,'title name pinyin pages pdfPages',id)
      assert(Array.isArray(l.cards),id+' cards')
      for (const c of l.cards) {
        fields(c,'senseId h p m traditional pos category example translation mnemonic audio image',id)
        const k=c.senseId
        assert(!['__proto__','constructor','prototype'].includes(k),k)
        assert(!ids.has(k) && !signatures.has(signature(c)),id+' duplicate '+k)
        assert(colors.has(c.category),k+' category')
        assert(c.kind===([...c.h].length===1?'character':'word'),k+' kind')
        assert(c.example.includes(c.h),k+' example')
        mediaPath(c.audio);mediaPath(c.image)
        checkAsset(c.audio,/\.(mp3|wav|ogg|m4a)$/i)
        checkAsset(c.image,/\.(webp|png|jpg|jpeg|avif)$/i)
        for (const skill of ['recognition','pinyin','context']) {
          const q=c.review?.[skill]
          assert(q,k+' '+skill)
          fields(q,'prompt answer',k+' '+skill)
          unique(q.options,k+' options')
          assert(q.options.length>=2 && q.options.every(x=>typeof x==='string' && x.trim()) &&
            q.options.includes(q.answer),k+' answer')
          checkChoices(k,skill,q)
          if(skill==='pinyin') {
            const plain=s=>s.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/gu,'')
            assert(q.answer===c.p && q.options.every(x=>plain(x)===plain(c.p)),k+' tones')
          }
        }
        const card={...c,bg:colors.get(c.category),lesson:id}
        ids.set(k,card)
        signatures.add(signature(c))
        cards.push(card)
      }
      unique(l.targets,id+' targets')
      for (const k of l.targets) assert(ids.has(k),id+' unknown '+k)
      for (const c of l.cards) assert(l.targets.includes(key(c)),id+' unused '+key(c))
      const covered=new Set()
      let previous=0
      for (const level of ['easy','medium','hard']) {
        const tasks=l.practice?.[level]
        assert(Array.isArray(tasks) && tasks.length,id+' '+level)
        let longest=0
        for (const t of tasks) {
          fields(t,'text pinyin translation structure',id+' '+level)
          unique(t.keys,id+' keys')
          if(t.answers || t.question) {
            fields(t,'question',id)
            unique(t.answers,id+' answers')
            assert(t.answers.length===2 && t.answers.every(a=>typeof a==='string' && a.trim()),id+' answers')
          }
          if(t.roles)assert(Array.isArray(t.roles)&&t.roles.length===t.tokens.length&&t.roles.every(r=>Array.isArray(r)&&r.every(Number.isInteger)),id+' roles')
          let sentence=''
          for (const k of t.tokens) {
            assert(ids.has(k),id+' unknown token '+k)
            sentence+=ids.get(k).h
          }
          assert.equal(sentence,t.text.replace(/[\p{P}\s]/gu,''),id+' segmentation')
          for (const k of t.keys) {
            assert(l.targets.includes(k) && t.tokens.includes(k),id+' target '+k)
            covered.add(k)
          }
          assert(!sentences.has(sentence) && !patterns.has(id+'|'+t.structure),id+' repeated sentence/structure')
          patterns.add(id+'|'+t.structure)
          sentences.add(sentence)
          longest=Math.max(longest,t.tokens.length)
        }
        assert(longest>previous,id+' length '+level)
        previous=longest
      }
      const tasks=Object.values(l.practice).flat()
      assert(tasks.every(t=>t.answers||tasks.some(x=>x.translation!==t.translation)),id+' missing distractor')
      assert.equal(covered.size,l.targets.length,id+' coverage')
      lessons.push({...l,id,cards:l.cards.map(key)})
    }
  }
  return {version:1,lessons,cards}
}
if (process.argv[1]===fileURLToPath(import.meta.url)) {
  const files=process.argv.slice(2)
  assert(files.length,'Pass JSON files in course order')
  console.log(JSON.stringify(compile(files.map(f=>JSON.parse(readFileSync(f,'utf8')))),null,2))
}
