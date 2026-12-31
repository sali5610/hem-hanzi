// Compare the actual static bundles before allowing an inactive rollback
// version upload. Both builds must use the same reader, assets and code;
// only the explicit new-migration pause may change the bootstrap.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {rollbackBootSource} from './prepare-legacy-idb-rollback.mjs';
const read=(dir,name)=>readFileSync(resolve(dir,name),'utf8');
const json=(dir,name)=>JSON.parse(read(dir,name));
const hash=value=>createHash('sha256').update(value).digest('hex').slice(0,12);
function inspect(dir){
  const manifest=json(dir,'hh-release.json'),cloud=read(dir,'cloud-save.js');
  assert.match(manifest.release,/^[a-f0-9]{64}$/);
  assert.deepEqual(manifest.legacyStorageReaders,[1]);
  assert.equal(manifest.assets['cloud-save.js'],hash(cloud));
  const shell=read(dir,'hh-offline-shell.html');
  assert.ok(shell.includes('cloud-save.js?v='+hash(cloud)),'offline shell uses exact boot hash');
  assert.ok(shell.includes('content="'+manifest.release+'"'),'offline shell uses exact release');
  return {manifest,cloud};
}
export function checkReleasePair(primaryDir,rollbackDir){
  const main=inspect(primaryDir),fallback=inspect(rollbackDir);
  assert.equal(fallback.cloud,rollbackBootSource(main.cloud),'fallback source must differ only by migration pause');
  assert.notEqual(fallback.manifest.release,main.manifest.release);
  const assets={...main.manifest.assets,'cloud-save.js':fallback.manifest.assets['cloud-save.js']};
  assert.deepEqual(fallback.manifest.assets,assets,'other startup assets must be identical');
  return {primary:main.manifest.release,rollback:fallback.manifest.release};
}
function assets(config){return resolve(dirname(config),JSON.parse(readFileSync(config,'utf8')).assets.directory);}
const args=process.argv.slice(2);
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  assert.equal(args.length,2,'Usage: check-legacy-idb-release-pair.mjs PRIMARY_WRANGLER_JSON ROLLBACK_WRANGLER_JSON');
  const pair=checkReleasePair(assets(args[0]),assets(args[1]));
  console.log('PASS release pair',JSON.stringify(pair));
}
