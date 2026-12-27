import { standaloneProgressContext, portableProgressEnabled } from "./standalone-progress.mjs";
import { verifiedStandaloneSession } from "./standalone-google-auth.mjs";
const page=(message,login,status=200)=>new Response('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hẻm Hanzi</title><body><main><h1>Hẻm Hanzi</h1><p>'+message+'</p>'+(login?'<a href="/auth/google/start">Đăng nhập bằng Google</a>':'<a href="/auth/google/session">Kiểm tra tài khoản</a>')+'</main></body></html>',{status,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"private, no-store","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'; base-uri 'none'","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"}});
const loginPage=()=>new Response('<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#102d29"><title>Hẻm Hanzi · Đăng nhập</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/login.css?v=1"></head><body><main class="login"><div class="login-art"><img src="/apple-touch-icon.png" width="100" height="100" alt=""></div><div class="login-copy"><p class="eyebrow">HẺM HANZI</p><h1>Chào mừng đến hẻm</h1><p>Học chữ Hán mỗi ngày, khám phá từng góc phố.</p></div><a class="google-login" href="/auth/google/start"><svg aria-hidden="true" viewBox="0 0 48 48" width="20" height="20"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.7-.4-4H24v7.6h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.8z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.7l-6.6-5a12.4 12.4 0 0 1-18.5-6.6H5.6v5.1A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.4 27.7a12 12 0 0 1 0-7.4v-5.1H5.6a20 20 0 0 0 0 17.6z"/><path fill="#EA4335" d="M24 11.8c3 0 5.7 1 7.8 3l5.8-5.8A20 20 0 0 0 5.6 15.2l6.8 5.1A12.1 12.1 0 0 1 24 11.8z"/></svg><span>Đăng nhập bằng Google</span></a><p class="login-note">Tiến trình học và cài đặt được lưu theo tài khoản.</p></main></body></html>',{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"private, no-store","Content-Security-Policy":"default-src 'none'; style-src 'self'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"}});
export async function standaloneEntry(req,env){
  const url=new URL(req.url);
  // The generated offline shell and SW are shipped only on the portable
  // learner build. Both require the normal verified origin/session; the
  // static offline shell is not a public alternate login URL.
  if(['/pwa-shell-sw.js','/hh-offline-shell.html'].includes(url.pathname)&&env.HH_AUTH_DB){
    if(!portableProgressEnabled(env)||url.origin!==env.HH_AUTH_ORIGIN||req.method!=='GET'||
       (url.pathname==='/hh-offline-shell.html'&&req.headers.get('X-HH-Offline-Shell')!=='1'))return new Response(null,{status:404,headers:{'Cache-Control':'private, no-store'}});
    try{if(await verifiedStandaloneSession(req,env))return null;}catch{}
    return new Response(null,{status:401,headers:{'Cache-Control':'private, no-store'}});
  }
  // Before import, only a verified Google session can open the learner shell.
  // Public static assets contain no progress or identity; the normal request
  // guard still sanitizes headers and rejects all API aliases and unsafe methods.
  if(env.HH_AUTH_DB && (env.HH_GOOGLE_STAGING!=="1" || env.HH_PROGRESS_STAGING!=="1")) {
    if(env.HH_GOOGLE_STAGING!=="1"||url.origin!==env.HH_AUTH_ORIGIN)return new Response(null,{status:503,headers:{"Cache-Control":"private, no-store"}});
    if(url.pathname==="/"||url.pathname==="/index.html"){
      if(req.method==="GET"){
        if(env.HH_PORTABLE_PROGRESS==="1"){
          if(!portableProgressEnabled(env))return page("Chưa mở được tiến trình.",true,503);
          try{
            // The portable shell is inert until /api/progress authenticates
            // and verifies the save. Do not load/decompress the entire D1 row
            // just to serve HTML (especially on the reload after Recall).
            if(await verifiedStandaloneSession(req,env))return null;
          }catch{return page("Chưa đọc được tiến trình. Dữ liệu vẫn được giữ nguyên.",true,503)}
          return loginPage();
        }
        try{if(await verifiedStandaloneSession(req,env))return null;}catch{}
        return page("Đăng nhập để chơi thử. Tiến trình thử chỉ lưu trên thiết bị, không đồng bộ với bản lưu cũ.",true);
      }
      if(req.method==="HEAD")return new Response(null,{status:200,headers:{"Cache-Control":"private, no-store","Content-Type":"text/html; charset=utf-8"}});
    }
    // No HTML aliases or service worker before migration. Restrict pass-through
    // to ordinary static resources needed by the already-built learner shell.
    let assetPath="";
    try{assetPath=decodeURIComponent(url.pathname)}catch{}
    if(["GET","HEAD"].includes(req.method)&&assetPath!=="/pwa-shell-sw.js"&&
       (/^\/assets\/[\p{L}\p{N}_./-]+\.(?:webp|png|jpe?g|svg|gif|wav|mp3|ogg|woff2?|ico|avif|m4a|aac|json)$/iu.test(assetPath)||
        /^\/[a-zA-Z0-9_-]+\.(?:js|mjs|css|webmanifest|png|svg|ico|webp|json|woff2?)$/.test(assetPath)||
        /^\/licenses\/[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.txt$/.test(assetPath)))return null;
    return new Response(null,{status:404,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
  }
  if(env.HH_GOOGLE_STAGING!=="1"||req.method!=="GET")return null;
  // Never register the public offline shell on a gated account origin.
  // Entry verification must always be a server decision.
  if(url.pathname==='/pwa-shell-sw.js')return new Response(null,{status:404,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  if(!["/","/index.html"].includes(url.pathname))return null;
  if(url.origin!==env.HH_AUTH_ORIGIN)return page("Địa chỉ thử nghiệm không hợp lệ.",false,403);
  // Until the verified import gate is open the login/diagnostic page is useful,
  // but the learner shell must never start a new guest save by accident.
  try {
    const result=await standaloneProgressContext(req,env);
    if(!result.error)return null;
    if(result.error===401||result.error===403||env.HH_PROGRESS_STAGING!=="1")return page("Đăng nhập để liên kết tài khoản cũ. Chưa mở tiến trình cho đến khi xác minh bản lưu.",true);
    return page("Chưa xác minh được bản lưu cũ. Không tạo tiến trình mới.",true,503);
  }catch{return page("Chưa đọc được bản lưu cũ. Dữ liệu không bị thay đổi.",true,503)}
}
