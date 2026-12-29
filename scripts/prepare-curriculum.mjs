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
const next=renderCatalogue(source,compile(packs))
if(next!==source){
 if(process.argv.includes('--check'))throw Error('Run npm run prepare:curriculum and commit the stamped catalogue')
 writeFileSync(file,next)
}
