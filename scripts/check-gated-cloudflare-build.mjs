// Validate generated Vite output before any cloud credential is supplied.
import assert from "node:assert/strict";
import {readFile,readdir,stat,realpath,writeFile} from "node:fs/promises";
import {resolve,dirname,relative,isAbsolute,sep} from "node:path";
const path=resolve("dist/server/wrangler.json");
const c=JSON.parse(await readFile(path,"utf8"));
// Vite's pinned older Wrangler emits legacy_env:true; Wrangler >=4.111
// rejects the field entirely. Only remove the obsolete default, never convert
// a service-environment config or select an alternate target.
assert.ok(c.legacy_env===undefined||c.legacy_env===true,"Unexpected service environment");
assert.ok(!c.env||Object.keys(c.env).length===0,"Unexpected environment override");
assert.equal(c.name,"hem-hanzi");
assert.equal(c.workers_dev,true);
assert.equal(c.preview_urls,false);
assert.equal(c.keep_vars,true);
assert.equal(c.assets?.run_worker_first,true);
assert.equal(c.assets.binding,"HH_STATIC");
assert.equal(c.assets.html_handling,"none");
assert.equal(c.assets.not_found_handling,"none");
assert.equal(c.d1_databases?.length,1);
assert.equal(c.d1_databases[0].binding,"HH_AUTH_DB");
assert.equal(c.d1_databases[0].database_id,"f725bde3-99d5-4cff-9101-6afc54eb036a");
assert.equal(c.d1_databases[0].database_name,"hem-hanzi-staging");
for(const key of ["kv_namespaces","r2_buckets","durable_objects","services","routes","queues","hyperdrive","analytics_engine_datasets"]){
  if(c[key]!==undefined)assert.ok(Array.isArray(c[key])?c[key].length===0:typeof c[key]==="object"&&Object.values(c[key]).every(v=>Array.isArray(v)&&v.length===0),"Unexpected binding or route");
}
assert.ok(!c.vars||Object.keys(c.vars).length===0,"Unexpected runtime variables in build");
const root=await realpath(resolve("dist"));
const within=p=>{const r=relative(root,p);return r!==""&&!isAbsolute(r)&&r!==".."&&!r.startsWith(".."+sep)};
const assetDir=await realpath(resolve(dirname(path),c.assets.directory));
assert.ok(within(assetDir),"Asset root outside dist");
assert.match(await readFile(resolve(assetDir,"index.html"),"utf8"),/id="app-loading"/);
assert.ok(within(await realpath(resolve(dirname(path),c.main))),"Worker entry outside dist");
let count=0,largest=0;
async function walk(dir){
 for(const e of await readdir(dir,{withFileTypes:true})){
  const p=resolve(dir,e.name);
  if(e.isDirectory())await walk(p);
  else if(e.isFile()){const n=(await stat(p)).size;count++;largest=Math.max(largest,n);}
  else throw Error("Unexpected non-file asset");
 }
}
await walk(assetDir);
assert.ok(count>1000&&count<=20000,"Asset count outside expected full-app/free-tier limits");
assert.ok(largest<=25*1024*1024,"Asset too large for Free plan");
if(Object.hasOwn(c,"legacy_env")){
 delete c.legacy_env;
 await writeFile(path,JSON.stringify(c,null,2)+"\n");
 console.log("Removed obsolete default legacy_env from validated generated config");
}
console.log("PASS: generated Worker config, dedicated D1 and gated asset routing; files",count,"largest bytes",largest);
