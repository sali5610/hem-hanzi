import urllib.request, urllib.error, urllib.parse, json
origin="https://hem-hanzi.hothithuydung97.workers.dev"
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
opener=urllib.request.build_opener(NoRedirect())
def get(path,method="GET"):
    try:
        res=opener.open(urllib.request.Request(origin+path,method=method,headers={"Cache-Control":"no-cache","User-Agent":"HemHanzi-CI/1.0 (GitHub Actions deployment smoke test)"}),timeout=20)
    except urllib.error.HTTPError as err: res=err
    with res:
        return res.code,res.headers,res.read()
code,_,body=get("/")
print("Gated entry HTTP",code)
if code==403:
    _,headers,body=get("/")
    import re
    page=body.decode("utf-8",errors="replace")
    match=re.search(r"(?i)(?:error\s*(?:code\s*)?)(1\d{3})\b",page)
    print("403 diagnostics:", "CF-Ray",headers.get("CF-Ray","missing"),"server",headers.get("Server","missing"),"Cloudflare error",match.group(1) if match else "not identified","challenge",headers.get("cf-mitigated","none"))
assert code==200 and "Đăng nhập bằng Google" in body.decode("utf-8"), "Gated entry not confirmed"
for path in ["/%69ndex.html","/index","/hh-offline-shell.html"]:
    assert get(path)[0]==404, "Unexpected asset access before migration"
# The offline shell worker exists only behind a verified Google session.
assert get("/pwa-shell-sw.js")[0]==401, "Offline shell worker not session-locked"
assert get("/api/progress")[0]==401, "Unauthenticated progress read not locked"
assert get("/api/progress/import")[0]==405, "Import method not locked"
assert get("/assets/street.webp")[0]==200, "Preview asset unavailable"
assert get("/api/progress","DELETE")[0]==405, "Unexpected progress delete"
assert get("/api/progress/v2/sync")[0] in (401,404), "V2 not locked"
code,_,body=get("/auth/google/session")
assert code==401 and json.loads(body).get("signedIn") is False, "Unauthenticated session not rejected"
code,headers,_=get("/auth/google/start")
assert code==302, "Google start not confirmed"
target=urllib.parse.urlsplit(headers.get("Location",""))
assert target.scheme=="https" and target.netloc=="accounts.google.com", "Unexpected redirect"
print("PASS: live full bundle gate and Google login start")
