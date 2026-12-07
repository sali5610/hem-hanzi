// Local migration foundation. No production caller or HTTP entrypoint.
import { decodeSavePayload } from "../save-codec";
import { packRecord, unpackRecord, writeStagedRecord } from "./repository";
import { buildIdentityRegistry, legacyToRecords, recordsToLegacy } from "../../../../public/storage-model-v2.mjs";
import { LEGACY_CARD_DESCRIPTORS, LEGACY_RADICALS, LEGACY_RADICAL_FORMS } from "./legacy-catalog.mjs";
type Source={revision:number,payload:string,mutation:string};
type Migration={source_revision:number,source_epoch:string,source_digest:string,expected_records:number,next_index:number,verified_index:number,status:string,source_receipts_json:string};
const migrationRegistry=buildIdentityRegistry([
 ...LEGACY_CARD_DESCRIPTORS.map(([senseId,h,kind,legacyAlias])=>({senseId,h,kind,legacyAlias,hsk:true})),
 ...LEGACY_RADICALS.map(h=>({h,senseId:'radical-'+h,kind:'radical',radical:true,hsk:true}))
],LEGACY_RADICAL_FORMS);
async function migrationHash(value:string){
 return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))].map(v=>v.toString(16).padStart(2,'0')).join('');
}
async function sourceSnapshot(db:D1Database,owner:string){
 const row=await db.prepare('SELECT revision,payload,mutation FROM player_saves WHERE owner=?').bind(owner).first<Source>();
 if(!row||!Number.isSafeInteger(row.revision)||row.revision<1)throw Error('Invalid legacy source');
 const receipts=JSON.parse(row.mutation);
 if(!receipts||typeof receipts!=='object'||Array.isArray(receipts)||(receipts.reset!==undefined&&typeof receipts.reset!=='string'))throw Error('Invalid receipts');
 const epoch=receipts.reset??'',save=await decodeSavePayload(row.payload);
 const digest=await migrationHash(JSON.stringify([row.revision,row.payload,row.mutation]));
 const bundle=legacyToRecords(save,migrationRegistry,{revision:row.revision,resetEpoch:epoch,receipts});
 if(JSON.stringify(recordsToLegacy(bundle).save)!==JSON.stringify(save))throw Error('Lossy projection');
 return {row,epoch,digest,bundle};
}
async function migrationStatus(db:D1Database,owner:string,generation:string){
 return db.prepare('SELECT * FROM hh_v2_migrations WHERE owner=? AND generation=?').bind(owner,generation).first<Migration>();
}
type Snapshot=Awaited<ReturnType<typeof sourceSnapshot>>;
function sameSource(m:Migration,s:Snapshot){
 return m.source_revision===s.row.revision&&m.source_epoch===s.epoch&&m.source_digest===s.digest&&m.source_receipts_json===s.row.mutation&&m.expected_records===s.bundle.records.length;
}
const sourceExists="EXISTS(SELECT 1 FROM player_saves p WHERE p.owner=? AND p.revision=? AND p.payload=? AND p.mutation=?)";
function sourceArgs(owner:string,s:Snapshot){return [owner,s.row.revision,s.row.payload,s.row.mutation] as const;}
export async function beginMigration(db:D1Database,owner:string,generation:string){
 if(!owner||!generation||generation.length>128)throw Error('Invalid migration identity');
 const s=await sourceSnapshot(db,owner),prior=await migrationStatus(db,owner,generation);
 if(prior){if(!sameSource(prior,s)||prior.status==='failed')throw Error('Source changed or migration failed');return prior;}
 await db.batch([
 db.prepare("INSERT INTO hh_v2_accounts(owner,generation,state,revision,reset_epoch) VALUES((SELECT owner FROM player_saves WHERE owner=? AND revision=? AND payload=? AND mutation=?),?,'staging',?,?)").bind(...sourceArgs(owner,s),generation,s.row.revision,s.epoch),
 db.prepare("INSERT INTO hh_v2_migrations(owner,generation,source_revision,source_epoch,source_digest,expected_records,source_receipts_json,status) VALUES(?,?,?,?,?,?,?,'staging')").bind(owner,generation,s.row.revision,s.epoch,s.digest,s.bundle.records.length,s.row.mutation)
 ]);
 return (await migrationStatus(db,owner,generation))!;
}
async function storedRecord(db:D1Database,owner:string,generation:string,id:string){
 const row=await db.prepare('SELECT * FROM hh_v2_records WHERE owner=? AND generation=? AND record_id=?').bind(owner,generation,id).first<any>();
 if(!row)return null;
 const parts=row.parts?await db.prepare('SELECT part,data_base64 FROM hh_v2_chunks WHERE owner=? AND generation=? AND record_id=? ORDER BY part').bind(owner,generation,id).all<{part:number,data_base64:string}>():{results:[]};
 if(parts.results.some((p,i)=>p.part!==i))throw Error('Missing chunk ordinal');
 return {row,value:await unpackRecord(row,parts.results.map(p=>p.data_base64))};
}
async function checkRecord(db:D1Database,owner:string,generation:string,record:any){
 const expected=await packRecord(record),existing=await storedRecord(db,owner,generation,expected.id);
 if(!existing)return false;
 if(existing.row.digest!==expected.digest||JSON.stringify(existing.value)!==JSON.stringify(record))throw Error('Staged record mismatch');
 return true;
}
export async function advanceMigration(db:D1Database,owner:string,generation:string,limit=4){
 if(!Number.isSafeInteger(limit)||limit<1||limit>4)throw Error('Invalid batch limit');
 const s=await sourceSnapshot(db,owner),m=await migrationStatus(db,owner,generation);
 if(!m||!sameSource(m,s)||m.status==='failed')throw Error('Source changed or migration missing');
 if(m.status==='verified')return m;
 const records=s.bundle.records;
 if(m.next_index<records.length){
  let end=m.next_index,statementBudget=35;
  while(end<Math.min(m.next_index+limit,records.length)){
   const packed=await packRecord(records[end]);
   if(end>m.next_index&&packed.parts.length+3>statementBudget)break;
   if(!await checkRecord(db,owner,generation,records[end]))await writeStagedRecord(db,owner,generation,records[end]);
   statementBudget-=packed.parts.length+3;end++;
  }
  // Interrupted record commit before this CAS is safe: next call checks exact bytes.
  const r=await db.prepare(`UPDATE hh_v2_migrations SET next_index=? WHERE owner=? AND generation=? AND next_index=? AND status='staging' AND ${sourceExists}`).bind(end,owner,generation,m.next_index,...sourceArgs(owner,s)).run();
  if(!r.meta.changes)throw Error('Cursor or source changed');
 }else if(m.verified_index<records.length){
  const end=Math.min(m.verified_index+limit,records.length);
  for(let i=m.verified_index;i<end;i++)if(!await checkRecord(db,owner,generation,records[i]))throw Error('Missing staged record');
  const r=await db.prepare(`UPDATE hh_v2_migrations SET verified_index=? WHERE owner=? AND generation=? AND verified_index=? AND status='staging' AND ${sourceExists}`).bind(end,owner,generation,m.verified_index,...sourceArgs(owner,s)).run();
  if(!r.meta.changes)throw Error('Verification cursor or source changed');
 }else{
  const result=await db.batch([
   db.prepare(`UPDATE hh_v2_accounts SET state='verified' WHERE owner=? AND generation=? AND state='staging' AND ${sourceExists} AND (SELECT count(*) FROM hh_v2_records WHERE owner=? AND generation=?)=? AND EXISTS(SELECT 1 FROM hh_v2_migrations WHERE owner=? AND generation=? AND status='staging' AND next_index=expected_records AND verified_index=expected_records)`).bind(owner,generation,...sourceArgs(owner,s),owner,generation,m.expected_records,owner,generation),
   db.prepare("UPDATE hh_v2_migrations SET status='verified' WHERE owner=? AND generation=? AND status='staging' AND EXISTS(SELECT 1 FROM hh_v2_accounts WHERE owner=? AND generation=? AND state='verified')").bind(owner,generation,owner,generation)
  ]);
  if(!result[0].meta.changes||!result[1].meta.changes)throw Error('Verification precondition failed');
 }
 return (await migrationStatus(db,owner,generation))!;
}
export async function activateVerifiedMigration(db:D1Database,owner:string,generation:string){
 const s=await sourceSnapshot(db,owner),m=await migrationStatus(db,owner,generation);
 if(!m||m.status!=='verified'||!sameSource(m,s))throw Error('Not verified or source changed');
 const r=await db.prepare(`UPDATE hh_v2_accounts SET state='active' WHERE owner=? AND generation=? AND state='verified' AND ${sourceExists}
 AND (SELECT count(*) FROM hh_v2_records WHERE owner=? AND generation=?)=?
 AND (SELECT count(*) FROM sqlite_master WHERE type='trigger' AND name IN ('hh_v2_block_legacy_insert','hh_v2_block_legacy_update','hh_v2_block_legacy_delete'))=3`).bind(owner,generation,...sourceArgs(owner,s),owner,generation,m.expected_records).run();
 if(!r.meta.changes)throw Error('Cutover precondition failed');
}
export async function abandonMigration(db:D1Database,owner:string,generation:string){
 const r=await db.prepare("UPDATE hh_v2_migrations SET status='failed' WHERE owner=? AND generation=? AND status!='failed' AND EXISTS(SELECT 1 FROM hh_v2_accounts WHERE owner=? AND generation=? AND state!='active')").bind(owner,generation,owner,generation).run();
 if(!r.meta.changes)throw Error('Cannot abandon active or missing migration');
}
