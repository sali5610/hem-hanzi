import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {compile,renderCatalogue} from './curriculum.mjs'
const dir=new URL('../curriculum/',import.meta.url)
const files=readdirSync(dir).filter(f=>f.endsWith('.json')).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
const packs=files.map(f=>{
 const p=JSON.parse(readFileSync(new URL(f,dir),'utf8'))
 if(f!==p.course+'.json')throw Error(f)
 return p
})
const file=new URL('../public/hsk-data.js',import.meta.url)
const source=readFileSync(file,'utf8')
import {courseReview,embed} from './course-review.mjs'
const data=compile(packs)
const {rows,descriptors}=courseReview(data.cards)
import {audit} from './course-quality.mjs'
const report=audit(data,{deep:process.argv.includes('--decode')})
for(const warning of report.warnings)console.warn('Review:',warning)
if(report.errors.length)throw Error(report.errors.join('\n'))
const outputs=[[file,renderCatalogue(source,data)]]
for(const [path,name,items] of [
 ['active-recall.js','COURSE_RECALL',rows],
 ['storage-legacy-registry.mjs','COURSE_DESCRIPTORS',descriptors]
]){
 const target=new URL('../public/'+path,import.meta.url)
 outputs.push([target,embed(readFileSync(target,'utf8'),name,items)])
}
for(const [target,next] of outputs){
 if(next===readFileSync(target,'utf8'))continue
 if(process.argv.includes('--check'))throw Error('Stale '+target.pathname+' — run npm run prepare:curriculum')
 writeFileSync(target,next)
}
