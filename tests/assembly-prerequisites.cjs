// Phase 3 prerequisite rule: assembly may show any part, but a part that is one of the 214 radicals
// (including positional 阝 and variant sides such as 亻 讠 氵) must already be taught in Nhận mặt bộ thủ
// of the same or an earlier lesson, and the shown form must be listed among that radical's forms.
// Parts outside the 214 radicals (占, 乍, 且, 尔, 射 …) are not taught separately.
const assert=require('node:assert/strict')
const {makeApp}=require('./game-harness.cjs')
const {run}=makeApp(undefined,undefined,null,{legacyStorage:true})
const result=run(`(()=>{
 const taught=new Set(),failures=[],seen={tasks:0,radicalParts:0,variants:new Set(),other:new Set()}
 for(const l of hskLessons){
  const n=l.id
  for(const c of poolFor('radicals',lessonContext(n)))taught.add(radicalByForm.get(c.h)||c.h)
  const path=characterPath(poolFor('assembly',lessonContext(n)).filter(playableAssemblyTask))
  for(const t of path.tasks){
   seen.tasks++
   const branches=knowledgeComponentMap(t.h).branches.get(t.h)||[]
   for(const g of t.parts){
    const radical=branches.find(p=>p.glyph===g)?.radical||radicalByForm.get(g)
    if(!radical||!lessonRadicalCards.has(radical)){seen.other.add(g);continue}
    seen.radicalParts++
    if(g!==radical)seen.variants.add(g)
    if(!taught.has(radical))failures.push(n+':'+t.h+' '+g+'→'+radical+' not taught')
    else if(!radicalInfo[radical][2].includes(g))failures.push(n+':'+t.h+' '+g+' missing from forms of '+radical)
   }
  }
  if(ACTIVITY_DEFS.findIndex(a=>a.key==='radicals')>ACTIVITY_DEFS.findIndex(a=>a.key==='assembly'))failures.push('radicals after assembly')
 }
 const quick=['人','阜','邑','言'].map(h=>radicalVariants(lessonRadicalCards.get(h)).join(''))
 return {failures,tasks:seen.tasks,radicalParts:seen.radicalParts,variants:seen.variants.size,other:seen.other.size,quick}
})()`)
assert.deepEqual([...result.failures],[],result.failures.join('\n'))
assert(result.tasks>250&&result.radicalParts>200&&result.variants>=20,JSON.stringify(result))
assert.equal(JSON.stringify([...result.quick]),JSON.stringify(['亻','阝','阝','讠訁']))
console.log('Assembly prerequisites OK',result.tasks,'tasks,',result.radicalParts,'radical parts taught first,',result.variants,'variant forms listed,',result.other,'non-radical parts allowed')
