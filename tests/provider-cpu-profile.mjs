// Diagnostic only: exact standalone code on Node and in-memory SQLite.
// CPU here is not Cloudflare per-isolate CPU. No production request or DB.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import {createHmac} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
registerHooks({resolve(specifier,context,nextResolve){
  return nextResolve(specifier==='../app/api/progress/save-codec'?specifier+'.ts':specifier,context);
}});
const {default:worker}=await import('../worker/standalone.ts');
const {issueSession}=await import('../worker/standalone-session-store.mjs');
const {portableOwner}=await import('../worker/standalone-google-auth.mjs');
const rawDB=new DatabaseSync(':memory:');
rawDB.exec(readFileSync(new URL('../db/standalone/0001-staging.sql',import.meta.url),'utf8'));
let dbCpu=0;
const micros=t=>t.user+t.system;
const db={prepare(sql){return{bind(...args){return{
  first:async()=>measureDb(()=>rawDB.prepare(sql).get(...args)??null),
  all:async()=>measureDb(()=>({results:rawDB.prepare(sql).all(...args)})),
  run:async()=>measureDb(()=>({meta:{changes:Number(rawDB.prepare(sql).run(...args).changes)}})),
}}}}};
function measureDb(fn){const t=process.cpuUsage();try{return fn()}finally{dbCpu+=micros(process.cpuUsage(t))}}
const origin='https://cpu-fixture.example.workers.dev',secret='x'.repeat(64),clientId='synthetic-client',subject='fixture-subject',sid='a'.repeat(43),exp=Math.floor(Date.now()/1000)+3600,owner=await portableOwner(subject);
const body=Buffer.from(JSON.stringify({purpose:'session',origin,clientId,exp,sub:subject,sid})).toString('base64url');
const cookie='__Host-hh-session='+body+'.'+createHmac('sha256',secret).update(body).digest('base64url');
await issueSession(db,sid,subject,clientId,exp);
const env={HH_AUTH_DB:db,HH_GOOGLE_STAGING:'1',HH_AUTH_ORIGIN:origin,HH_GOOGLE_CLIENT_ID:clientId,HH_GOOGLE_CLIENT_SECRET:'synthetic',HH_SESSION_SECRET:secret,HH_PROGRESS_STAGING:'0',HH_PROGRESS_WRITE_STAGING:'0',HH_PORTABLE_PROGRESS:'1',HH_STATIC:{fetch:async()=>new Response('fixture asset',{status:200})}};
const cards='hanzi-garden-v1',nav='hanzi-match-navigation-v1',device='00000000-0000-4000-8000-000000000001',epoch='fixture-epoch';
const q=(list,p)=>list.slice().sort((a,b)=>a-b)[Math.min(list.length-1,Math.ceil(list.length*p)-1)];
let recording=false,results=[];
async function invoke(label,request,expected=200){
 dbCpu=0;const t=process.cpuUsage();
 const response=await worker.fetch(request,env,{});const result=await response.text();
 const total=micros(process.cpuUsage(t));assert.equal(response.status,expected,label+' '+response.headers.get('X-HH-Progress-Error'));
 // D1 is remote on Cloudflare. Report both total and local non-SQL CPU.
 if(recording)results.push({label,cpu:total/1000,localNonSql:Math.max(0,total-dbCpu)/1000});
 return result?JSON.parse(result):null;
}
const request=(path='/api/progress',more={},value)=>new Request(origin+path,{headers:{cookie,origin,'content-type':'application/json',...more},method:value?'POST':'GET',...(value?{body:JSON.stringify(value)}:{})});
const packed=()=>request('/api/progress',{'X-HH-Progress-Protocol':'2'});
const prepare=(name,value)=>request('/api/progress',{'X-HH-Progress-Prepared':name},value);
const fixture=count=>{
 const sessions=Object.fromEntries(Array.from({length:count},(_,i)=>{const id='s'+i;return [id,{id,context:{},activities:[{key:'words',pool:[]}],boards:{},completed:[],index:0,page:0,note:'字'.repeat(6500)}]}));
 const book=Object.fromEntries(Array.from({length:1000},(_,i)=>['card-'+i,{h:'好',p:'hǎo',m:'tốt',tier:1,seen:2,wrong:0,upgradeTimes:[{tier:1,at:123}]}]));
 return {[cards]:book,[nav]:{version:1,coverage:{},unlocked:1,sessions}};
};
function seed(payload){rawDB.prepare('INSERT OR REPLACE INTO player_saves VALUES(?,?,?,?)').run(owner,1,payload,JSON.stringify({reset:epoch}))}
function getRow(){return rawDB.prepare('SELECT revision,payload,mutation FROM player_saves WHERE owner=?').get(owner)}
function dump(label,bytes){const groups=Object.groupBy(results,r=>r.label);for(const [k,rows] of Object.entries(groups)){const a=rows.map(r=>r.localNonSql),b=rows.map(r=>r.cpu);console.log(JSON.stringify({fixture:label,bytes,route:k,n:a.length,localNonSqlP50:+q(a,.5).toFixed(3),localNonSqlP95:+q(a,.95).toFixed(3),localNonSqlMax:+Math.max(...a).toFixed(3),totalCpuP95:+q(b,.95).toFixed(3)}))}results=[]}
for(const [label,count] of [['small',5],['hsk1-large',91],['bounded-large',300]]){
 const data=fixture(count),raw=Buffer.from(JSON.stringify(data)),legacy=JSON.stringify(['hanzi-gzip-json-v1',raw.length,gzipSync(raw).toString('base64')]);
 assert.ok(raw.length<12e6);
 // Profile repeatable actual routes. Seed directly outside timed path.
 seed(legacy);await invoke('GET protocol2 packed',packed());
 recording=true;
 for(let i=0;i<20;i++) {await invoke('GET protocol2 packed',packed());await invoke('GET legacy compatibility',request());}
 // Prepared begin for old gzip without partition marker, then actual fragments.
 const identity={owner,epoch,revision:1,device,mutation:'fixture-write'};
 for(let i=0;i<12;i++)await invoke('prepared begin legacy gzip',prepare('begin',identity));
 const base=(await invoke('prepared begin legacy gzip',prepare('begin',identity))).proof;
 const sign=async(kind,data)=>(await invoke('fragment '+kind,prepare('fragment',{owner,epoch,kind,data}))).proof;
 const bookProofs=[];const book=Object.entries(data[cards]);for(let i=0;i<book.length;i+=100)bookProofs.push(await sign(cards,Object.fromEntries(book.slice(i,i+100))));
 const history=Object.entries(data[nav].sessions),proofs=[await sign(nav,{...data[nav],sessions:{}})];for(let i=0;i<history.length;i+=3)proofs.push(await sign('sessions',Object.fromEntries(history.slice(i,i+3))));
 const parts=[{kind:cards,proofs:bookProofs},{kind:nav,proofs}];
 for(let i=0;i<6;i++){seed(legacy);await invoke('prepared commit',prepare('commit',{...identity,base,parts}));assert.equal(getRow().revision,2);const packedData=JSON.parse(getRow().payload);assert.equal(gunzipSync(Buffer.from(packedData[2],'base64')).toString(),raw.toString());}
 await invoke('prepared replay rejected',prepare('commit',{...identity,base,parts}),409);
 const current={...identity,revision:2,mutation:'fixture-next'};
 for(let i=0;i<12;i++)await invoke('prepared begin marked gzip',prepare('begin',current));
 recording=false;dump(label,raw.length);
}
rawDB.close();
console.log('Synthetic exact payload, revision and replay checks PASS; local Node CPU only, not provider measurement.');
