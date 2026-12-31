// One-shot Cloudflare QA. No production writes, no D1, no billing/plan changes.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
import {gzipSync,gunzipSync} from 'node:zlib';
import {setTimeout as sleep} from 'node:timers/promises';
import worker,{fixtureEnv,owner,epoch,hash} from '../tests/provider-cpu-temp-worker.mjs';
import {prepareFragment,certify,assemblePrepared,storedHash} from '../worker/prepared-progress.mjs';
const cards='hanzi-garden-v1',nav='hanzi-match-navigation-v1';
const token='Bearer '+randomBytes(32).toString('hex');
const localEnv={QA_GUARD_HASH:hash(token),QA_EXPIRES:String(Date.now()+420000)};
async function fixtures(){
 const book=Object.fromEntries(Array.from({length:1000},(_,i)=>['card'+i,{h:'好',p:'hǎo',m:'tốt',tier:1,seen:2,wrong:0,upgradeTimes:[{tier:1,at:123}]}]));
 const entries=Array.from({length:100},(_,i)=>{const id='s'+i;return [id,{id,context:{},activities:[{key:'words',pool:[]}],boards:{},completed:[],index:0,page:0,note:'字'.repeat(6500)}]});
 const meta={version:1,coverage:{},unlocked:1,sessions:{}};
 const raw=JSON.stringify({[cards]:book,[nav]:{...meta,sessions:Object.fromEntries(entries)}});
 const rawBytes=Buffer.from(raw);
 const legacy=JSON.stringify(['hanzi-gzip-json-v1',rawBytes.length,gzipSync(rawBytes).toString('base64')]);
 const base=await certify(fixtureEnv,owner,epoch,'base',{revision:1,hash:await storedHash(legacy),mask:9,importing:false,split:1});
 const bookProofs=[];
 const list=Object.entries(book);
 for(let i=0;i<list.length;i+=100)bookProofs.push(await prepareFragment(fixtureEnv,owner,epoch,cards,Object.fromEntries(list.slice(i,i+100))));
 const navProof=await prepareFragment(fixtureEnv,owner,epoch,nav,meta);
 const cases=[];
 for(const [label,group] of [['commit40',4],['commit100',1]]){
  const proofs=[navProof];
  for(let i=0;i<entries.length;i+=group)proofs.push(await prepareFragment(fixtureEnv,owner,epoch,'sessions',Object.fromEntries(entries.slice(i,i+group))));
  const parts=[{kind:cards,proofs:bookProofs},{kind:nav,proofs}];
  const payload=await assemblePrepared(fixtureEnv,owner,epoch,base,parts);
  assert.equal(gunzipSync(Buffer.from(JSON.parse(payload)[2],'base64')).toString(),raw);
  cases.push({label,count:20,body:{base,parts},expected:{payload},proofs:bookProofs.length+proofs.length});
 }
 const fragmentBody={kind:'sessions',data:Object.fromEntries(entries.slice(0,12))};
 cases.push({label:'fragment',count:15,body:fragmentBody,expected:await prepareFragment(fixtureEnv,owner,epoch,fragmentBody.kind,fragmentBody.data)});
 for(const [label,payload] of [['legacy',legacy],['marked',cases[1].expected.payload]])cases.push({label,count:10,body:{payload},expected:{mask:9,hash:await storedHash(payload)}});
 console.log('Fixture bytes='+rawBytes.length+' cards=1000 sessions=100 proof counts='+cases[0].proofs+','+cases[1].proofs);
 return cases;
}
const request=(base,c,i=0)=>new Request(base+'/qa/'+c.label+'/'+i,{method:'POST',headers:{authorization:token,'content-type':'application/json'},body:JSON.stringify(c.body),redirect:'error'});
async function selftest(){
 const cases=await fixtures();
 for(const c of cases){const r=await worker.fetch(request('https://fixture.invalid',c),localEnv);assert.equal(r.status,200,c.label);assert.deepEqual(await r.json(),c.expected);}
 assert.equal((await worker.fetch(request('https://fixture.invalid',cases[0]),{...localEnv,QA_EXPIRES:'0'})).status,404);
 assert.equal((await worker.fetch(request('https://fixture.invalid',cases[0]),{...localEnv,QA_GUARD_HASH:'0'.repeat(64)})).status,404);
 const tampered=structuredClone(cases[0]);tampered.body.parts[0].proofs[0].mac='0'.repeat(64);
 assert.equal((await worker.fetch(request('https://fixture.invalid',tampered),localEnv)).status,400);
 console.log('Synthetic Worker exact output, guard/expiry, tamper PASS (local Node only)');
}
if(process.argv.includes('--self-test')){await selftest();process.exit(0)}
const account=process.env.CLOUDFLARE_ACCOUNT_ID,credential=process.env.CLOUDFLARE_API_TOKEN;
const run=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT;
assert.match(account||'',/^[a-f0-9]{32}$/i);assert.ok(credential);assert.match(run||'',/^\d+$/);assert.match(attempt||'',/^\d+$/);
const name='hh-cpu-qa-'+run+'-'+attempt,ownership=run+'-'+attempt;
const marker=process.env.RUNNER_TEMP+'/hh-cpu-qa-'+ownership+'.json';
const root='https://api.cloudflare.com/client/v4',prefix='/accounts/'+account+'/workers',script=prefix+'/scripts/'+name;
const prod=prefix+'/scripts/hem-hanzi';
const active='095c9ee4-b4c6-4db4-bb5a-f42a599ad1af',rollback='c42fffa7-704e-402f-8765-4982bf1a79f1';
async function api(path,method='GET',body,allow404=false,allowGraph=false){
 const headers={Authorization:'Bearer '+credential,Accept:'application/json'};
 if(body!==undefined&&!(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body)}
 let r;
 try{r=await fetch(root+path,{method,headers,body,redirect:'error',signal:AbortSignal.timeout(20000)})}catch{throw Error('Provider connection failed')}
 if(r.status===404&&allow404)return null;
 if(!r.ok)throw Error('Provider HTTP '+r.status+' ('+method+')');
 let data;try{data=await r.json()}catch{throw Error('Provider invalid JSON')}
 if(allowGraph){if(data.errors)throw Error('Provider metric query rejected');return data.data}
 if(data.success!==true)throw Error('Provider response not successful');
 return data.result;
}
async function verifyProd(){
 const d=await api(prod+'/deployments'),rows=d.deployments;
 const latest=rows.slice().sort((a,b)=>Date.parse(b.created_on)-Date.parse(a.created_on))[0];
 assert.deepEqual(latest.versions.map(v=>[v.version_id,v.percentage]),[[active,100]],'Production baseline mismatch');
 assert.equal((await api(prod+'/versions/'+rollback)).id,rollback);
 console.log('Verified production active 100% and inactive rollback unchanged (read only)');
}
async function cleanup(){
 let saved;try{saved=JSON.parse(await readFile(marker,'utf8'))}catch(e){if(e.code==='ENOENT')return;throw Error('Cleanup marker invalid')}
 assert.deepEqual(saved,{name,ownership});
 const settings=await api(script+'/settings','GET',undefined,true);
 if(settings!==null){
  // Never delete any Worker that is not confirmed to be ours.
  assert.ok(settings.bindings?.some(b=>b.name==='QA_OWNER'&&b.type==='plain_text'&&b.text===ownership),'Cleanup ownership not confirmed; stop');
  await api(script,'DELETE');
 }
 assert.equal(await api(script+'/settings','GET',undefined,true),null,'Temporary Worker still exists');
 await unlink(marker);
 console.log('CLEANUP PASS: temporary Worker absent (404); no production write');
}
if(process.argv.includes('--cleanup')){await cleanup();process.exit(0)}
const cases=await fixtures(),expectedCount=cases.reduce((n,c)=>n+c.count,0);
const started=new Date();
let socket,tailId,tailSamples=new Map();
async function openTail(){
 try{
  const tail=await api(script+'/tails','POST',{});
  tailId=tail.id;
  const u=new URL(tail.url);
  assert.equal(u.protocol,'wss:');assert.ok(/\.(cloudflare\.com|workers\.dev)$/.test(u.hostname));
  socket=new WebSocket(u,'trace-v1');
  socket.addEventListener('message',async e=>{
   try{
    const msg=JSON.parse(typeof e.data==='string'?e.data:await e.data.text());
    const url=new URL(msg.event?.request?.url), m=url.pathname.match(/^\/qa\/(commit40|commit100|fragment|legacy|marked)\/(\d+)$/);
    if(!m)return;
    const cpu=msg.cpuTimeMs??msg.cpuTime;
    if(typeof cpu==='number'&&Number.isFinite(cpu)&&cpu>=0)tailSamples.set(m[1]+'/'+m[2],{cpu,outcome:msg.outcome,status:msg.event?.response?.status});
   }catch{}
  });
  await Promise.race([new Promise(resolve=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',resolve,{once:true})}),sleep(5000)]);
  if(socket.readyState!==1)console.log('Trace socket unavailable; aggregate metric fallback');
 }catch{console.log('Trace unavailable; aggregate metric fallback')}
}
const quant=(a,p)=>a.slice().sort((a,b)=>a-b)[Math.ceil(a.length*p)-1];
async function metrics(){
 const query='query Q($accountTag:string,$datetimeStart:string,$datetimeEnd:string,$scriptName:string){viewer{accounts(filter:{accountTag:$accountTag}){workersInvocationsAdaptive(limit:100,filter:{scriptName:$scriptName,datetime_geq:$datetimeStart,datetime_leq:$datetimeEnd}){dimensions{status} sum{requests errors} quantiles{cpuTimeP50 cpuTimeP95 cpuTimeP99} max{cpuTime}}}}}';
 const variables={accountTag:account,scriptName:name,datetimeStart:started.toISOString(),datetimeEnd:new Date().toISOString()};
 const result=await api('/graphql','POST',{query,variables},false,true);
 return result.viewer.accounts[0].workersInvocationsAdaptive;
}
let httpPass=0,gate=false;
try{
 await verifyProd();
 assert.equal(await api(script+'/settings','GET',undefined,true),null,'Temporary name already exists');
 const sub=await api(prefix+'/subdomain');
 assert.match(sub.subdomain,/^[a-z0-9][a-z0-9-]{0,62}$/);
 await writeFile(marker,JSON.stringify({name,ownership}),{flag:'wx'});
 const form=new FormData();
 const bindings=[{type:'plain_text',name:'QA_OWNER',text:ownership},{type:'plain_text',name:'QA_GUARD_HASH',text:localEnv.QA_GUARD_HASH},{type:'plain_text',name:'QA_EXPIRES',text:localEnv.QA_EXPIRES}];
 form.set('metadata',new Blob([JSON.stringify({main_module:'qa-entry.mjs',compatibility_date:'2026-05-15',compatibility_flags:['nodejs_compat'],bindings,observability:{enabled:true,head_sampling_rate:1,logs:{enabled:true,invocation_logs:true}}})],{type:'application/json'}));
 const entry=(await readFile(new URL('../tests/provider-cpu-temp-worker.mjs',import.meta.url),'utf8')).replace('../worker/prepared-progress.mjs','./prepared-progress.mjs').replace('../app/api/progress/save-codec.ts','./save-codec.mjs');
 const put=(name,source)=>form.set(name,new Blob([source],{type:'application/javascript+module'}),name);
 put('qa-entry.mjs',entry);
 for(const file of ['prepared-progress.mjs','prepared-split.mjs','portable-progress-validation.mjs']){const source=await readFile(new URL('../worker/'+file,import.meta.url),'utf8');put(file,source);console.log('Source SHA256 '+file+' '+hash(source))}
 put('save-codec.mjs',stripTypeScriptTypes(await readFile(new URL('../app/api/progress/save-codec.ts',import.meta.url),'utf8'),{mode:'strip'}));
 await api(script,'PUT',form);
 const settings=await api(script+'/settings');
 assert.deepEqual(settings.bindings.map(b=>[b.name,b.type]).sort(),bindings.map(b=>[b.name,b.type]).sort());
 assert.equal(settings.bindings.find(b=>b.name==='QA_OWNER').text,ownership);
 await api(script+'/subdomain','POST',{enabled:true,previews_enabled:false});
 const config=await api(script+'/subdomain');assert.equal(config.enabled,true);
 console.log('Temporary Worker uploaded; only three QA plain-text bindings; no D1');
 await openTail();
 const base='https://'+name+'.'+sub.subdomain+'.workers.dev';
 for(const c of cases){
  let passed=0;
  for(let i=0;i<c.count;i++){
   let r;
   try{r=await fetch(request(base,c,i),{signal:AbortSignal.timeout(20000)})}catch{console.log(c.label+' transport failure');break}
   if(r.status!==200){console.log(c.label+' unexpected HTTP '+r.status);break}
   try{assert.deepEqual(await r.json(),c.expected)}catch{console.log(c.label+' exact result mismatch');break}
   httpPass++;passed++;
  }
  console.log(c.label+' exact responses '+passed+'/'+c.count);
  if(passed!==c.count)break;
 }
 await sleep(3000);
 console.log('Correct responses '+httpPass+'/'+expectedCount+' trace correlated='+tailSamples.size);
 let traceGate=false;
 if(tailSamples.size===expectedCount){
  traceGate=true;
  for(const c of cases){
   const samples=Array.from({length:c.count},(_,i)=>tailSamples.get(c.label+'/'+i));
   assert.ok(samples.every(Boolean));
   const cpu=samples.map(s=>s.cpu);
   console.log('Trace '+c.label+' '+JSON.stringify({n:cpu.length,p50:quant(cpu,.5),p95:quant(cpu,.95),max:Math.max(...cpu),unit:'ms'}));
   traceGate&&=samples.every(s=>s.outcome==='ok'&&s.status===200&&s.cpu<=10);
  }
 }
 // Corroborate with provider aggregate; no per-user or production records.
 let rows=[];
 for(let i=0;i<4;i++){
  try{rows=await metrics()}catch{console.log('Aggregate metrics unavailable (query/permission)');break}
  if(rows.reduce((n,r)=>n+r.sum.requests,0)>=httpPass&&httpPass>0)break;
  if(i<3)await sleep(15000);
 }
 const safe=rows.map(r=>({status:r.dimensions.status,requests:r.sum.requests,errors:r.sum.errors,p50:r.quantiles.cpuTimeP50,p95:r.quantiles.cpuTimeP95,p99:r.quantiles.cpuTimeP99,max:r.max.cpuTime}));
 console.log('Aggregate CPU microseconds '+JSON.stringify(safe));
 const aggregateGate=safe.length===1&&safe[0].status==='success'&&safe[0].requests===expectedCount&&safe[0].errors===0&&Number.isFinite(safe[0].max)&&safe[0].max<=10000;
 // A complete correlated tail can stand alone unless contradictory aggregate rows exist.
 const contradictory=safe.some(r=>r.status!=='success'||r.errors!==0||r.max>10000);
 gate=httpPass===expectedCount&&!contradictory&&(traceGate||aggregateGate);
 console.log('Provider synthetic hot-path headroom '+(gate?'PASS':'NOT VERIFIED / FAIL')+'; not a full authenticated D1 route test');
}finally{
 try{socket?.close();if(tailId)await api(script+'/tails/'+encodeURIComponent(tailId),'DELETE',undefined,true)}catch{console.log('Tail cleanup deferred to Worker deletion')}
 try{await cleanup()}finally{await verifyProd()}
}
if(!gate)process.exitCode=1;
