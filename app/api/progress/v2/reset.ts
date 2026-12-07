// Internal reset primitive. No HTTP route or live caller. Explicit reset only.
import { activeAccount, packRecord } from "./repository";
type ResetRequest={generation:string,epoch:string,baseRevision:number,resetId:string,confirmed:true};
type ResetReceipt={old_epoch:string,base_revision:number,new_epoch:string,revision:number};
async function priorReset(db:D1Database,owner:string,input:ResetRequest){
 return db.prepare("SELECT old_epoch,base_revision,new_epoch,revision FROM hh_v2_reset_receipts WHERE owner=? AND generation=? AND reset_id=?").bind(owner,input.generation,input.resetId).first<ResetReceipt>();
}
export async function resetActiveProgress(db:D1Database,owner:string,input:ResetRequest){
 if(!input||input.confirmed!==true||typeof owner!=='string'||!owner||typeof input.generation!=='string'||!input.generation||input.generation.length>128||typeof input.epoch!=='string'||input.epoch.length>128||!Number.isSafeInteger(input.baseRevision)||input.baseRevision<0||typeof input.resetId!=='string'||!input.resetId||input.resetId.length>64)throw Error('invalid-reset');
 const {generation,epoch,baseRevision,resetId}=input;
 const reply=(r:ResetReceipt)=>({version:2,owner,generation,resetId,epoch:r.new_epoch,revision:r.revision,cursor:0});
 const account=await activeAccount(db,owner);
 if(!account||account.generation!==generation)throw Error('generation-changed');
 const prior=await priorReset(db,owner,input);
 if(prior){
  if(prior.old_epoch!==epoch||prior.base_revision!==baseRevision)throw Error('reset-id-reused');
  if(account.reset_epoch!==prior.new_epoch)throw Error('generation-changed');
  return reply(prior); // lost response: do not erase post-reset learning
 }
 if(account.reset_epoch!==epoch)throw Error('generation-changed');
 if(account.revision!==baseRevision)throw Error('revision-conflict');
 const nextEpoch=crypto.randomUUID(),revision=baseRevision+1;
 if(!Number.isSafeInteger(revision))throw Error('counter-overflow');
 const root={path:[],kind:'save-root',keys:[],children:[],fields:[]};
 const p=await packRecord(root);
 // Guard first. The temporary verified state exists ONLY inside the atomic
 // D1 batch, allowing deletion of the retained legacy row while the fence
 // remains active to every other request before and after the transaction.
 const fence="(SELECT owner FROM hh_v2_accounts WHERE owner=? AND generation=? AND state='active' AND reset_epoch=? AND revision=?)";
 const q=(sql:string)=>db.prepare(sql).bind(owner,generation);
 const statements=[
  db.prepare(`INSERT INTO hh_v2_reset_receipts(owner,generation,reset_id,old_epoch,base_revision,new_epoch,revision) VALUES(${fence},?,?,?,?,?,?)`).bind(owner,generation,epoch,baseRevision,generation,resetId,epoch,baseRevision,nextEpoch,revision),
  q("UPDATE hh_v2_accounts SET state='verified' WHERE owner=? AND generation=?"),
  db.prepare("DELETE FROM player_saves WHERE owner=?").bind(owner),
  q("DELETE FROM hh_v2_uploads WHERE owner=? AND generation=?"),
  q("DELETE FROM hh_v2_chunks WHERE owner=? AND generation=?"),
  q("DELETE FROM hh_v2_records WHERE owner=? AND generation=?"),
  q("DELETE FROM hh_v2_changes WHERE owner=? AND generation=?"),
  q("DELETE FROM hh_v2_receipts WHERE owner=? AND generation=?"),
  q("DELETE FROM hh_v2_migrations WHERE owner=? AND generation=?"),
  db.prepare("INSERT INTO hh_v2_records(owner,generation,record_id,path_json,kind,bytes,digest,parts,inline_json) VALUES(?,?,?,?,?,?,?,?,?)").bind(owner,generation,p.id,p.path,root.kind,p.bytes,p.digest,0,p.inline),
  db.prepare("UPDATE hh_v2_accounts SET state='active',reset_epoch=?,revision=?,change_cursor=0 WHERE owner=? AND generation=?").bind(nextEpoch,revision,owner,generation)
 ];
 try{await db.batch(statements);}
 catch(e){
  const current=await activeAccount(db,owner),replay=await priorReset(db,owner,input);
  if(replay&&replay.old_epoch===epoch&&replay.base_revision===baseRevision&&current?.generation===generation&&current.reset_epoch===replay.new_epoch)return reply(replay);
  if(!current||current.generation!==generation||current.reset_epoch!==epoch)throw Error('generation-changed');
  if(current.revision!==baseRevision)throw Error('revision-conflict');
  throw e;
 }
 return reply({old_epoch:epoch,base_revision:baseRevision,new_epoch:nextEpoch,revision});
}
