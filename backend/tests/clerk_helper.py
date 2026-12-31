"""Shared Clerk test-user/session helpers for tscheck backend tests.

Never prints CLERK_SECRET_KEY. Reuses the owner/other preview accounts documented
in /app/memory/test_credentials.md; never creates throwaway users against production.
"""
import json
import os
import urllib.parse
import urllib.request

PASSWORD = "Test-pass-12345!"
USERS = {
    "owner": os.environ.get("LEADFLOW_TEST_OWNER_EMAIL", "leadflow-owner+clerk_test@example.com"),
    "other": os.environ.get("LEADFLOW_TEST_OTHER_EMAIL", "leadflow-other+clerk_test@example.com"),
}


def _secret():
    key = os.environ.get("CLERK_SECRET_KEY")
    if key:
        return key
    for path in ("/app/backend/.env", "/app/.env"):
        if os.path.exists(path):
            for line in open(path):
                if line.startswith("CLERK_SECRET_KEY="):
                    return line.split("=", 1)[1].strip().strip('"')
    raise SystemExit("CLERK_SECRET_KEY is not set: report that clerk_init has not reached the preview")


def bapi(path, body=None):
    req = urllib.request.Request(
        "https://api.clerk.com/v1" + path,
        None if body is None else json.dumps(body).encode(),
        headers={
            "Authorization": f"Bearer {_secret()}",
            "Content-Type": "application/json",
            "User-Agent": "emergent-test",
        },
    )
    return json.load(urllib.request.urlopen(req))


def test_user(name: str) -> dict:
    """Finds or creates the fixed preview test account for `name` ("owner"/"other")."""
    email = USERS[name]
    assert _secret().startswith("sk_test_") and email.endswith("+clerk_test@example.com"), "Only isolated preview test identities are allowed"
    found = bapi("/users?" + urllib.parse.urlencode({"email_address": email}))
    return found[0] if found else bapi(
        "/users", {"email_address": [email], "password": PASSWORD, "skip_password_checks": True}
    )


def token_for(name: str, expires_in_seconds: int = 600) -> str:
    user = test_user(name)
    session = bapi("/sessions", {"user_id": user["id"]})
    return bapi(f"/sessions/{session['id']}/tokens", {"expires_in_seconds": expires_in_seconds})["jwt"]
