import { standaloneProgressContext, portableProgressEnabled } from "./standalone-progress.mjs";
import { verifiedStandaloneSession } from "./standalone-google-auth.mjs";
const page=(message,login,status=200)=>new Response('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hẻm Hanzi</title><body><main><h1>Hẻm Hanzi</h1><p>'+message+'</p>'+(login?'<a href="/auth/google/start">Đăng nhập bằng Google</a>':'<a href="/auth/google/session">Kiểm tra tài khoản</a>')+'</main></body></html>',{status,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"private, no-store","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'; base-uri 'none'","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"}});
const importPage=()=>new Response('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hẻm Hanzi · Nhập tiến trình</title><link rel="stylesheet" href="/portable-import.css?v=1"><main><h1>Hẻm Hanzi</h1><h2>Nhập file tiến trình</h2><p>Tài khoản Google này chưa có tiến trình. Chọn file đã tải từ Hẻm Hanzi để tiếp tục học.</p><label for="portable-file">File tiến trình (.json hoặc .txt)</label><input id="portable-file" type="file" accept=".json,.txt,application/json,text/plain"><button id="portable-submit" type="button">Nhập file tiến trình</button><p id="portable-status" role="status" aria-live="polite"></p><a href="/auth/google/start">Đổi tài khoản Google</a></main><script defer src="/portable-import.js?v=1"></script></html>',{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"private, no-store","Content-Security-Policy":"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"}});
export async function standaloneEntry(req,env){
  const url=new URL(req.url);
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
            const context=await standaloneProgressContext(req,env);
            if(!context.error)return null;
            if(context.importRequired)return importPage();
            if(context.error!==401)return page("Chưa đọc được tiến trình. Dữ liệu vẫn được giữ nguyên.",true,503);
          }catch{return page("Chưa đọc được tiến trình. Dữ liệu vẫn được giữ nguyên.",true,503)}
          return page("Đăng nhập Google để nhập file tiến trình học.",true);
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
