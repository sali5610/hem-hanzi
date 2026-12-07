// Produce checksums of the exact built bytes for QA handoff, not a deployment.
// Only hashes and relative paths are recorded; no configuration values/secrets.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, relative, join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root=resolve(process.argv[2]||'dist'),out=resolve(process.argv[3]||'qa-build-manifest.json');
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(!/^[a-f0-9]{40}$/.test(sha))throw Error('invalid checkout SHA');
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=[];
async function walk(dir){
 for(const e of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
  const path=join(dir,e.name);
  if(e.isDirectory())await walk(path);
  else if(e.isFile()){
   const bytes=await readFile(path);
   files.push({path:relative(root,path).replaceAll('\\','/'),bytes:bytes.length,sha256:hash(bytes)});
  }else if(e.isSymbolicLink())throw Error('unexpected symlink in build');
 }
}
await walk(root);
if(!files.length)throw Error('empty build output');
const manifest={version:1,sourceSha:sha,files};
await writeFile(out,JSON.stringify({...manifest,digest:hash(JSON.stringify(manifest))},null,2)+'\n');
console.log('QA BUILD PROVENANCE',sha,files.length,hash(JSON.stringify(manifest)));
