// Separate staging-only D1 table. No progress access.
export const sessionTokenHash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,"0")).join("");
export async function issueSession(db,id,subject,clientId,expires) {
  await db.prepare("INSERT INTO hh_auth_sessions (token_hash,subject,client_id,expires_at) VALUES (?,?,?,?)").bind(await sessionTokenHash(id),subject,clientId,expires).run();
}
export async function sessionActive(db,id,subject,clientId,at) {
  if(typeof id!=="string" || !/^[A-Za-z0-9_-]{43}$/.test(id)) return false;
  return !!await db.prepare("SELECT token_hash FROM hh_auth_sessions WHERE token_hash=? AND subject=? AND client_id=? AND expires_at>?").bind(await sessionTokenHash(id),subject,clientId,at).first();
}
export async function revokeSession(db,id) {
  if(typeof id!=="string" || !/^[A-Za-z0-9_-]{43}$/.test(id)) throw Error("session id");
  await db.prepare("DELETE FROM hh_auth_sessions WHERE token_hash=?").bind(await sessionTokenHash(id)).run();
}
