/* Staging-only isolated native storage fixture. Never include in public/ or production build. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {cloudSaveBeforeBoot} from '../tests/cloud-save-source.cjs';
import {rollbackBootSource} from './prepare-legacy-idb-rollback.mjs';
const sha='c995c508136b187f25980099bed52751570b3769';
const hashes={'cloud-save.js':'e1074ca951eda8688474a0d5162db6b649ace11168ffa5f4bf9ea1c12f044b2a','save-merge.js':'f50bed7dcd50e6f9909f25f9affd75e76e36f77b0e792e56fc517f5866254914'};
const out=path.resolve(process.argv[2]||'staging-public/qa-ios');
const dbName='hh-ios-qa-'+sha.slice(0,7);
const src={};
for(const [name,hash] of Object.entries(hashes)){
  src[name]=fs.readFileSync(path.join('public',name),'utf8');
  if(createHash('sha256').update(src[name]).digest('hex')!==hash){if(process.argv[2])throw Error('QA fixture candidate mismatch: '+name);console.log('Skipping pinned iOS QA fixture for a different candidate: '+name);process.exit(0);}
}
fs.mkdirSync(out,{recursive:true});
const write=(name,body)=>fs.writeFileSync(path.join(out,name),body);
function isolate(s){
  for(const [a,b] of [['const rawStore=localStorage;','const rawStore=qaStorage;'],["indexedDB.open('hanzi-sync-metadata',1)",'indexedDB.open(QA_DB,1)'],["'hem-hanzi-legacy-idb-migration'","QA_DB+'-migration'"]]){
    if(s.split(a).length!==2)throw Error('QA source contract changed: '+a);
    s=s.replace(a,b);
  }
  return s;
}
write('normal.js',isolate(cloudSaveBeforeBoot(src['cloud-save.js'])));
write('rollback.js',isolate(cloudSaveBeforeBoot(rollbackBootSource(src['cloud-save.js']))));
write('save-merge.js',src['save-merge.js']);
write('fixture.js',fs.readFileSync('tests/ios-storage-qa-fixture.js','utf8'));
write('runner.js',fs.readFileSync('tests/ios-storage-qa-runner.js','utf8'));
write('config.js','const QA_SHA='+JSON.stringify(sha)+';const QA_DB='+JSON.stringify(dbName)+"+(new URLSearchParams(location.search).get('demo')==='1'?'-demo':'');");
write('index.html',`<!doctype html><html lang="vi" data-hh-hosting="standalone"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="apple-mobile-web-app-capable" content="yes"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"><link rel="manifest" href="./manifest.webmanifest"><title>Hẻm Hanzi · QA iPhone</title><style>body{font:17px/1.6 system-ui,sans-serif;background:#f1ebdc;color:#3b3026;margin:24px;max-width:560px}button{font:inherit;padding:12px 20px;color:white;background:#903a2a;border:0;border-radius:10px}pre{white-space:pre-wrap;overflow-wrap:anywhere}button:disabled{opacity:.45}</style></head><body><h1>QA iPhone · LOCAL-QUOTA</h1><p>Chỉ dữ liệu giả trên staging. Không đăng nhập, không đọc hay đồng bộ tiến trình thật.</p><p id="instructions">Đang kiểm tra môi trường…</p><button id="start" hidden>Bắt đầu kiểm thử</button><pre id="result" aria-live="polite"></pre><div hidden><span id="save-status"></span><span id="sync-now"></span></div><script src="./config.js"></script><script src="./fixture.js"></script></body></html>`);
write('manifest.webmanifest',JSON.stringify({name:'Hẻm Hanzi QA iPhone',short_name:'Hanzi QA',start_url:'./index.html',scope:'./',display:'standalone',background_color:'#f1ebdc',theme_color:'#f1ebdc'}));
const files=['index.html','config.js','fixture.js','runner.js','save-merge.js','normal.js','rollback.js','manifest.webmanifest'];
const cache='hh-ios-qa-'+createHash('sha256').update(files.map(f=>fs.readFileSync(path.join(out,f))).join('\n')).digest('hex').slice(0,16);
write('sw.js',`const cache=${JSON.stringify(cache)},files=${JSON.stringify(files)},urls=files.map(f=>new URL(f,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(urls)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;const href=e.request.mode==='navigate'?urls[0]:u.href;if(!urls.includes(href))return;e.respondWith(caches.open(cache).then(c=>c.match(href)).then(r=>r||Response.error()));});`);
console.log('Prepared staging-only native QA for '+sha+' (isolated namespace and offline shell)');
