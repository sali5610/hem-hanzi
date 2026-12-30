// Startup asset URLs carry content hashes; stale hashes must fail before release.
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
(async()=>{
  try{execFileSync(process.execPath,[path.join(root,'scripts/stamp-asset-versions.mjs'),'--check'],{stdio:'pipe'});}
  catch(error){assert.fail(String(error.stderr||error.message));}
  const index=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
  const cloud=fs.readFileSync(path.join(root,'public/cloud-save.js'),'utf8');
  const inline=JSON.parse(/window\.HH_ASSET_VERSIONS=(\{[^<]*\});<\/script>/.exec(index)[1]);
  const boot=JSON.parse(/for\(const src of (\['compound-notes'.*?\])\)/.exec(cloud)[1].replace(/'/g,'"')).map(s=>s+'.js');
  assert.deepEqual(Object.keys(inline).sort(),[...boot].sort(),'every boot script has exactly one hash');
  assert(index.indexOf('id="hh-asset-versions"')<index.indexOf('src="cloud-save.js'),'versions load before the bootstrap');
  const {ASSET_VERSIONS}=await import(path.join(root,'worker/asset-versions.mjs'));
  for(const [file,version] of Object.entries(inline))assert.equal(ASSET_VERSIONS[file],version);
  for(const m of index.matchAll(/(?:href|src)="([a-z0-9-]+\.(?:css|js))\?v=([^"]+)"/g))assert.equal(m[2],ASSET_VERSIONS[m[1]],m[1]);
  const {serveStandaloneAsset}=await import(path.join(root,'worker/standalone-assets.mjs'));
  const env={HH_STATIC:{fetch:async()=>new Response('x',{status:200,headers:{'Cache-Control':'public, max-age=0, must-revalidate'}})}};
  const get=async q=>(await serveStandaloneAsset(new Request('https://hh.test/app.js'+q),env)).headers.get('Cache-Control');
  assert.equal(await get('?v='+ASSET_VERSIONS['app.js']),'public, max-age=31536000, immutable');
  assert.equal(await get('?v=old-tag'),'public, max-age=0, must-revalidate','a stale URL keeps revalidating');
  assert.equal(await get(''),'public, max-age=0, must-revalidate');
  assert.equal((await serveStandaloneAsset(new Request('https://hh.test/hh-release.json?probe=abc'),env)).headers.get('Cache-Control'),'private, no-store');
  console.log('Asset versions PASS '+Object.keys(ASSET_VERSIONS).length+' hashed files, immutable only for current hash');
})().catch(error=>{console.error(error);process.exit(1);});
