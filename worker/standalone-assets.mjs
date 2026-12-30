import { ASSET_VERSIONS } from "./asset-versions.mjs";
// The learner is a static single-page app; bypass framework redirects and
// Cloudflare's default index.html canonicalization after the auth/progress guard.
export async function serveStandaloneAsset(request,env){
  if(!env.HH_STATIC)return new Response("Static asset binding unavailable",{status:503,headers:{"Cache-Control":"no-store"}});
  const url=new URL(request.url);
  const shell=url.pathname==="/"||url.pathname==="/index.html";
  if(shell)url.pathname="/index.html";
  const response=await env.HH_STATIC.fetch(new Request(url,request));
  if(shell){
    const headers=new Headers(response.headers);
    headers.set("Cache-Control","private, no-store");
    headers.set("X-HH-Shell","direct-v1");
    if(response.status>=300&&response.status<400)return new Response("Unexpected shell redirect",{status:502,headers});
    const shellResponse=new Response(response.body,{status:response.status,headers});
    // Identify this authenticated shell even if a gateway/resource-limit
    // response to /api/progress lacks our normal X-HH-Hosting header.
    // Streaming rewrite avoids loading the HTML into another large buffer.
    if(request.method==="GET"&&response.ok&&response.body){
      return new HTMLRewriter().on("html",{element(element){element.setAttribute("data-hh-hosting","standalone");}}).transform(shellResponse);
    }
    return shellResponse;
  }
  if(url.pathname==='/pwa-shell-sw.js'||url.pathname==='/hh-offline-shell.html'||url.pathname==='/hh-release.json'){
    const headers=new Headers(response.headers);
    headers.set('Cache-Control','private, no-store');
    headers.set('X-Content-Type-Options','nosniff');
    return new Response(response.body,{status:response.status,headers});
  }
  // A URL carrying the current content hash can never change meaning; let browsers keep it.
  // Any other version keeps the asset binding's revalidating headers.
  const file=url.pathname.slice(1);
  if(request.method==="GET"&&response.status===200&&Object.hasOwn(ASSET_VERSIONS,file)&&url.searchParams.get("v")===ASSET_VERSIONS[file]){
    const headers=new Headers(response.headers);
    headers.set("Cache-Control","public, max-age=31536000, immutable");
    return new Response(response.body,{status:response.status,headers});
  }
  return response;
}
