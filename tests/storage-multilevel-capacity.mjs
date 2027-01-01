// Synthetic capacity qualification. Never read learner data or contact D1.
// 2k/5k/10k are workload targets, not claimed official HSK vocabulary counts.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {makeScaleFixture,curriculumScaleCount} from './storage-scale-fixture.mjs';
import {LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS} from '../public/storage-legacy-catalog.mjs';
import {legacyIdentityRegistry} from '../public/storage-legacy-registry.mjs';
import {legacyToRecords,recordsToLegacy} from '../public/storage-model-v2.mjs';
import {recordDelta} from '../public/storage-rebase-v2.mjs';
const registry=legacyIdentityRegistry();
const base=curriculumScaleCount(LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS,registry);
const extra=Array.from({length:1500},(_,i)=>['multilevel-fixture-'+i,'水','character']);
const largeRegistry=legacyIdentityRegistry(extra);
const expanded=curriculumScaleCount(LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS,largeRegistry);
assert(expanded>base,'compiled additional senses increase the test size');
assert(expanded>=new Set(largeRegistry.aliases.values()).size,'no undersized qualification');
for(const [alias,id] of registry.aliases)assert.equal(largeRegistry.aliases.get(alias),id,'existing HSK1 identity unchanged');
assert.equal(curriculumScaleCount(LEGACY_CARD_DESCRIPTORS,LEGACY_RADICALS,legacyIdentityRegistry(extra)),expanded);
console.log(JSON.stringify({catalogueTarget:base,syntheticExpandedTarget:expanded,existingAliases:registry.aliases.size,identity:'PASS'}));
if(!process.argv.includes('--catalogue-only')){
 const {encodeSavePayload,decodeSavePayloadWithJson,SaveCapacityError,SAVE_STORED_LIMIT,SAVE_DECODED_LIMIT}=await import('../app/api/progress/save-codec.ts');
 const catalogueOnly=process.argv.includes('--catalogue-capacity');
 for(const count of catalogueOnly?[base]:[...new Set([base,2000,5000,10000])].sort((a,b)=>a-b)){
  const start=performance.now(),source=makeScaleFixture({count,matureCards:100,matureReviews:24}),raw=JSON.stringify(source);
  const report={cards:count,rawBytes:Buffer.byteLength(raw),storedLimit:SAVE_STORED_LIMIT,decodedLimit:SAVE_DECODED_LIMIT};
  const codecCpu=process.cpuUsage();
  try{
   const payload=await encodeSavePayload(source);
   assert.equal((await decodeSavePayloadWithJson(payload)).json,raw,'legacy codec must preserve exact bytes');
   report.legacy='exact';report.storedBytes=Buffer.byteLength(payload);
  }catch(error){
   if(!(error instanceof SaveCapacityError))throw error;
   report.legacy='CAPACITY LIMIT (not a pass)';
  }
  const cpuMs=t=>{const c=process.cpuUsage(t);return Math.round((c.user+c.system)/1000)};
  report.localCodecCpuMs=cpuMs(codecCpu);const modelCpu=process.cpuUsage();
  const model=legacyToRecords(source,registry,{});
  const restored=recordsToLegacy(model).save;
  assert.equal(JSON.stringify(restored),raw,'lossless V2 model');
  const modified=structuredClone(restored);modified['hanzi-match-navigation-v1'].sessions['scale-session-99'].boards['0:0'].matched=2;
  const next=legacyToRecords(modified,registry,{});
  const delta=recordDelta(model.records,next.records);
  assert.equal(delta.puts.length,1,'one changed board, not an entire save');
  assert.equal(delta.deletes.length,0);
  report.records=model.records.length;report.v2Model='exact';report.deltaPuts=delta.puts.length;report.localModelCpuMs=cpuMs(modelCpu);report.localWallMs=Math.round(performance.now()-start);
  console.log(JSON.stringify(report));
  if(report.legacy!=='exact'&&count===base)process.exitCode=1;
 }
 if(catalogueOnly)process.exit(process.exitCode||0);
 // Boundary probes are deliberately worse than the ordinary fixture.
 // The currently shipped legacy single-row representation cannot admit all
 // future workloads; a clean rejection is not capacity qualification.
 const history=makeScaleFixture({count:5000,reviewCount:8,matureCards:100,matureReviews:24});
 const rawHistory=JSON.stringify(history),historyBytes=Buffer.byteLength(rawHistory);
 assert(historyBytes>SAVE_DECODED_LIMIT,'fixture must cross decoded bound');
 await assert.rejects(encodeSavePayload(history),SaveCapacityError);
 assert.equal(JSON.stringify(history),rawHistory,'capacity rejection does not mutate source');
 let seed=0x12345678;
 const noise=Buffer.alloc(1800000);
 for(let i=0;i<noise.length;i++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;noise[i]=seed&255}
 const incompressible=makeScaleFixture({count:1000,matureCards:100,matureReviews:24});
 incompressible['hanzi-match-navigation-v1'].sessions['scale-session-99'].note=noise.toString('base64');
 const rawNoisy=JSON.stringify(incompressible),noisyBytes=Buffer.byteLength(rawNoisy);
 assert(noisyBytes<SAVE_DECODED_LIMIT,'fixture isolates stored-row limit');
 await assert.rejects(encodeSavePayload(incompressible),SaveCapacityError);
 assert.equal(JSON.stringify(incompressible),rawNoisy,'stored-bound rejection does not mutate source');
 console.log(JSON.stringify({legacyDecodedBoundary:historyBytes,legacyStoredBoundaryRawBytes:noisyBytes,legacy:'expected capacity rejection; source intact',production:'not qualified'}));
}
