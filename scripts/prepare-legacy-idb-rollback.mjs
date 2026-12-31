// Explicit, deterministic build variant. Use only on a disposable checkout
// of the QA-passed source (or an isolated test fixture), never on production
// storage. A rollback may stop NEW migrations; it must retain the exact
// reader/codec, existing migration recovery, CAS and write path.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {dirname,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const active='const legacyIDBMigrationEnabled=true;';
const paused='const legacyIDBMigrationEnabled=false;';
export function rollbackBootSource(boot){
  if(boot.split(active).length!==2||boot.includes(paused)||
     !/^const legacyIDBReadVersions=\[1\];$/m.test(boot)||
     !boot.includes('if(!record.manifest){\n        if(!legacyIDBMigrationEnabled)return;')||
     !boot.includes('!HH-LOCAL-LZ1:'))throw Error('Unexpected legacy IDB source; refusing to prepare an incompatible rollback');
  return boot.replace(active,paused);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const args=process.argv.slice(2);
  if(args[0]!=='--prepare'||!(args.length===1||args.length===3&&args[1]==='--root'))throw Error('Usage: prepare-legacy-idb-rollback.mjs --prepare [--root isolated-checkout]');
  const scriptDir=dirname(fileURLToPath(import.meta.url));
  const root=args.length===3?resolve(args[2]):resolve(scriptDir,'..');
  const boot=resolve(root,'public/cloud-save.js');
  writeFileSync(boot,rollbackBootSource(readFileSync(boot,'utf8')));
  execFileSync(process.execPath,[resolve(scriptDir,'stamp-asset-versions.mjs'),'--root',root],{stdio:'inherit'});
  execFileSync(process.execPath,[resolve(scriptDir,'stamp-asset-versions.mjs'),'--root',root,'--check'],{stdio:'inherit'});
  console.log('Prepared reader-compatible rollback: new legacy IDB migrations paused');
}
