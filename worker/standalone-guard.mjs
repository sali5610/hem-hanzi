// Standalone staging deliberately has no trusted identity provider or database.
export function standaloneRequestGuard(request) {
  const path = new URL(request.url).pathname;
  let decoded;
  try { decoded = decodeURIComponent(path); } catch { return reject(400); }
  if (decoded.includes("%") || decoded.includes("\\") || /[\u0000-\u001f\u007f]/.test(decoded)) return reject(400);
  const normalized = new URL(decoded.replace(/^\/+/, "/"), "https://standalone.invalid").pathname;
  const route = normalized.toLowerCase().replace(/\/+$/, "");
  if (/^\/(?:api|signin-with-chatgpt|signout-with-chatgpt|callback|auth)(?:\/|$)/.test(route)) return reject(401);
  if (request.method !== "GET" && request.method !== "HEAD") return reject(405);
  const headers = new Headers(request.headers);
  for (const name of [...headers.keys()]) {
    if (name.startsWith("oai-authenticated-user-") || ["cookie","authorization","cf-access-jwt-assertion","x-middleware-subrequest"].includes(name)) headers.delete(name);
  }
  return new Request(request, { headers });
}
function reject(status) {
  return new Response(null, { status, headers: { "Cache-Control": "private, no-store" } });
}
