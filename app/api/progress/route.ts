import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
export const dynamic = "force-dynamic";
function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}
export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return reply({}, 401);
  const row = await env.DB!.prepare("SELECT revision,payload,mutation FROM player_saves WHERE owner=?").bind(user.userId).first<{revision:number,payload:string,mutation:string}>();
  return reply({ owner:user.userId, revision:row?.revision ?? 0, data:row ? JSON.parse(row.payload) : {}, receipts:row ? JSON.parse(row.mutation) : {} });
}
export async function POST(req: Request) {
  const user = await getChatGPTUser();
  if (!user) return reply({}, 401);
  if (req.headers.get("origin") !== new URL(req.url).origin || !req.headers.get("content-type")?.startsWith("application/json")) return reply({},403);
  const { owner, revision, data, mutation, device, epoch = "" } = await req.json();
  if (typeof epoch !== "string" || user.userId !== owner || !Number.isSafeInteger(revision) || revision<0 || typeof mutation!=="string" || mutation.length>64 || typeof device!=="string" || !/^[a-f0-9-]{36}$/.test(device) || !data || typeof data!=="object" || Array.isArray(data)) return reply({},400);
  const payload=JSON.stringify(data);
  if (new TextEncoder().encode(payload).length>1900000) return reply({},413);
  const db=env.DB!;
  const statement=revision===0
    ? db.prepare("INSERT INTO player_saves(owner,revision,payload,mutation) VALUES(?,1,?,?) ON CONFLICT(owner) DO NOTHING").bind(owner,payload,JSON.stringify({[device]:mutation}))
    : db.prepare("UPDATE player_saves SET revision=revision+1,payload=?,mutation=json_set(mutation,?,?) WHERE owner=? AND revision=? AND COALESCE(json_extract(mutation,'$.reset'),'')=?").bind(payload,"$."+device,mutation,owner,revision,epoch);
  const result=await statement.run();
  return reply({},result.meta.changes ? 200 : 409);
}

export async function DELETE(req: Request) {
  const user = await getChatGPTUser();
  if (!user) return reply({}, 401);
  if (req.headers.get("origin") !== new URL(req.url).origin ||
      !req.headers.get("content-type")?.startsWith("application/json")) return reply({}, 403);
  const {owner} = await req.json();
  if (owner !== user.userId) return reply({}, 403);
  const epoch = crypto.randomUUID();
  await env.DB!.prepare(
    "INSERT INTO player_saves(owner, revision, payload, mutation) VALUES(?,1,'{}',?) " +
    "ON CONFLICT(owner) DO UPDATE SET revision=revision+1,payload='{}',mutation=excluded.mutation"
  ).bind(user.userId, JSON.stringify({reset: epoch})).run();
  return reply({epoch});
}
