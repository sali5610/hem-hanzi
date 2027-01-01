import os, re, json, urllib.request, urllib.error
def check():
    account = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "")
    token = os.environ.get("CLOUDFLARE_API_TOKEN", "")
    if not re.fullmatch(r"[a-fA-F0-9]{32}", account) or not token:
        raise ValueError("Missing or invalid GitHub credential configuration")
    request = urllib.request.Request(
        f"https://api.cloudflare.com/client/v4/accounts/{account}/workers/scripts/hem-hanzi/settings",
        headers={"Authorization": "Bearer " + token, "Accept": "application/json"},
        method="GET"
    )
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *args, **kwargs):
            return None
    opener = urllib.request.build_opener(NoRedirect)
    try:
        with opener.open(request, timeout=20) as response:
            data = json.load(response)
    except urllib.error.HTTPError as error:
        raise ValueError(f"Worker settings read rejected (HTTP {error.code})") from None
    if data.get("success") is not True:
        raise ValueError("Worker settings API did not confirm success")
    result = data.get("result") or {}
    bindings = [b for b in result.get("bindings", []) if b.get("name") == "HH_AUTH_DB"]
    if len(bindings) != 1 or bindings[0].get("type") != "d1" or (bindings[0].get("database_id") or bindings[0].get("id")) != "f725bde3-99d5-4cff-9101-6afc54eb036a":
        raise ValueError("Expected D1 binding missing or mismatched")
    print("PASS: authenticated read of hem-hanzi; expected D1 binding matches. No deployment or database access.")
    # Only permit booleans/numeric CPU budget from settings. Never log bindings,
    # environment variables, secrets, URLs or actual configuration payloads.
    observability=result.get("observability") or {}
    logs=observability.get("logs") or {}
    safe={"observability_enabled":observability.get("enabled"),"logs_enabled":logs.get("enabled"),"invocation_logs":logs.get("invocation_logs"),"cpu_ms_limit":(result.get("limits") or {}).get("cpu_ms")}
    print("Worker settings safe summary: "+json.dumps({k:v for k,v in safe.items() if isinstance(v,(int,float,bool)) or v is None}))

# This one read-only baseline is pinned to the currently active release.
EXPECTED_ACTIVE = "c00d7756-5027-4237-b07d-0b05409b2837"
EXPECTED_ROLLBACK = "1efbb738-5930-4793-a56e-11670c8130ae"
def active_deployment():
    from datetime import datetime, timezone
    account = os.environ["CLOUDFLARE_ACCOUNT_ID"]
    token = os.environ["CLOUDFLARE_API_TOKEN"]
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *args, **kwargs): return None
    opener = urllib.request.build_opener(NoRedirect())
    base = f"https://api.cloudflare.com/client/v4/accounts/{account}/workers/scripts/hem-hanzi"
    def read(suffix):
        req = urllib.request.Request(base+suffix,headers={"Authorization":"Bearer "+token,"Accept":"application/json"},method="GET")
        with opener.open(req,timeout=20) as response: body=json.load(response)
        if body.get("success") is not True: raise ValueError("Unexpected Worker deployment response")
        return body["result"]
    rows=read("/deployments")["deployments"]
    def timestamp(row): return datetime.fromisoformat(row["created_on"].replace("Z","+00:00"))
    active=max(rows,key=timestamp)
    if [(v["version_id"],v["percentage"]) for v in active["versions"]]!=[(EXPECTED_ACTIVE,100)]:
        raise ValueError("Active version differs from pinned baseline")
    rollback=read("/versions/"+EXPECTED_ROLLBACK)
    if rollback.get("id")!=EXPECTED_ROLLBACK: raise ValueError("Inactive rollback version missing")
    print("Verified baseline active 100%; compatible rollback version exists; no traffic or database changes.")
    return timestamp(active)

# Read aggregate invocation outcomes only. No raw logs, request URLs,
# headers, account/device identifiers, payloads, or database rows.
def worker_outcomes(start,end):
    from datetime import datetime, timedelta, timezone
    account = os.environ["CLOUDFLARE_ACCOUNT_ID"]
    token = os.environ["CLOUDFLARE_API_TOKEN"]
    query = """query HHOutcomes($accountTag: string, $datetimeStart: string, $datetimeEnd: string, $scriptName: string) {
      viewer { accounts(filter: {accountTag: $accountTag}) {
        workersInvocationsAdaptive(limit: 100, filter: {
          scriptName: $scriptName, datetime_geq: $datetimeStart, datetime_leq: $datetimeEnd
        }) {
          dimensions { status }
          sum { requests errors }
          quantiles { cpuTimeP50 cpuTimeP95 cpuTimeP99 }
          max { cpuTime }
        }
      } }
    }"""
    variables = {"accountTag": account, "scriptName": "hem-hanzi",
                 "datetimeStart": start.isoformat(timespec="seconds").replace("+00:00", "Z"),
                 "datetimeEnd": end.isoformat(timespec="seconds").replace("+00:00", "Z")}
    request = urllib.request.Request(
        "https://api.cloudflare.com/client/v4/graphql",
        data=json.dumps({"query":query,"variables":variables}).encode(),
        headers={"Authorization":"Bearer "+token,"Content-Type":"application/json","Accept":"application/json"},
        method="POST")
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *args, **kwargs): return None
    try:
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=20) as response:
            result = json.load(response)
        if result.get("errors"):
            print("Worker invocation metrics unavailable: GraphQL rejected query or permission")
            return
        accounts = result["data"]["viewer"]["accounts"]
        rows = accounts[0]["workersInvocationsAdaptive"] if accounts else []
        print("Worker invocation metrics: current active baseline, aggregate only; raw GraphQL CPU quantiles")
        allowed = {"success","exceededCpu","exceededMemory","exception","internalError","scriptThrewException","canceled","clientDisconnected","unknown","exceededResources","responseStreamDisconnected","insufficientResources"}
        for row in rows:
            outcome = row["dimensions"]["status"]
            outcome = outcome if outcome in allowed else "other"
            sums, quantiles, maximum = row.get("sum",{}), row.get("quantiles",{}), row.get("max",{})
            values = {k:v for k,v in {**sums,**quantiles,**maximum}.items() if k in ("requests","errors","cpuTimeP50","cpuTimeP95","cpuTimeP99","cpuTime") and isinstance(v,(int,float))}
            print(json.dumps({"outcome":outcome,**values},sort_keys=True))
        if not rows: print("No aggregate invocation rows returned")
    except urllib.error.HTTPError as error:
        print("Worker invocation metrics unavailable: HTTP "+str(error.code))
    except Exception:
        print("Worker invocation metrics unavailable: request or schema failed")


# Aggregate only. No URLs, per-invocation records, geo/device dimensions or data.
# Same observation window, compare by protocol/status and depth of CPU/GC/startup.
def cpu_breakdown(start,end):
    account=os.environ["CLOUDFLARE_ACCOUNT_ID"]
    token=os.environ["CLOUDFLARE_API_TOKEN"]
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,*args,**kwargs): return None
    opener=urllib.request.build_opener(NoRedirect())
    variables={"accountTag":account,"scriptName":"hem-hanzi","datetimeStart":start.isoformat(timespec="seconds").replace("+00:00","Z"),"datetimeEnd":end.isoformat(timespec="seconds").replace("+00:00","Z")}
    # Separate queries: additional schema fields may not be available on this plan.
    groups=(
        ("status+usage+http", "status usageModel httpResponseStatus", "cpuTimeP50 cpuTimeP95 cpuTimeP99", "cpuTime"),
        ("startup+gc", "status", "cpuTimeP50 cpuTimeP95 cpuTimeP99 startupCpuTimeUsP99 gcTimeUsP99", "cpuTime startupCpuTimeUs gcTimeUs"),
        ("hour", "datetimeHour status", "cpuTimeP50 cpuTimeP95 cpuTimeP99", "cpuTime"),
    )
    for label,dimensions,quantiles,maximum in groups:
        query="""query HHCPUBreakdown($accountTag:string,$datetimeStart:string,$datetimeEnd:string,$scriptName:string){
          viewer{accounts(filter:{accountTag:$accountTag}){workersInvocationsAdaptive(limit:100,filter:{scriptName:$scriptName,datetime_geq:$datetimeStart,datetime_leq:$datetimeEnd}){
            dimensions{DIM} sum{requests errors} quantiles{Q} max{MAX}
          }}}
        }""".replace("DIM",dimensions).replace("Q}",quantiles+"}").replace("MAX",maximum)
        request=urllib.request.Request("https://api.cloudflare.com/client/v4/graphql",data=json.dumps({"query":query,"variables":variables}).encode(),
            headers={"Authorization":"Bearer "+token,"Content-Type":"application/json","Accept":"application/json"},method="POST")
        try:
            with opener.open(request,timeout=20) as response: payload=json.load(response)
            if payload.get("errors"):
                print("CPU breakdown "+label+": unavailable (schema/permission)");continue
            rows=payload["data"]["viewer"]["accounts"][0]["workersInvocationsAdaptive"]
            for row in rows:
                d=row.get("dimensions") or {}
                safe={}
                for k in dimensions.split():
                    v=d.get(k)
                    if k=="httpResponseStatus" and isinstance(v,int) and 0<=v<=599:safe[k]=v
                    elif k=="datetimeHour" and isinstance(v,str) and re.fullmatch(r"[0-9T:Z.+-]{10,32}",v):safe[k]=v
                    elif k in ("status","usageModel") and isinstance(v,str) and re.fullmatch(r"[A-Za-z0-9_-]{1,32}",v):safe[k]=v
                for name,allowed in (("sum",("requests","errors")),("quantiles",quantiles.split()),("max",maximum.split())):
                    for key,value in (row.get(name) or {}).items():
                        if key in allowed and isinstance(value,(int,float)):safe[name+"."+key]=value
                print("CPU breakdown "+label+": "+json.dumps(safe,sort_keys=True))
            if not rows: print("CPU breakdown "+label+": no aggregate rows")
        except urllib.error.HTTPError as error: print("CPU breakdown "+label+": HTTP "+str(error.code))
        except Exception: print("CPU breakdown "+label+": request or schema unavailable")


# Fixed route/method aggregates, dry query, never retrieve invocation records.
def progress_outcomes(start,end):
    from datetime import datetime, timedelta, timezone
    account=os.environ["CLOUDFLARE_ACCOUNT_ID"]
    token=os.environ["CLOUDFLARE_API_TOKEN"]
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,*args,**kwargs): return None
    opener=urllib.request.build_opener(NoRedirect())
    allowed={"ok","success","exceededCpu","exceededMemory","exceededResources","exception","internalError","canceled","clientDisconnected","unknown","responseStreamDisconnected","insufficientResources"}
    def filter_eq(key,value): return {"key":key,"operation":"eq","type":"string","value":value}
    for method in ("GET","POST"):
        body={"queryId":"hh-progress-post-release-aggregate","timeframe":{"from":int(start.timestamp()*1000),"to":int(end.timestamp()*1000)},
              "dry":True,"view":"calculations","chartType":"aggregate","ignoreSeries":True,"limit":20,
              "parameters":{"filters":[filter_eq("$metadata.service","hem-hanzi"),filter_eq("$workers.event.request.path","/api/progress"),filter_eq("$workers.event.request.method",method)],
                            "filterCombination":"and","groupBys":[{"value":"$workers.outcome","type":"string"}],
                            "calculations":[{"operator":"count","alias":"requests"},{"operator":"p99","key":"$workers.cpuTimeMs","keyType":"number","alias":"cpu_ms_p99"}]}}
        req=urllib.request.Request(f"https://api.cloudflare.com/client/v4/accounts/{account}/workers/observability/telemetry/query",
            data=json.dumps(body).encode(),headers={"Authorization":"Bearer "+token,"Content-Type":"application/json","Accept":"application/json"},method="POST")
        try:
            with opener.open(req,timeout=20) as response: payload=json.load(response)
            if payload.get("success") is not True:
                print("Progress "+method+" aggregate unavailable: query rejected");continue
            calculations=payload.get("result",{}).get("calculations") or []
            count=0
            for calc in calculations:
                alias=calc.get("alias")
                if alias not in {"requests","cpu_ms_p99"}: continue
                for row in calc.get("aggregates",[]):
                    value=row.get("value");groups=row.get("groups",[])
                    if not isinstance(value,(int,float)): continue
                    # Accept only the known invocation outcome or a redacted bucket.
                    outcome="unknown"
                    for group in groups:
                        if isinstance(group,dict):
                            for candidate in group.values():
                                if isinstance(candidate,str) and candidate in allowed: outcome=candidate
                    print(json.dumps({"method":method,"outcome":outcome,"metric":alias,"value":value}))
                    count+=1
            if not count: print("Progress "+method+": no aggregate rows (logs may be disabled)")
        except urllib.error.HTTPError as error:
            print("Progress "+method+" aggregate unavailable: HTTP "+str(error.code))
        except Exception: print("Progress "+method+" aggregate unavailable: query or schema failed")

# Verify the telemetry catalog and simpler service/route count queries. Strict
# allowlists: never print unknown keys, values, request paths or raw log data.
def fixed_route_coverage(start,end):
    account=os.environ["CLOUDFLARE_ACCOUNT_ID"]
    token=os.environ["CLOUDFLARE_API_TOKEN"]
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,*args,**kwargs):return None
    opener=urllib.request.build_opener(NoRedirect())
    root=f"https://api.cloudflare.com/client/v4/accounts/{account}/workers/observability/telemetry/"
    def post(endpoint,body):
        req=urllib.request.Request(root+endpoint,data=json.dumps(body).encode(),headers={"Authorization":"Bearer "+token,"Content-Type":"application/json","Accept":"application/json"},method="POST")
        with opener.open(req,timeout=15) as response:return json.load(response)
    def eq(k,v):return {"key":k,"operation":"eq","type":"string","value":v}
    service=eq("$metadata.service","hem-hanzi")
    fields={"$metadata.service","$metadata.type","$workers.event.request.path","$workers.event.request.method","$workers.cpuTimeMs","$workers.outcome"}
    try:
        payload=post("keys",{"filters":[service]})
        rows=payload.get("result") or []
        present={r.get("key") for r in rows if isinstance(r,dict)} & fields
        print("Telemetry service catalog: "+json.dumps({"success":payload.get("success") is True,"known_keys":sorted(present)}))
    except urllib.error.HTTPError as error:print("Telemetry service catalog: HTTP "+str(error.code))
    except Exception:print("Telemetry service catalog unavailable")
    # No GROUP BY, no raw event result, only fixed route filters known from source.
    fixed=(("service",[service]),("progress-get",[service,eq("$workers.event.request.path","/api/progress"),eq("$workers.event.request.method","GET")]),("progress-post",[service,eq("$workers.event.request.path","/api/progress"),eq("$workers.event.request.method","POST")]),("shell",[service,eq("$workers.event.request.path","/")]))
    for label,filters in fixed:
        body={"queryId":"hh-fixed-"+label,"timeframe":{"from":int(start.timestamp()*1000),"to":int(end.timestamp()*1000)},"dry":True,"view":"calculations","ignoreSeries":True,"limit":1,
            "parameters":{"filters":filters,"filterCombination":"and","calculations":[{"operator":"count","alias":"fixed_count"},{"operator":"p99","key":"$workers.cpuTimeMs","keyType":"number","alias":"fixed_cpu_p99"}]}}
        try:
            payload=post("query",body);calcs=(payload.get("result") or {}).get("calculations") or []
            safe={"success":payload.get("success") is True,"calculation_rows":len(calcs),"aggregate_rows":0}
            for calc in calcs:
                if not isinstance(calc,dict):continue
                alias=calc.get("alias")
                if alias not in ("fixed_count","fixed_cpu_p99"):continue
                aggregates=calc.get("aggregates") or []
                safe["aggregate_rows"]+=len(aggregates)
                values=[r["value"] for r in aggregates if isinstance(r,dict) and isinstance(r.get("value"),(int,float))]
                if len(values)==1:safe[alias]=values[0]
            print("Telemetry fixed "+label+": "+json.dumps(safe,sort_keys=True))
        except urllib.error.HTTPError as error:print("Telemetry fixed "+label+": HTTP "+str(error.code))
        except Exception:print("Telemetry fixed "+label+": unavailable")


if __name__ == "__main__":
    try:
        check()
        if os.environ.get("HH_READ_WORKER_OUTCOMES") == "1":
            from datetime import datetime,timedelta,timezone
            deployed_at=active_deployment()
            end=datetime.now(timezone.utc)
            start=max(end-timedelta(hours=12),deployed_at)
            # Whole-second lower bound must not round into the previous deployment.
            if start.microsecond: start=start.replace(microsecond=0)+timedelta(seconds=1)
            if start>=end: raise ValueError("Active deployment observation window not yet available")
            print("Post-release window UTC: "+start.isoformat()+" to "+end.isoformat())
            worker_outcomes(start,end)
            cpu_breakdown(start,end)
            fixed_route_coverage(start,end)
            if active_deployment()!=deployed_at: raise ValueError("Active deployment changed during query")
    except ValueError as error:
        print(str(error) if str(error).startswith(("Missing or invalid", "Worker settings", "Expected D1", "Active ", "Inactive rollback", "Unexpected Worker deployment")) else "Cloudflare connection check failed")
        raise SystemExit(1)
    except Exception:
        print("Cloudflare connection check failed")
        raise SystemExit(1)


