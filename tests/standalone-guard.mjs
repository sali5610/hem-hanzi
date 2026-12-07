import assert from "node:assert/strict";
import { standaloneRequestGuard } from "../worker/standalone-guard.mjs";
const url = "https://example.invalid";
for (const path of ["/api/progress", "/api/progress/v2/sync", "/api", "/API/progress", "/%61pi/progress", "/x/../api/progress", "/x%2f..%2fapi/progress", "/signin-with-chatgpt", "/signout-with-chatgpt", "/callback", "/auth/google"]) {
  for (const method of ["GET", "POST", "DELETE"]) {
    const res = standaloneRequestGuard(new Request(url + path, {method, headers: {"oai-authenticated-user-id":"fake-owner","oai-authenticated-user-email":"fake@example.invalid"}}));
    assert.ok(res instanceof Response, path + " " + method);
    assert.equal(res.status, 401);
    assert.equal(res.headers.get("cache-control"), "private, no-store");
  }
}
for (const path of ["/%2561pi/progress", "/%00", "/%5capi/progress", "/%xx"]) assert.equal(standaloneRequestGuard(new Request(url + path)).status,400);
assert.equal(standaloneRequestGuard(new Request(url + "/", {method:"POST"})).status,405);
for (const path of ["/","/index.html","/app.js","/art/example.webp"]) {
  const req = new Request(url+path,{headers:{"OAI-Authenticated-User-ID":"spoof","oai-authenticated-user-extra":"spoof","Cookie":"fake=1","Authorization":"Bearer fake","CF-Access-Jwt-Assertion":"fake","x-middleware-subrequest":"fake","Accept":"text/html"}});
  const clean=standaloneRequestGuard(req);
  assert.ok(clean instanceof Request);
  assert.equal(clean.url,req.url);
  assert.deepEqual([...clean.headers.keys()],["accept"]);
  assert.equal(req.headers.get("cookie"),"fake=1");
}
console.log("Standalone guard: 42 cases PASS.");
