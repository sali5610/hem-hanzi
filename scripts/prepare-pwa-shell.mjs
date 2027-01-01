// Generate a release-scoped static shell; never enumerate or cache API data.
import {readdir,readFile,writeFile,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
export async function preparePwaShell(root,{publicOfflineNavigation=false,standaloneOfflineNavigation=false}={}){
 root=root instanceof URL?fileURLToPath(root):resolve(root);
 const shellName=standaloneOfflineNavigation?'hh-offline-shell.html':'index.html';
 if(standaloneOfflineNavigation){
  const index=await readFile(join(root,'index.html'),'utf8');
  // Unlike the authenticated HTML response, this generated file is static and
  // contains no user/session data. The client still checks owner/epoch at boot.
  await writeFile(join(root,shellName),index.replace(/<html(?=[\s>])/,'<html data-hh-hosting="standalone"'));
 }
 const files=new Set([shellName,'favicon.svg','apple-touch-icon.png','assets/hanzi-loading.gif','assets/review-kitten.webp']);
 for(const entry of await readdir(root,{withFileTypes:true})){
  if(entry.isFile()&&/\.(?:js|mjs|css)$/.test(entry.name)&&entry.name!=='pwa-shell-sw.js')files.add(entry.name);
 }
 for(const name of await readdir(join(root,'assets/pho')))if(/\.(?:svg|webp)$/.test(name))files.add('assets/pho/'+name);
 for(const name of [...files].filter(n=>n.endsWith('.css'))){
  const css=await readFile(join(root,name),'utf8');
  for(const m of css.matchAll(/url\(\s*['"]?(assets\/[^'")?#\s]+)['"]?\s*\)/g))files.add(m[1]);
 }
 const entries={};
 for(const name of [...files].sort())entries['/'+name]=digest(await readFile(join(root,name)));
 const media={};
 async function walk(dir){
  for(const e of await readdir(join(root,dir),{withFileTypes:true})){
   const name=dir+'/'+e.name;
   if(e.isDirectory()){await walk(name);continue;}
   if(!e.isFile()||!/\.(?:webp|png|jpe?g|gif|svg|mp3|wav|ogg|m4a|avif|json|woff2?)$/i.test(e.name)||files.has(name))continue;
   const bytes=await readFile(join(root,name));
   if(bytes.length>16*1024*1024)throw Error('Media exceeds per-file verification budget: '+name);
   // Explicit namespace for new curriculum assets: on-demand only, never part of HSK1 prewarm.
   const onDemand=/^assets\/curriculum\/hsk(?:[2-9]|[1-9]\d+)\//.test(name);
   media['/'+name.split('/').map(encodeURIComponent).join('/')]={sha:digest(bytes),bytes:bytes.length,...(onDemand?{onDemand:true}:{})};
  }
 }
 await walk('assets');
 const orderedMedia=Object.fromEntries(Object.entries(media).sort(([a],[b])=>a<b?-1:a>b?1:0));
 const template=await readFile(new URL('./pwa-shell-worker.js',import.meta.url),'utf8');
 // Bind storage compatibility to the boot code in this exact release, not
 // to a manually copied capability in the worker or deployment environment.
 let legacyStorageReaders=[];
 if(standaloneOfflineNavigation&&files.has('cloud-save.js')){
  const boot=await readFile(join(root,'cloud-save.js'),'utf8');
  const match=/^const legacyIDBReadVersions=(\[[0-9, ]*\]);$/m.exec(boot);
  if(match){const versions=JSON.parse(match[1]);if(versions.every(v=>Number.isSafeInteger(v)&&v>0))legacyStorageReaders=[...new Set(versions)];}
 }
 const version=digest(template+JSON.stringify([publicOfflineNavigation,standaloneOfflineNavigation,legacyStorageReaders])+JSON.stringify(entries)+JSON.stringify(orderedMedia));
 // Derive the release from the canonical source before stamping it into the
 // offline document, then verify/cache the exact stamped bytes. The public
 // release manifest is deliberately NOT included in the SW cache allowlist.
 if(standaloneOfflineNavigation){
  const shellPath=join(root,shellName);
  const canonical=await readFile(shellPath,'utf8');
  const stamped=canonical.replace(/<html[^>]*>/,tag=>tag+'<meta name="hh-shell-release" content="'+version+'">');
  if(stamped===canonical)throw Error('Cannot stamp offline shell release');
  await writeFile(shellPath,stamped);
  entries['/'+shellName]=digest(stamped);
  const assets=Object.fromEntries(Object.entries(entries).filter(([path])=>/^\/[a-zA-Z0-9_-]+\.(?:js|css)$/.test(path)).map(([path,sha])=>[path.slice(1),sha.slice(0,12)]));
  await writeFile(join(root,'hh-release.json'),JSON.stringify({release:version,assets,legacyStorageReaders}));
 }else await rm(join(root,'hh-release.json'),{force:true});
 const source='const PUBLIC_OFFLINE_NAVIGATION='+JSON.stringify(publicOfflineNavigation)+';\nconst STANDALONE_OFFLINE_NAVIGATION='+JSON.stringify(standaloneOfflineNavigation)+';\nconst LEGACY_STORAGE_READERS='+JSON.stringify(legacyStorageReaders)+';\nconst RELEASE='+JSON.stringify(version)+';\nconst SHELL='+JSON.stringify(entries)+';\nconst MEDIA='+JSON.stringify(orderedMedia)+';\n'+template;
 await writeFile(join(root,'pwa-shell-sw.js'),source);
 return version;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 await preparePwaShell(process.argv[2]||new URL('../public/',import.meta.url),{publicOfflineNavigation:process.argv.includes('--qa-public-offline-navigation'),standaloneOfflineNavigation:process.argv.includes('--standalone-offline-navigation')});
}
