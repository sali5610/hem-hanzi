// Generate a release-scoped static shell; never enumerate or cache API data.
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
export async function preparePwaShell(root,{publicOfflineNavigation=false}={}){
 root=root instanceof URL?fileURLToPath(root):resolve(root);
 const files=new Set(['index.html','favicon.svg','apple-touch-icon.png','assets/hanzi-loading.gif','assets/review-kitten.webp']);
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
   if(!e.isFile()||!/\.(?:webp|png|jpe?g|gif|svg|mp3|wav|ogg|m4a)$/i.test(e.name)||files.has(name))continue;
   const bytes=await readFile(join(root,name));
   if(bytes.length>16*1024*1024)throw Error('Media exceeds per-file verification budget: '+name);
   media['/'+name.split('/').map(encodeURIComponent).join('/')]={sha:digest(bytes),bytes:bytes.length};
  }
 }
 await walk('assets');
 const orderedMedia=Object.fromEntries(Object.entries(media).sort(([a],[b])=>a<b?-1:a>b?1:0));
 const template=await readFile(new URL('./pwa-shell-worker.js',import.meta.url),'utf8');
 const version=digest(template+JSON.stringify(publicOfflineNavigation)+JSON.stringify(entries)+JSON.stringify(orderedMedia));
 const source='const PUBLIC_OFFLINE_NAVIGATION='+JSON.stringify(publicOfflineNavigation)+';\nconst RELEASE='+JSON.stringify(version)+';\nconst SHELL='+JSON.stringify(entries)+';\nconst MEDIA='+JSON.stringify(orderedMedia)+';\n'+template;
 await writeFile(join(root,'pwa-shell-sw.js'),source);
 return version;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 await preparePwaShell(process.argv[2]||new URL('../public/',import.meta.url),{publicOfflineNavigation:process.argv.includes('--qa-public-offline-navigation')});
}
