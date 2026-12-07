// Storage V2 pure conversion. Not loaded by gameplay; no live persistence or SRS changes.
import { HSK1_IDENTITY } from './storage-identity-hsk1.mjs';
const SAVE_KEYS=["hanzi-garden-v1","hanzi-garden-progress-v2","hanzi-match-hsk-v1","hanzi-match-navigation-v1"];
const STATIC_FIELDS=new Set(["h","p","m","n","pos","category","bg","traditional","lesson","hsk","kind","proper","family","image","componentImage","senseId","example","exampleWord","posWord","support","wordComponent","supplemental","legacyAlias","distinctComponentSense","coverageId","radical","globalSenseId"]);
const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const keyFor=path=>JSON.stringify(path);
const kindOf=card=>card.radical||card.kind==='radical'||card.pos==='Bộ thủ'?'radical':card.kind==='word'||(card.kind!=='character'&&typeof card.h==='string'&&[...card.h].length>1)?'word':'character';
function lessonIdentity(course,edition,level,lesson){
 if(typeof course!=='string'||!course.trim()||typeof edition!=='string'||!edition.trim()||!Number.isSafeInteger(level)||level<1||!Number.isSafeInteger(lesson)||lesson<1)throw new TypeError('Invalid lesson identity');
 return 'hh:lesson:'+JSON.stringify([course,edition,level,lesson]);
}

function seedIdentity(kind,id){
 if(!['radical','character','word','legacy'].includes(kind)||typeof id!=='string'||(!id.length&&kind!=='legacy'))throw new TypeError('Invalid identity');
 return 'hh:'+kind+':'+encodeURIComponent(id);
}

function buildIdentityRegistry(cards,radicalForms=[]){
 const aliases=new Map(),canonicalKinds=new Map(),radicalIds=new Map(),conflicts=[];
 const add=(id,canonical,kind)=>{
  if(typeof id!=='string'||!id)throw new TypeError('Missing legacy identity');
  if(canonicalKinds.has(canonical)&&canonicalKinds.get(canonical)!==kind)throw new Error('Identity kind conflict');
  canonicalKinds.set(canonical,kind);
  if(aliases.has(id)&&aliases.get(id)!==canonical){conflicts.push(id);return;}
  aliases.set(id,canonical);
 };
 for(const c of cards){
  const id=c.senseId||c.h,kind=kindOf(c);
  if(c.legacyAlias&&id==='又-repeat-13')continue;
  const canonical=c.globalSenseId||(c.hsk&&own(HSK1_IDENTITY.cards,id)?HSK1_IDENTITY.cards[id]:seedIdentity(kind,id));
  if(canonical.startsWith('hh:legacy:')){add(id,canonical,'legacy');continue;}
  if(!canonical.startsWith('hh:'+kind+':'))throw new Error('Invalid canonical kind');
  add(id,canonical,kind);
  if(kind==='radical')radicalIds.set(c.h,canonical);
 }
 // Existing reviewed alias; never infer equivalence from a glyph or translated gloss.
 if(aliases.has('又-13'))add('又-repeat-13',aliases.get('又-13'),'character');
 for(const [form,base] of radicalForms){
  if(form==='阝')continue; // two distinct Kangxi radicals; requires position
  const target=radicalIds.get(base);
  if(target){add('component-'+form,target,'radical');add('radical-'+form,target,'radical');}
 }
 const ambiguous=new Set(conflicts);
 return {aliases,conflicts:[...ambiguous].sort(),resolve(id,entry){
  if(entry&&kindOf({...entry,h:entry.h||id})==='radical'){
   if(entry.h==='阝'&&!['radical-阜','radical-邑'].includes(id))return seedIdentity('legacy',id);
   if(['radical-阜','radical-邑'].includes(id)&&entry.h==='阝')return aliases.get(id)||seedIdentity('legacy',id);
   const target=radicalIds.get(entry.h)||aliases.get('radical-'+entry.h);
   if(target)return target;
  }
  if(!ambiguous.has(id)&&aliases.has(id)){
   const target=aliases.get(id);
   if(entry&& !target.startsWith('hh:legacy:') && !target.startsWith('hh:'+kindOf({...entry,h:entry.h||id})+':'))return seedIdentity('legacy',id);
   return target;
  }
  return seedIdentity('legacy',id); // retain rather than silently merge
 }};
}

function legacyToRecords(save,registry,accountMetadata={}){
 if(!object(save)||!object(accountMetadata))throw new TypeError('Expected JSON save and metadata objects');
 const records=[];
 function leaf(path,kind,value,identity){
  records.push({path,kind,value,...(identity?{cardId:identity}:{})});
 }
 function split(path,kind,value,select,identity){
  if(!object(value)){leaf(path,kind,value,identity);return;}
  const keys=Object.keys(value),children=[],fields=[],legacyContext=[];
  const record={path,kind,keys,children,fields,...(identity?{cardId:identity}:{})};
  records.push(record);
  for(const key of keys){
   const child=select(key,value[key]);
   if(child){children.push(key);child([...path,key],value[key]);}
   else if(kind==='card'&&STATIC_FIELDS.has(key))legacyContext.push([key,value[key]]);
   else fields.push([key,value[key]]);
  }
  if(legacyContext.length)record.legacyContext=legacyContext;
 }
 const map=(path,kind,value,each,identity)=>split(path,kind,value,key=>(p,v)=>each(p,v,key),identity);
 const simple=kind=>(p,v)=>leaf(p,kind,v);
 const skills=(p,v,identity)=>map(p,'skill-index',v,(sp,sv)=>split(sp,'skill',sv,key=>key==='events'?(ep,ev)=>{
  if(!Array.isArray(ev)){leaf(ep,'review-history',ev,identity);return;}
  records.push({path:ep,kind:'review-history',arrayLength:ev.length,cardId:identity});
  ev.forEach((event,i)=>leaf([...ep,String(i)],'review-event',event,identity));
 }:key==='observations'?(ep,ev)=>map(ep,'observation-index',ev,(op,ov)=>{
  records.push({path:op,kind:'review-event',value:ov,cardId:identity,eventId:JSON.stringify([identity,sp.at(-1),op.at(-1)])});
 },identity):null,identity),identity);
 const book=(p,v)=>map(p,'card-index',v,(cp,cv,id)=>{
  const identity=registry?.resolve(id,object(cv)?cv:undefined)||seedIdentity('legacy',id);
  split(cp,'card',cv,key=>key==='memorySrs'?(sp,sv)=>skills(sp,sv,identity):null,identity);
 });
 const sessions=(p,v)=>map(p,'session-index',v,(sp,sv)=>split(sp,'session',sv,key=>key==='boards'||key==='reviewBoardOverrides'?
  (bp,bv)=>map(bp,key==='boards'?'board-index':'override-index',bv,simple(key==='boards'?'board':'board-override')):null));
 const nav=(p,v)=>split(p,'navigation',v,key=>key==='sessions'?sessions:
  ['coverage','streetStamps','componentPractice','usageMisses'].includes(key)?
   (mp,mv)=>map(mp,key+'-index',mv,simple(key==='coverage'?'lesson-coverage':'practice-state')):null);
 const lesson=(p,v)=>split(p,'curriculum',v,key=>key==='done'?(dp,dv)=>map(dp,'lesson-index',dv,simple('lesson-progress')):null);
 split([],'save-root',save,key=>key===SAVE_KEYS[0]?book:key===SAVE_KEYS[1]?simple('legacy-progress'):key===SAVE_KEYS[2]?lesson:key===SAVE_KEYS[3]?nav:simple('unknown-save-field'));
 // Metadata remains separate from the original save; no revision/epoch is inferred.
 return {version:2,accountMetadata,records};
}

function recordsToLegacy(bundle){
 if(!bundle||bundle.version!==2||!Array.isArray(bundle.records)||!object(bundle.accountMetadata))throw new TypeError('Invalid V2 bundle');
 const index=new Map(),used=new Set();
 for(const rec of bundle.records){
  if(!rec||!Array.isArray(rec.path)||!rec.path.every(k=>typeof k==='string')||typeof rec.kind!=='string')throw new Error('Invalid record');
  const id=keyFor(rec.path);
  if(index.has(id))throw new Error('Duplicate record path');
  index.set(id,rec);
 }
 function read(path){
  const id=keyFor(path),rec=index.get(id);
  if(!rec||used.has(id))throw new Error('Missing or repeated record');
  used.add(id);
  if(own(rec,'value'))return rec.value;
  if(own(rec,'arrayLength')){
   if(!Number.isSafeInteger(rec.arrayLength)||rec.arrayLength<0||rec.arrayLength>index.size)throw new Error('Invalid array length');
   return Array.from({length:rec.arrayLength},(_,i)=>read([...path,String(i)]));
  }
  if(!Array.isArray(rec.keys)||!Array.isArray(rec.children)||!Array.isArray(rec.fields))throw new Error('Invalid container');
  const keys=new Set(rec.keys),children=new Set(rec.children);
  if(keys.size!==rec.keys.length||children.size!==rec.children.length||!rec.keys.every(k=>typeof k==='string')||!rec.children.every(k=>keys.has(k)))throw new Error('Invalid keys');
  const fields=new Map();
  for(const pair of [...rec.fields,...(rec.legacyContext||[])]){
   if(!Array.isArray(pair)||pair.length!==2||!keys.has(pair[0])||children.has(pair[0])||fields.has(pair[0]))throw new Error('Invalid field');
   fields.set(pair[0],pair[1]);
  }
  const result={};
  for(const key of rec.keys){
   if(!children.has(key)&&!fields.has(key))throw new Error('Missing field');
   Object.defineProperty(result,key,{value:children.has(key)?read([...path,key]):fields.get(key),enumerable:true,writable:true,configurable:true});
  }
  return result;
 }
 const save=read([]);
 if(!object(save)||used.size!==index.size)throw new Error('Orphan record or invalid root');
 return {save,accountMetadata:bundle.accountMetadata};
}
export {lessonIdentity,seedIdentity,buildIdentityRegistry,legacyToRecords,recordsToLegacy};
