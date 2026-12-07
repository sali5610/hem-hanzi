// Local operator only: no credentials, backup, or response payload in logs or Git.
import {readFileSync,realpathSync} from "node:fs";
import {resolve,relative,isAbsolute,sep} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import ts from "typescript";
import {STAGING_DB,UUID} from "./standalone-staging-config.mjs";
const sha=bytes=>createHash("sha256").update(bytes).digest("hex");
const object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
export function verifyInput(bytes,expected) {
  if(!/^[a-f0-9]{64}$/.test(expected.digest||"")||sha(bytes)!==expected.digest)throw Error("backup digest mismatch");
  const value=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
  if(!expected.owner||expected.owner==="guest"||!Number.isSafeInteger(expected.revision)||expected.revision<1||!object(value)||value.owner!==expected.owner||value.revision!==expected.revision||!object(value.data)||!object(value.receipts))throw Error("backup identity mismatch");
  return value;
}
export function remoteD1({account,id,token,fetcher=fetch}) {
  if(!/^[a-f0-9]{32}$/i.test(account||"")||!UUID.test(id||"")||id==="00000000-0000-4000-8000-000000000000"||!token)throw Error("invalid target credentials");
  const root="https://api.cloudflare.com/client/v4/accounts/"+account+"/d1/database/"+id;
  async function request(path,body){
    const r=await fetcher(root+path,{method:body?"POST":"GET",redirect:"error",signal:AbortSignal.timeout(30000),headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
    if(!r.ok)throw Error("Cloudflare request rejected");
    const v=await r.json();
    if(v.success!==true)throw Error("Cloudflare operation failed");
    return v.result;
  }
  return {
    async check(){
      const meta=await request("");
      if(meta?.uuid!==id||meta?.name!==STAGING_DB)throw Error("target not dedicated staging DB");
    },
    prepare(sql){
      return {bind(...params){
        async function query(){
          const results=await request("/query",{sql,params});
          if(!Array.isArray(results)||results.length!==1||results[0].success!==true||!Array.isArray(results[0].results))throw Error("invalid query response");
          return results[0];
        }
        return {async first(){return (await query()).results[0]??null},async run(){return query()}};
      }};
    }
  };
}
async function main(){
  const [mode,path]=process.argv.slice(2);
  if(!["check","import"].includes(mode)||!path||process.argv.length!==4)throw Error("usage");
  if(process.env.CI)throw Error("private operator only");
  const root=realpathSync(process.cwd()),input=realpathSync(path),rel=relative(root,input);
  if(!isAbsolute(rel)&&rel!==".."&&!rel.startsWith(".."+sep))throw Error("backup must be outside checkout");
  const bytes=readFileSync(input);
  if(bytes.length>12010000)throw Error("backup size");
  const expected={digest:process.env.HH_BACKUP_SHA256,owner:process.env.HH_LEGACY_OWNER,revision:Number(process.env.HH_IMPORTED_REVISION)};
  const source=verifyInput(bytes,expected);
  // Load the exact shared codec and restore implementation, avoiding a second codec.
  const moduleUrl=s=>"data:text/javascript;base64,"+Buffer.from(s).toString("base64");
  const codec=moduleUrl(ts.transpileModule(readFileSync(resolve(root,"app/api/progress/save-codec.ts"),"utf8"),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText);
  const {decodeSavePayload,encodeSavePayload}=await import(codec);
  const {importLegacyBackup}=await import(moduleUrl(readFileSync(resolve(root,"worker/standalone-import.mjs"),"utf8").replace('"../app/api/progress/save-codec"',JSON.stringify(codec))));
  const db=remoteD1({account:process.env.CLOUDFLARE_ACCOUNT_ID,id:process.env.HH_STAGING_D1_ID,token:process.env.CLOUDFLARE_API_TOKEN});
  await db.check();
  const row=await db.prepare("SELECT owner,revision,payload,mutation FROM player_saves WHERE owner=?").bind(expected.owner).first();
  // Fail on any unrelated save: this operator handles only a dedicated one-owner target.
  const other=await db.prepare("SELECT COUNT(*) AS n FROM player_saves WHERE owner<>?").bind(expected.owner).first();
  if(other?.n!==0)throw Error("target not isolated");
  const matches=async r=>r?.owner===expected.owner&&r.revision===expected.revision&&isDeepStrictEqual(await decodeSavePayload(r.payload),source.data)&&isDeepStrictEqual(JSON.parse(r.mutation),source.receipts);
  if(row&&!await matches(row))throw Error("existing data conflict");
  // Check capacity before any write. Full schema/key validation occurs in importLegacyBackup.
  await encodeSavePayload(source.data);
  if(mode==="check"){console.log(JSON.stringify({status:row?"identical":"empty",revision:expected.revision,sha256:expected.digest}));return}
  if(process.env.HH_CONFIRM_STAGING_IMPORT!=="I_VERIFIED_SOURCE_AND_TARGET")throw Error("explicit operator confirmation required");
  const result=await importLegacyBackup(db,source,{mode:"isolated-staging",owner:expected.owner,revision:expected.revision});
  console.log(JSON.stringify({...result,sha256:expected.digest}));
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{await main()}catch{console.error("Private transfer blocked. Verify backup, digest, source owner/revision, dedicated staging DB, credentials and existing rows. No automatic retry.");process.exitCode=1;}
}
