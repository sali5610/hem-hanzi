// Split a large semantic unit without trusting client-side schema validation.
// A signed shell is validated by the original full validator; only paths
// independent of cross-field rules can be externalized. Signed chunks carry
// exact path, shape, position and CRC/compressed bytes.
import {validateTransferData} from './portable-progress-validation.mjs';
const [cards,progress,lesson,nav]=['hanzi-garden-v1','hanzi-garden-progress-v2','hanzi-match-hsk-v1','hanzi-match-navigation-v1'];
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const assert=ok=>{if(!ok)throw Error('prepared-invalid')};
const own=(v,k)=>v!=null&&Object.hasOwn(v,k);
const unitOK=(u,id)=>[cards,'sessions'].includes(u)?typeof id==='string'&&id.length>0&&id.length<=256:[progress,lesson,nav].includes(u)&&id===null;
const validPath=p=>Array.isArray(p)&&p.length>0&&p.length<=60&&p.every(k=>typeof k==='string'&&!['__proto__','constructor','prototype'].includes(k)||Number.isSafeInteger(k)&&k>=0);
const arrs=['tiles','selected','roundHits','roundHinted','activeWords','assemblyWords','assemblyPieces','assemblySlots'];
function mode(unit,path){
 const [a,b,c]=path,n=path.length;
 if(unit==='sessions'){
   if(a==='boards'){
     if(n===2&&typeof b==='string')return 'board';
     if(n>=3&&!['recallSubstituted','reviewSkipped','complete'].includes(c))return n===3&&arrs.includes(c)?'array':'generic';
     return null;
   }
   if(a==='activities'){
     if(n===2&&Number.isSafeInteger(b))return 'activity';
     if(n>=3&&c!=='key')return n===3&&c==='pool'?'array':'generic';
     return null;
   }
   // The receipt, context, completion/index and answer relations must
   // remain together in the fully validated shell.
   if(a==='completed')return n===1?'nonempty-array':null;
   return ['id','context','index','page','skillAnsweredAt','skillAnswers','skillFailures','screenReceipt','compacted','finished','groupedCurriculum'].includes(a)?null:'generic';
 }
 if(unit===cards){
   if(a==='upgradeTimes')return n===1?'upgrades':null;
   if(['seen','wrong','cleanRounds','tier'].includes(a))return null;
   if(['h','p','m'].includes(a))return n===1?'string':null;
   return a==='memorySrs'&&n===1?'object':'generic';
 }
 if(unit===nav)return ['sessions','supplementalTurn','version','unlocked'].includes(a)?null:a==='coverage'&&n===1?'object':'generic';
 if(unit===progress)return a==='audioPreferences'?null:a==='completed'&&n===1?'object':'generic';
 if(unit===lesson){
   if(a==='selected')return n===1?'ints':null;
   if(a==='done'&&n===1)return null;
   return a==='done'&&n===2?'object':'generic';
 }
 return null;
}
const allowed=(m,t)=>m==='board'||m==='activity'?t==='value':m==='generic'?['object','array','string'].includes(t):['upgrades','ints','nonempty-array'].includes(m)?t==='array':m===t;
const pathOf=(u,id,p)=>u===cards?[cards,id,...p]:u==='sessions'?[nav,'sessions',id,...p]:[u,...p];
const wrap=(u,id,value)=>u===cards?{[cards]:{[id]:value}}:u==='sessions'?{[nav]:{version:1,coverage:{},unlocked:1,sessions:{[id]:value}}}:{[u]:value};
const dummy=(id,activities,boards)=>({id,context:{},activities,boards,completed:[],index:0,page:0});
const dummyActivity=()=>({key:'words',pool:[]});
const placeholder=t=>t==='object'?{}:t==='array'?[]:t==='string'?'':null;
function at(root,path){
 let v=root;
 for(const k of path){assert(own(v,k)&&(Array.isArray(v)?Number.isSafeInteger(k):typeof k==='string'));v=v[k];}
 return v;
}
function set(root,path,value){
 const p=path.slice(0,-1),k=path.at(-1),parent=p.length?at(root,p):root;
 assert(own(parent,k)&&(Array.isArray(parent)?Number.isSafeInteger(k):typeof k==='string'));
 parent[k]=value;
}
function pathKey(p){return JSON.stringify(p)}
// Serialize the shell with one explicit hole at each validated path. Every
// non-hole field is ordinary JSON.stringify output, in original key order.
export function prepareSplitBase(data,segment){
 const {unit,id,shell,holes}=data;
 assert(unitOK(unit,id)&&object(shell)&&(unit!==nav||object(shell.sessions)&&!Object.keys(shell.sessions).length)&&Array.isArray(holes)&&holes.length>0&&holes.length<=512);
 const map=new Map(),prefixes=new Set();
 for(const h of holes){
   assert(object(h)&&validPath(h.path)&&allowed(mode(unit,h.path),h.type)&&Number.isSafeInteger(h.count)&&h.count>=1&&h.count<=512&&Number.isSafeInteger(h.total)&&h.total>=1&&h.total<=12000000);
   assert(h.type!=='value'||h.count===1&&h.total===1);
   const k=pathKey(h.path);assert(!map.has(k)&&at(shell,h.path)===null);map.set(k,h);
   for(let i=0;i<h.path.length;i++)prefixes.add(pathKey(h.path.slice(0,i)));
 }
 for(const k of map.keys())assert(!prefixes.has(k));
 const projection=structuredClone(shell);
 // A cumulative substituted board uses the referenced activity's actual
 // pool. Its activity and marker must stay fully present in the shell.
 const linked=unit==='sessions'&&shell.screenReceipt?.kind==='cumulative'&&Object.values(shell.boards||{}).some(b=>b?.recallSubstituted)?shell.screenReceipt.position?.index:null;
 for(const h of holes){
   const m=mode(unit,h.path),[a,b]=h.path;
   if(unit==='sessions'&&a==='activities'&&linked===b)throw Error('prepared-invalid');
   if(unit==='sessions'&&a==='boards'&&h.path.length>2)assert(!own(shell.boards?.[b],'recallSubstituted'));
   set(projection,h.path,m==='board'?{reviewSkipped:true}:m==='activity'?dummyActivity():m==='nonempty-array'?[null]:placeholder(h.type));
 }
 validateTransferData(wrap(unit,id,projection));
 const segments=[],ordered=[];let raw=unit===cards||unit==='sessions'?JSON.stringify(id)+':':'';
 function build(v,p){
   const key=pathKey(p),hole=map.get(key);
   if(unit===nav&&p.length===1&&p[0]==='sessions'){raw+='{';segments.push(segment(raw));raw='}';ordered.push({type:'sessions',count:0});return;}
   if(hole){segments.push(segment(raw));raw='';ordered.push(hole);return;}
   if(!prefixes.has(key)){raw+=JSON.stringify(v);return;}
   const list=Array.isArray(v);raw+=list?'[':'{';
   let first=true;
   for(const [k,x] of Object.entries(v)){if(!first)raw+=',';first=false;if(!list)raw+=JSON.stringify(k)+':';build(x,[...p,list?Number(k):k]);}
   raw+=list?']':'}';
 }
 build(shell,[]);segments.push(segment(raw));assert(ordered.length===holes.length+(unit===nav?1:0));
 return {kind:'split-base',unit,id,keys:[cards,'sessions'].includes(unit)?[id]:[],holes:ordered,segments};
}
const unsafeScheme=/(?:javascript|vbscript|data)\s*:/i;
export function prepareSplitChunk(data,segment){
 const {unit,id,path,type,offset,value}=data;
 assert(unitOK(unit,id)&&validPath(path)&&Number.isSafeInteger(offset)&&offset>=0);
 const m=mode(unit,path);assert(allowed(m,type));
 let content,keys=[],length,edge;
 if(type==='value'){
   assert(offset===0&&object(value));
   if(m==='board'){
     assert(!own(value,'recallSubstituted'));
     validateTransferData(wrap('sessions',id,dummy(id,[dummyActivity()],{[path[1]]:value})));
   }else validateTransferData(wrap('sessions',id,dummy(id,[value],{})));
   validateTransferData(value,{path:pathOf(unit,id,path)});
   content=JSON.stringify(value);length=1;
 }else{
   assert(type==='object'?object(value):type==='array'?Array.isArray(value):typeof value==='string');
   validateTransferData(value,{path:pathOf(unit,id,path),offset});
   if(m==='upgrades')validateTransferData(wrap(cards,id,{h:'',p:'',m:'',upgradeTimes:value}));
   if(m==='ints')validateTransferData(wrap(lesson,null,{selected:value}));
   if(type==='object'){keys=Object.keys(value);length=keys.length;content=JSON.stringify(value).slice(1,-1);}
   else if(type==='array'){length=value.length;content=JSON.stringify(value).slice(1,-1);}
   else{
     // Whitespace compression preserves the forbidden-scheme language.
     // Keep enough boundary context to detect matches spanning fragments.
     const normalized=value.replace(/\s+/g,' ');
     assert(!unsafeScheme.test(normalized));
     edge={size:normalized.length,head:normalized.slice(0,16),tail:normalized.slice(-16),first:value.charCodeAt(0),last:value.charCodeAt(value.length-1)};
     length=value.length;content=JSON.stringify(value).slice(1,-1);
   }
 }
 assert(length>0);
 return {kind:'split-chunk',unit,id,path,type,offset,length,keys,edge:edge??null,segments:[segment(content)]};
}
// All supplied values below have already passed the owner/epoch-bound HMAC.
// Reconstruct exactly one unit; no parsing/inflating the large content.
export function appendSplit(proofs,start,unit,append,literal,appendSessions=null){
 const b=proofs[start]?.value;
 assert(b?.kind==='split-base'&&b.unit===unit&&unitOK(unit,b.id)&&b.segments.length===b.holes.length+1);
 let i=start+1;const end=i+b.holes.reduce((n,h)=>n+h.count,0);
 for(let j=0;j<b.holes.length;j++){
   const h=b.holes[j];append(b.segments[j]);
   if(h.type==='sessions'){assert(unit===nav&&appendSessions);appendSessions(proofs.slice(end));continue;}
   if(h.type!=='value')literal(h.type==='object'?'{':h.type==='array'?'[':'"');
   let offset=0,tail='',last=-1;const keys=new Set();
   for(let k=0;k<h.count;k++){
     const c=proofs[i++]?.value;
     assert(c?.kind==='split-chunk'&&c.unit===unit&&c.id===b.id&&pathKey(c.path)===pathKey(h.path)&&c.type===h.type&&c.offset===offset&&c.segments.length===1);
     offset+=c.length;assert(offset<=h.total);
     if(h.type==='object')for(const key of c.keys){assert(!keys.has(key));keys.add(key)}
     if(h.type==='string'){
       // Unpaired surrogate escape sequences split across requests would
       // change exact JSON bytes; the client splits on code-point boundaries.
       assert(!(last>=0xD800&&last<=0xDBFF&&c.edge.first>=0xDC00&&c.edge.first<=0xDFFF));last=c.edge.last;
       assert(!unsafeScheme.test((tail+c.edge.head).replace(/\s+/g,' ')));
       tail=(c.edge.size<=16?tail+c.edge.head:c.edge.tail).replace(/\s+/g,' ').slice(-16);
     }
     if(k&&['object','array'].includes(h.type))literal(',');append(c.segments[0]);
   }
   assert(offset===h.total);
   if(h.type==='object')assert(keys.size===h.total&&JSON.stringify(Object.keys(Object.fromEntries([...keys].map(k=>[k,0]))))===JSON.stringify([...keys]));
   if(h.type!=='value')literal(h.type==='object'?'}':h.type==='array'?']':'"');
 }
 assert(i===end);append(b.segments.at(-1));return {next:unit===nav?proofs.length:i,keys:b.keys};
}
