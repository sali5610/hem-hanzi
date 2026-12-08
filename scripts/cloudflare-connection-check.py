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
if __name__ == "__main__":
    try:
        check()
    except ValueError as error:
        print(str(error) if str(error).startswith(("Missing or invalid", "Worker settings", "Expected D1")) else "Cloudflare connection check failed")
        raise SystemExit(1)
    except Exception:
        print("Cloudflare connection check failed")
        raise SystemExit(1)
