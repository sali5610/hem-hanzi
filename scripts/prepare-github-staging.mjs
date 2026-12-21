// Called only by the staging Pages workflow. Modify the build output, never main.
import {readFileSync,writeFileSync,cpSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
const root=process.cwd(),source=resolve(root,'public'),out=resolve(root,'staging-public');
mkdirSync(out,{recursive:true});cpSync(source,out,{recursive:true});
const cloud=resolve(out,'cloud-save.js');
let code=readFileSync(cloud,'utf8');
function one(from,to){if(code.split(from).length!==2)throw Error('Staging source contract changed: '+from);code=code.replace(from,to)}
one('const SMART_REVIEW_PREVIEW_ENABLED=false;','const SMART_REVIEW_PREVIEW_ENABLED=true;');
one('let localPreview=false;',"let localPreview=true;const stagingPrefix=new URLSearchParams(location.search).get('fixture')==='reading'?'hanzi-hem-hanzi-staging-reading-v1:':new URLSearchParams(location.search).get('fixture')==='queue'?'hanzi-hem-hanzi-staging-queue-v1:':'hanzi-hem-hanzi-staging-v2:';");
one("if(!await bootLegacySync())return;","status('STAGING · Chỉ lưu tiến trình thử trên thiết bị này');");
code=code.replaceAll("'hanzi-cloudflare-preview-v1:'",'stagingPrefix').replaceAll("'hanzi-active-player'","'hanzi-staging-active-player'").replaceAll("'hanzi-device'","'hanzi-staging-device'");

// Seed once per isolated staging profile, even when opening the plain URL.
 // Use the real lesson pools/coverage and skill-specific FSRS observations.
one("  bootStage='FINALIZE';", `  if(!Object.keys(book).length){
    const now=Date.now(),day=864e5,learnedUntil=new URLSearchParams(location.search).get('fixture')==='reading'?15:8;
    for(let n=1;n<=learnedUntil;n++){
      lessonState.done[n]={0:true,1:true,2:true};
      navigationData.coverage[n]=Object.fromEntries(ACTIVITY_DEFS.map(a=>[a.key,targetsFor(n,a.key)]));
      for(const activity of ['radicals','characters','words']){
        for(const c of poolFor(activity,lessonContext(n))){
          if(c.componentOnly&&!c.radical)continue;
          const id=cardId(c);
          if(!book[id])book[id]={...c,seen:3,tier:2,memoryVersion:1,upgradeTimes:[],nextReviewAt:now+30*day};
        }
      }
    }
    lessonState.current=Math.min(15,learnedUntil+1);
    navigationData.unlocked=Math.max(navigationData.unlocked,Math.min(15,learnedUntil+1));
    const entries=srsEligibleEntries();
    const words=entries.filter(e=>e.skills.includes('composition')).slice(0,24);
    const chars=entries.filter(e=>!e.card.radical&&[...e.card.h].length===1).slice(0,24);
    const radicals=entries.filter(e=>e.card.radical).slice(0,12);
    for(const [list,skill] of [[words,'composition'],[chars,'meaning'],[radicals,'face']]){
      for(const {item,id} of list){
        srsRecordItem(item,skill,[now-14*day,'staging-fixture-'+skill,3,'game'],item.nextReviewAt);
      }
    }
    if(srsCandidateDue(now).length<24)throw Error('staging-fixture-missing-due');
    gameStorage.runAction(()=>{persist();navPersist();lessonSaved()});
  }
  if(new URLSearchParams(location.search).get('fixture')==='due'&&!location.hash)go('#review/due',true);
  else renderRoute();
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
