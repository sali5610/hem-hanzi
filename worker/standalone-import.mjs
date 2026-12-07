// Internal operator primitive, not a public route. Use only on a separate empty
// target D1 with independent ownership verification and a pinned source backup.
import { encodeSavePayload, decodeSavePayload } from "../app/api/progress/save-codec";
import { isDeepStrictEqual } from "node:util";
const keys=["hanzi-garden-v1","hanzi-garden-progress-v2","hanzi-match-hsk-v1","hanzi-match-navigation-v1"];
const object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
function validate(source,expectedOwner,expectedRevision) {
  if(typeof expectedOwner!=="string"||!expectedOwner.trim()||expectedOwner==="guest"||!Number.isSafeInteger(expectedRevision)||expectedRevision<1)throw Error("invalid verified source");
  if(!object(source)||source.owner!==expectedOwner||source.revision!==expectedRevision||!object(source.data)||!object(source.receipts))throw Error("source mismatch");
  if(!keys.some(k=>Object.hasOwn(source.data,k))||keys.some(k=>Object.hasOwn(source.data,k)&&!object(source.data[k])&&!Array.isArray(source.data[k])))throw Error("invalid save");
  if(Object.values(source.receipts).some(v=>typeof v!=="string"))throw Error("invalid receipts");
}
export async function importLegacyBackup(db,source,verified) {
  if(verified?.mode!=="isolated-staging"||!verified.owner||!verified.revision)throw Error("migration not enabled");
  validate(source,verified.owner,verified.revision);
  const payload=await encodeSavePayload(source.data), mutation=JSON.stringify(source.receipts);
  if(new TextEncoder().encode(mutation).byteLength>64000)throw Error("receipt capacity");
  const read=()=>db.prepare("SELECT owner,revision,payload,mutation FROM player_saves WHERE owner=?").bind(verified.owner).first();
  const compare=async row=>!!row&&row.owner===verified.owner&&row.revision===verified.revision&&isDeepStrictEqual(await decodeSavePayload(row.payload),source.data)&&isDeepStrictEqual(JSON.parse(row.mutation),source.receipts);
  // Fail closed on non-identical rows, including a newer revision or a reset.
  const before=await read();
  if(before){
    if(!await compare(before))throw Error("target conflict");
    return {status:"already-present",revision:verified.revision};
  }
  const result=await db.prepare("INSERT INTO player_saves(owner,revision,payload,mutation) VALUES(?,?,?,?) ON CONFLICT(owner) DO NOTHING").bind(verified.owner,verified.revision,payload,mutation).run();
  const after=await read();
  if(!await compare(after))throw Error("target verification failed");
  return {status:result.meta.changes===1?"imported":"already-present",revision:verified.revision};
}
