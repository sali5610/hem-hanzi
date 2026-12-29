import assert from 'node:assert/strict'
import {seedIdentity} from '../public/storage-model-v2.mjs'
import {legacyIdentityRegistry} from '../public/storage-legacy-registry.mjs'

// Compile once for both browser recall and Worker conversion. Never derive
// identities from lesson numbers or a translated label.
export function courseReview(cards){
 const reserved=legacyIdentityRegistry([]).aliases
 const rows=[], descriptors=[]
 const used=new Set(reserved.values())
 for(const c of cards){
  const id=c.senseId
  assert([...c.h].length<=4 && /^\p{Unified_Ideograph}+$/u.test(c.h),id+' recall length')
  assert(!reserved.has(id)&&!/^(radical-|component-|hh:)/.test(id),id+' reserved')
  const canonical=seedIdentity(c.kind,id)
  assert(!used.has(canonical),id+' identity conflict')
  used.add(canonical)
  const {recognition,pinyin,context}=c.review
  const distractors=q=>q.options.filter(o=>o!==q.answer)
  for(const q of [recognition,pinyin,context]){
   const labels=q.options.map(o=>o.normalize('NFC').trim().toLowerCase())
   assert(q.options.length>=(q===context?2:4)&&new Set(labels).size===labels.length&&labels.every(Boolean),id+' incomplete or duplicate options')
  }
  assert(recognition.answer===c.m&&!recognition.options.some(x=>/\p{Script=Han}/u.test(x)),id+' recognition')
  assert(context.answer===c.h,id+' context')
  assert(!recognition.glyphs||Array.isArray(recognition.glyphs),id+' glyphs')
  const glyphs=[...new Set((recognition.glyphs||distractors(context)).flatMap(w=>[...w]).filter(x=>/^\p{Unified_Ideograph}$/u.test(x)&&!c.h.includes(x)&&!c.traditional.includes(x)))]
  assert(glyphs.length>=3,id+' needs three distinct distractor characters')
  rows.push([id,c.h,c.p,c.m,glyphs,distractors(recognition),distractors(pinyin),null,null])
  descriptors.push([id,c.h,c.kind])
 }
 return {rows,descriptors}
}
export function embed(source,name,data){
 const marker='const '+name+'='
 const i=source.indexOf(marker)
 assert(i>=0&&i===source.lastIndexOf(marker),'Missing or duplicate '+name)
 const end=source.indexOf('\n',i)
 assert(end>i)
 return source.slice(0,i)+marker+JSON.stringify(data)+';'+source.slice(end)
}
