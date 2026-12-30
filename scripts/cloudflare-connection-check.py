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

# Read aggregate invocation outcomes only. No raw logs, request URLs,
# headers, account/device identifiers, payloads, or database rows.
def worker_outcomes():
    from datetime import datetime, timedelta, timezone
    account = os.environ["CLOUDFLARE_ACCOUNT_ID"]
    token = os.environ["CLOUDFLARE_API_TOKEN"]
    end = datetime.now(timezone.utc)
    start = end - timedelta(hours=12)
    query = """query HHOutcomes($accountTag: string, $datetimeStart: string, $datetimeEnd: string, $scriptName: string) {
      viewer { accounts(filter: {accountTag: $accountTag}) {
        workersInvocationsAdaptive(limit: 100, filter: {
          scriptName: $scriptName, datetime_geq: $datetimeStart, datetime_leq: $datetimeEnd
        }) {
          dimensions { status }
          sum { requests errors }
          quantiles { cpuTimeP50 cpuTimeP99 }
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
        print("Worker invocation metrics: last 12 hours, aggregate only")
        allowed = {"success","exceededCpu","exceededMemory","exception","internalError","scriptThrewException","canceled","clientDisconnected","unknown","exceededResources","responseStreamDisconnected","insufficientResources"}
        for row in rows:
            outcome = row["dimensions"]["status"]
            outcome = outcome if outcome in allowed else "other"
            sums, quantiles = row.get("sum",{}), row.get("quantiles",{})
            values = {k:v for k,v in {**sums,**quantiles}.items() if k in ("requests","errors","cpuTimeP50","cpuTimeP99") and isinstance(v,(int,float))}
            print(json.dumps({"outcome":outcome,**values},sort_keys=True))
        if not rows: print("No aggregate invocation rows returned")
    except urllib.error.HTTPError as error:
        print("Worker invocation metrics unavailable: HTTP "+str(error.code))
    except Exception:
        print("Worker invocation metrics unavailable: request or schema failed")

if __name__ == "__main__":
    try:
        check()
        if os.environ.get("HH_READ_WORKER_OUTCOMES") == "1": worker_outcomes()
    except ValueError as error:
        print(str(error) if str(error).startswith(("Missing or invalid", "Worker settings", "Expected D1")) else "Cloudflare connection check failed")
        raise SystemExit(1)
    except Exception:
        print("Cloudflare connection check failed")
        raise SystemExit(1)
