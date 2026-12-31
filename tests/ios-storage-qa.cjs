// Execute generated fixture phases in isolated JS realms with fake IndexedDB.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process'),{IDBFactory,IDBObjectStore}=require('fake-indexeddb'),{webcrypto}=require('node:crypto');
const out=fs.mkdtempSync(path.join(os.tmpdir(),'hh-iqa-'));
execFileSync(process.execPath,['scripts/prepare-ios-storage-qa.mjs',out],{stdio:'inherit'});
const db=new IDBFactory(),storage=new Map([['real-progress','untouched']]),qaKey='hh-ios-qa-c995c50-demo:phase';
const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
let completed=false;process.once('beforeExit',()=>{if(!completed)process.exitCode=1});
async function visit(start=false){
 const nodes={},listeners={},location={search:'?demo=1',hash:'',reload(){listeners.reloaded=true}};
 const ui=k=>nodes[k]??={textContent:'',dataset:{},hidden:false,disabled:false};
 const context=vm.createContext({console,Blob,File,DOMException,AbortController,URLSearchParams,IDBObjectStore,indexedDB:db,crypto:webcrypto,localStorage,location,
  navigator:{onLine:true,userAgent:'desktop',locks:{request:async(_n,_o,fn)=>fn()},serviceWorker:{controller:{postMessage(){}},register:async()=>{},ready:Promise.resolve()}},matchMedia:()=>({matches:false}),setTimeout,clearTimeout,
  document:{documentElement:{dataset:{hhHosting:'standalone'}},getElementById:k=>ui(k),querySelector:k=>ui(k),createElement:()=>({}),head:{append(el){try{run(el.src.slice(2));el.onload()}catch(e){console.error(e);el.onerror()}}}}});
 context.window=context;
 function run(file){return vm.runInContext(fs.readFileSync(path.join(out,file),'utf8'),context,{filename:file})}
 run('config.js');run('fixture.js');
 for(let i=0;i<100&&!ui('start').onclick&&!['await_offline','await_online','complete'].includes(storage.get(qaKey));i++)await new Promise(r=>setTimeout(r,5));
 if(start){assert.equal(typeof ui('start').onclick,'function');await ui('start').onclick();assert.equal(listeners.reloaded,true,ui('result').textContent);}
 else{
  for(let i=0;i<100&&!ui('instructions').textContent.includes('PASS')&&!ui('start').onclick;i++)await new Promise(r=>setTimeout(r,5));
 }
 assert.ok(!ui('instructions').textContent.includes('FAIL'),ui('result').textContent);
 return nodes;
}
(async()=>{
 await visit(true);assert.equal(storage.get(qaKey),'retry_wait');
 await visit();assert.equal(storage.get(qaKey),'await_offline');
 await visit();assert.equal(storage.get(qaKey),'await_online');
 const ui=await visit();assert.equal(storage.get(qaKey),'complete');assert.match(ui.instructions.textContent,/DEMO PASS/);
 assert.equal(storage.get('real-progress'),'untouched');
 assert.ok([...storage.keys()].every(k=>k==='real-progress'||k.startsWith('hh-ios-qa-c995c50-demo:')));
 fs.rmSync(out,{recursive:true});completed=true;console.log('iOS QA fixture generated code: 100 actions + quota abort/retry + rollback + re-upgrade + namespace separation PASS (fake IDB, not physical iOS)');
})().catch(e=>{console.error(e);process.exitCode=1});
