const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const {cloudSaveBeforeBoot}=require('./cloud-save-source.cjs');
function makeApp(existing=new Map(),initial='#learn',legacy=null,options={}){
 const elements=new Map(),storage=new Map(existing),events={},timers=[];let timerId=0,clock=0;
 if(legacy)storage.set('hanzi-match-hsk-v1',JSON.stringify(legacy));
 function el(){const classes=new Set();return {parentElement:{classList:{toggle(){}}},dataset:{},value:'all',innerHTML:'',textContent:'',hidden:false,checked:false,disabled:false,open:false,style:{setProperty(){}},classList:{add(...names){names.forEach(n=>classes.add(n))},remove(...names){names.forEach(n=>classes.delete(n))},contains:n=>classes.has(n),toggle(n,on){const enabled=on??!classes.has(n);if(enabled)classes.add(n);else classes.delete(n);return enabled}},append(){},prepend(){},insertAdjacentHTML(position,html){if(position==='beforeend')this.innerHTML+=html;else if(position==='afterbegin')this.innerHTML=html+this.innerHTML;else throw Error('Unsupported fixture insertion: '+position)},querySelector(){return el()},querySelectorAll(){return []},addEventListener(){},setAttribute(){},focus(){},click(){this.onclick?.()},showModal(){this.open=true},close(){this.open=false},getBoundingClientRect(){return {left:0,top:0,width:100,height:100}}}}
 let hash=initial;const stack=[initial];let cursor=0;const location={get hash(){return hash},set hash(v){hash=v;stack.splice(++cursor);stack.push(v);events.hashchange?.()}};
 const history={state:null,pushState(s,t,url){this.state=s;hash=url;stack.splice(++cursor);stack.push(url)},replaceState(s,t,url){this.state=s;hash=url;stack[cursor]=url},back(){if(cursor>0){hash=stack[--cursor];this.state=null;events.popstate?.();events.hashchange?.()}}};
 // Use a native VM global and realm-local intrinsics. Cross-realm JSON/global lookups
 // are expensive for large persisted sessions; real serialization and fresh context isolation stay intact.
 const c=Object.assign(vm.createContext(vm.constants.DONT_CONTEXTIFY),{FSRS:require('ts-fsrs'),getComputedStyle:()=>({getPropertyValue:()=>'4'}),ResizeObserver:class{observe(){}},clearTimeout(id){const index=timers.findIndex(t=>t.id===id);if(index>=0)timers.splice(index,1)},console,URLSearchParams,location,history,document:{createElement(){return el()},querySelector(s){if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll(){return []},addEventListener(){},body:el()},window:{innerWidth:390,scrollY:0,scrollTo(x,y){this.scrollY=y},addEventListener(k,f){events[k]=f}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},setTimeout(f,delay=0){const id=++timerId;timers.push({id,at:clock+delay,fn:f});return id}});
 let failureKey=null,reloads=0,quotaBudget=Infinity,quotaFailures=0;
 if(options.legacyStorage){
  const write=c.localStorage.setItem;c.localStorage.setItem=(k,v)=>{
   const used=Number.isFinite(quotaBudget)?[...storage].reduce((n,[key,value])=>n+2*(key.length+value.length),0):0;
   const delta=2*(storage.has(k)?v.length-storage.get(k).length:k.length+v.length);
   if(k===failureKey&&storage.get(k)!==v||used+delta>quotaBudget){quotaFailures++;throw Object.assign(Error('fixture quota'),{name:'QuotaExceededError'});}
   write(k,v);
  };
  c.crypto=require('node:crypto').webcrypto;c.location.reload=()=>{reloads++};
  c.document.getElementById=id=>c.document.querySelector('#'+id);
  if(options.standaloneStorage){
   c.document.documentElement={dataset:{hhHosting:'standalone'}};
   if(!storage.has('hanzi-active-player'))storage.set('hanzi-active-player','quota-fixture-owner');
  }
 }else c.gameStorage=c.localStorage;
 if(options.legacyStorage){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../public/save-merge.js'),'utf8'),c);
  vm.runInContext(cloudSaveBeforeBoot(fs.readFileSync(path.join(__dirname,'../public/cloud-save.js'),'utf8'))+'\nappReady=true;schedule=()=>{};',c);
 }
 // Never inject the host Date: tests can override Date.now without leaking across apps.
 vm.runInContext("(()=>{\n const NativeDate=Date;\n function HarnessDate(...args){\n  if(!new.target)return new NativeDate(HarnessDate.now()).toString();\n  return Reflect.construct(NativeDate,args.length?args:[HarnessDate.now()],new.target);\n }\n HarnessDate.prototype=NativeDate.prototype;\n Object.defineProperty(HarnessDate.prototype,'constructor',{value:HarnessDate,writable:true,configurable:true});\n Object.defineProperties(HarnessDate,{\n  now:{value:()=>NativeDate.now(),writable:true,configurable:true},\n  parse:{value:NativeDate.parse,writable:true,configurable:true},\n  UTC:{value:NativeDate.UTC,writable:true,configurable:true}\n });\n globalThis.Date=HarnessDate;\n})()",c);
 if(Number.isFinite(options.now))vm.runInContext('Date.now=()=>'+options.now,c);
 for(const f of ['compound-notes','learning','curriculum','study-cards','hsk-data','mandarin-recordings','app','hsk','radical-notes','character-structure-data','character-structures','memory-srs','rewards','navigation','han-viet','card-gallery']){let source=fs.readFileSync(path.join(__dirname,'../public',f+'.js'),'utf8');if(f==='hsk-data'&&options.catalogueSource)source=options.catalogueSource;if(f==='memory-srs'&&options.adaptive===true)source=source.replace('const SRS_ACTIVE=false','const SRS_ACTIVE=true');if(f==='memory-srs'&&options.adaptive===false)source=source.replace('const SRS_ACTIVE=true','const SRS_ACTIVE=false');vm.runInContext(source,c,{filename:f+'.js'});}
 const run=s=>vm.runInContext(s,c);run('progress.sound=false;progress.autoDetail=false;');function advance(ms){
 const end=clock+ms;
 timers.sort((a,b)=>a.at-b.at);
 while(timers.length && timers[0].at<=end){
  const timer=timers.shift();clock=timer.at;timer.fn();
  timers.sort((a,b)=>a.at-b.at);
 }
 clock=end;
}
return {run,storage,elements,advance,setFailureKey:key=>{failureKey=key},setQuotaBudget:bytes=>{quotaBudget=bytes},quotaFailures:()=>quotaFailures,reloads:()=>reloads,flush(){while(timers.length)advance(Math.max(...timers.map(t=>t.at))-clock)}};
}
module.exports = {makeApp};
