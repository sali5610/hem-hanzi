import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import { decodeSavePayload, encodeSavePayload, isSaveObject, readSaveRequest, SaveCapacityError } from "./save-codec";
export const dynamic = "force-dynamic";
function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}
// Absent additive schema is valid before release; unexpected errors fail closed.
async function legacyBlocked(db:D1Database,owner:string){
 try{return !!await db.prepare("SELECT owner FROM hh_v2_accounts WHERE owner=? AND state='active'").bind(owner).first();}
 catch(error){if(/no such table: (?:main\.)?hh_v2_accounts/i.test(String(error)))return false;throw error;}
}
function legacyFenceError(error:unknown){return String(error).includes('hh_v2_legacy_write_blocked');}
const upgradeRequired=()=>reply({error:'upgrade-required'},426);
export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return reply({}, 401);
  if (await legacyBlocked(env.DB!,user.userId)) return upgradeRequired();
  const row = await env.DB!.prepare("SELECT revision,payload,mutation FROM player_saves WHERE owner=?").bind(user.userId).first<{revision:number,payload:string,mutation:string}>();
  try {
    const data = row ? await decodeSavePayload(row.payload) : {};
    return reply({ owner:user.userId, revision:row?.revision ?? 0, data, receipts:row ? JSON.parse(row.mutation) : {} });
  } catch {
    // Never return an empty save on a decoding error: clients must retain
    // their local copy and avoid overwriting the unreadable cloud record.
    return reply({},500);
  }
}
export async function POST(req: Request) {
  const user = await getChatGPTUser();
  if (!user) return reply({}, 401);
  if (req.headers.get("origin") !== new URL(req.url).origin || !req.headers.get("content-type")?.startsWith("application/json")) return reply({},403);
  if (await legacyBlocked(env.DB!,user.userId)) return upgradeRequired();
  let input: unknown;
  try { input = await readSaveRequest(req); }
  catch (error) { return reply({},error instanceof SaveCapacityError ? 413 : 400); }
  if (!isSaveObject(input)) return reply({},400);
  const { owner, revision, data, mutation, device, epoch = "" } = input;
  if (typeof epoch !== "string" || user.userId !== owner || typeof revision!=="number" || !Number.isSafeInteger(revision) || revision<0 || typeof mutation!=="string" || mutation.length>64 || typeof device!=="string" || !/^[a-f0-9-]{36}$/.test(device) || !isSaveObject(data)) return reply({},400);
  let payload: string;
  try { payload = await encodeSavePayload(data); }
  catch (error) { return reply({},error instanceof SaveCapacityError ? 413 : 500); }
  const db=env.DB!;
  const statement=revision===0
    ? db.prepare("INSERT INTO player_saves(owner,revision,payload,mutation) VALUES(?,1,?,?) ON CONFLICT(owner) DO NOTHING").bind(owner,payload,JSON.stringify({[device]:mutation}))
    : db.prepare("UPDATE player_saves SET revision=revision+1,payload=?,mutation=json_set(mutation,?,?) WHERE owner=? AND revision=? AND COALESCE(json_extract(mutation,'$.reset'),'')=?").bind(payload,"$."+device,mutation,owner,revision,epoch);
  try {const result=await statement.run();return reply({},result.meta.changes ? 200 : 409);}
  catch(error){if(legacyFenceError(error))return upgradeRequired();throw error;}
}

export async function DELETE(req: Request) {
  const user = await getChatGPTUser();
  if (!user) return reply({}, 401);
  if (req.headers.get("origin") !== new URL(req.url).origin ||
      !req.headers.get("content-type")?.startsWith("application/json")) return reply({}, 403);
  if (await legacyBlocked(env.DB!,user.userId)) return upgradeRequired();
  const {owner} = await req.json();
  if (owner !== user.userId) return reply({}, 403);
  const epoch = crypto.randomUUID();
  try {await env.DB!.prepare(
    "INSERT INTO player_saves(owner, revision, payload, mutation) VALUES(?,1,'{}',?) " +
    "ON CONFLICT(owner) DO UPDATE SET revision=revision+1,payload='{}',mutation=excluded.mutation"
  ).bind(user.userId, JSON.stringify({reset: epoch})).run();}
  catch(error){if(legacyFenceError(error))return upgradeRequired();throw error;}
  return reply({epoch});
}
