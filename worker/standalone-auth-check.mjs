import { standaloneGoogleAuth } from "./standalone-google-auth.mjs";
const headers = {"Cache-Control":"private, no-store","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'; base-uri 'none'","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"};
// Diagnostic-only bundle: no learner app, assets or progress handler.
export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if(url.origin!==env.HH_AUTH_ORIGIN||env.HH_GOOGLE_STAGING!=="1")return new Response(null,{status:503,headers});
    if([env.HH_PROGRESS_STAGING,env.HH_PROGRESS_WRITE_STAGING].some(v=>v!==undefined&&v!=="0"))return new Response(null,{status:503,headers});
    const auth=await standaloneGoogleAuth(request,env);
    if(auth)return auth;
    if(url.pathname==="/"&&request.method==="GET")return new Response('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hẻm Hanzi</title><h1>Hẻm Hanzi</h1><p>Kiểm tra đăng nhập. Chưa mở tiến trình học.</p><a href="/auth/google/start">Đăng nhập bằng Google</a></html>',{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
    return new Response(null,{status:404,headers});
  }
};
