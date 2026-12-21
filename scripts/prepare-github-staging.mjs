// Called only by the staging Pages workflow. Modify the build output, never main.
import {readFileSync,writeFileSync,cpSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
const root=process.cwd(),source=resolve(root,'public'),out=resolve(root,'staging-public');
mkdirSync(out,{recursive:true});cpSync(source,out,{recursive:true});
const cloud=resolve(out,'cloud-save.js');
let code=readFileSync(cloud,'utf8');
function one(from,to){if(code.split(from).length!==2)throw Error('Staging source contract changed: '+from);code=code.replace(from,to)}
one('const SMART_REVIEW_PREVIEW_ENABLED=false;','const SMART_REVIEW_PREVIEW_ENABLED=true;');
one('let localPreview=false;','let localPreview=true;');
one("if(!await bootLegacySync())return;","status('STAGING · Chỉ lưu tiến trình thử trên thiết bị này');");
code=code.replaceAll('hanzi-cloudflare-preview-v1:','hanzi-hem-hanzi-staging-v1:').replaceAll("'hanzi-active-player'","'hanzi-staging-active-player'").replaceAll("'hanzi-device'","'hanzi-staging-device'");

one("  bootStage='FINALIZE';", `  if(new URLSearchParams(location.search).get('fixture')==='due'&&!Object.keys(book).length){
    const now=Date.now();
    for(const c of [...hskCards.filter(c=>c.lesson<=3),...lessonRadicalCards.values()])
      book[cardId(c)]={...c,seen:3,tier:1,memoryVersion:1,upgradeTimes:[],nextReviewAt:now-864e5};
    for(let n=1;n<=3;n++){
      lessonState.done[n]={0:true,1:true,2:true};
      navigationData.coverage[n]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(n,a.key)]));
    }
    navigationData.unlocked=Math.max(navigationData.unlocked,4);
    persist();navPersist();lessonSaved();
    go('#review/due',true);
  }
  bootStage='FINALIZE';`);
writeFileSync(cloud,code);
// Relative URLs for Pages' repository subpath.
for(const name of ['navigation.js','character-structures.js','index.html']){
 const f=resolve(out,name),s=readFileSync(f,'utf8');
 writeFileSync(f,s.replaceAll('/assets/','assets/').replaceAll('/licenses/','licenses/'));
}
writeFileSync(resolve(out,'.nojekyll'),'');
// Restamp every modified boot resource in the output. Preserve the exact repo
// sources and production hashes; Pages has its own independent build hashes.
const index=resolve(out,'index.html');
let html=readFileSync(index,'utf8');
const {createHash}=await import('node:crypto');
const hash=p=>createHash('sha256').update(readFileSync(resolve(out,p))).digest('hex').slice(0,12);
html=html.replace(/window\.HH_ASSET_VERSIONS=(\{[^<]*\});/,(_,json)=>{
 const hashes=JSON.parse(json);for(const p in hashes)hashes[p]=hash(p);
 return 'window.HH_ASSET_VERSIONS='+JSON.stringify(hashes)+';';
});
for(const file of ['cloud-save.js','save-merge.js'])html=html.replace(new RegExp('(src="'+file.replace('.','\\.')+'\\?v=)[^"]+'),(_,prefix)=>prefix+hash(file));
writeFileSync(index,html);
console.log('Prepared isolated GitHub Pages staging artifact');
