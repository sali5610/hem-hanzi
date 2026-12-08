"""One-time setup on the existing, isolated hem-hanzi Worker. Never log secrets."""
import os
import re
import json
import secrets
import urllib.request
import urllib.error

ORIGIN = "https://hem-hanzi.hothithuydung97.workers.dev"
DB_ID = "f725bde3-99d5-4cff-9101-6afc54eb036a"

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def initialize():
    account = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "")
    token = os.environ.get("CLOUDFLARE_API_TOKEN", "")
    if not re.fullmatch(r"[0-9a-fA-F]{32}", account) or not token:
        raise ValueError("Credentials missing")
    root = f"https://api.cloudflare.com/client/v4/accounts/{account}/workers/scripts/hem-hanzi"
    opener = urllib.request.build_opener(NoRedirect())
    def request(path, body=None):
        req = urllib.request.Request(
            root + path, method="GET" if body is None else "PUT",
            headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"},
            data=None if body is None else json.dumps(body).encode("utf-8"))
        try:
            with opener.open(req, timeout=30) as response:
                data = json.load(response)
        except urllib.error.HTTPError as exc:
            raise ValueError(f"Cloudflare API rejected {path} (HTTP {exc.code})") from None
        if data.get("success") is not True:
            raise ValueError("Cloudflare API did not confirm success")
        return data.get("result")

    def checked_bindings():
        settings = request("/settings")
        items = settings.get("bindings", [])
        by_name = {item.get("name"): item for item in items}
        if len(items) != len(by_name):
            raise ValueError("Duplicate binding names")
        db = by_name.get("HH_AUTH_DB", {})
        if db.get("type") != "d1" or (db.get("database_id") or db.get("id")) != DB_ID:
            raise ValueError("Dedicated D1 mismatch")
        for name in ("HH_AUTH_ORIGIN", "HH_GOOGLE_STAGING", "HH_GOOGLE_CLIENT_ID"):
            entry = by_name.get(name, {})
            if entry.get("type") != "plain_text" or not entry.get("text"):
                raise ValueError("Missing OAuth variable: " + name)
        if by_name["HH_AUTH_ORIGIN"]["text"] != ORIGIN or by_name["HH_GOOGLE_STAGING"]["text"] != "1":
            raise ValueError("OAuth origin or gate mismatch")
        if not by_name["HH_GOOGLE_CLIENT_ID"]["text"].endswith(".apps.googleusercontent.com"):
            raise ValueError("Google Client ID format mismatch")
        if by_name.get("HH_GOOGLE_CLIENT_SECRET", {}).get("type") != "secret_text":
            raise ValueError("Google Client Secret must be a secret")
        for name in ("HH_PROGRESS_STAGING", "HH_PROGRESS_WRITE_STAGING"):
            if name in by_name and (by_name[name].get("type") != "plain_text" or by_name[name].get("text") != "0"):
                raise ValueError("Progress gate must stay closed")
        return by_name

    bindings = checked_bindings()
    if "HH_SESSION_SECRET" not in bindings:
        request("/secrets", {"name": "HH_SESSION_SECRET",
                             "text": secrets.token_urlsafe(48),
                             "type": "secret_text"})
    if checked_bindings().get("HH_SESSION_SECRET", {}).get("type") != "secret_text":
        raise ValueError("Session secret not confirmed")
    print("PASS: expected D1, OAuth variables and session secret configured; progress gates closed. No app code or learning data changed.")

if __name__ == "__main__":
    try:
        initialize()
    except ValueError as exc:
        # Only messages authored above may be printed. JSON/parse errors are generic.
        msg = str(exc)
        allowed = ("Credentials missing", "Cloudflare API rejected", "Cloudflare API did not confirm success",
                   "Duplicate binding names", "Dedicated D1 mismatch", "Missing OAuth variable:",
                   "OAuth origin or gate mismatch", "Google Client ID format mismatch",
                   "Google Client Secret must be a secret", "Progress gate must stay closed",
                   "Session secret not confirmed")
        print(msg if msg.startswith(allowed) else "OAuth setup failed")
        raise SystemExit(1)
    except Exception:
        print("OAuth setup failed; inspect Worker settings before retry")
        raise SystemExit(1)
