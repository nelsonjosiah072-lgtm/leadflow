"""Re-runnable integration smoke. Sends only to Resend's provider test sink."""
import asyncio
import json
import os
from pathlib import Path
import subprocess
import sys
import time
import urllib.parse
import urllib.request
import uuid

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from tests.email_test_safety import require_real_email_opt_in
from dotenv import load_dotenv
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

BASE = "https://leadflow-193--5efat56g.preview.emergentagent.com"
PASSWORD = "Test-pass-12345!"
USERS = {"owner": "leadflow-owner+clerk_test@example.com", "other": "leadflow-other+clerk_test@example.com"}

def bapi(path, body=None):
    req = urllib.request.Request("https://api.clerk.com/v1" + path, None if body is None else json.dumps(body).encode(), headers={"Authorization": f"Bearer {os.environ['CLERK_SECRET_KEY']}", "Content-Type": "application/json", "User-Agent": "emergent-test"})
    return json.load(urllib.request.urlopen(req))

def provision():
    assert os.environ["CLERK_SECRET_KEY"].startswith("sk_test_"), "Tests must never provision production users"
    identities = {}
    for name, email in USERS.items():
        found = bapi("/users?" + urllib.parse.urlencode({"email_address": email}))
        user = found[0] if found else bapi("/users", {"email_address": [email], "password": PASSWORD, "skip_password_checks": True})
        identities[name] = user["id"]
        if name == "owner":
            ticket = bapi("/sign_in_tokens", {"user_id": user["id"], "expires_in_seconds": 600})["token"]
            path = Path("/tmp/clerk_ticket_live_owner")
            path.write_text(ticket)
            path.chmod(0o600)
    Path("/tmp/leadflow-test-identities.json").write_text(json.dumps(identities))
    print("Preview-only owner and second-user test accounts ready; browser ticket stored privately.")

def call(path, token=None, method="GET", body=None, expected=200):
    args = ["curl", "-sS", "--max-time", "45", "-X", method, "-w", "\n%{http_code}", "-H", f"Origin: {BASE}"]
    if token:
        args.extend(["-H", f"Authorization: Bearer {token}"])
    if body is not None:
        args.extend(["-H", "Content-Type: application/json", "--data-binary", json.dumps(body)])
    result = subprocess.run([*args, BASE + path], check=True, capture_output=True, text=True)
    raw, status = result.stdout.rsplit("\n", 1)
    data = json.loads(raw)
    assert int(status) == expected, (path, status, data)
    return data

def fields(lead, **changes):
    names = ["stage", "notes", "intent", "timeframe", "financing", "engagement", "consent", "consent_note", "email_enabled", "revision"]
    return {**{key: lead[key] for key in names}, **changes}

async def token_for_job(job_id):
    from lib.db import db
    job = await db.live_emails.find_one({"id": job_id})
    return job["unsubscribe_token"]

def run():
    require_real_email_opt_in()
    identities = json.loads(Path("/tmp/leadflow-test-identities.json").read_text())
    tokens = {}
    for name, user_id in identities.items():
        session = bapi("/sessions", {"user_id": user_id})
        tokens[name] = bapi(f"/sessions/{session['id']}/tokens", {"expires_in_seconds": 600})["jwt"]
    owner, other = tokens["owner"], tokens["other"]
    assert call("/api/")["message"] == "Hello World"
    assert call("/api/clerk/config")["enabled"]
    assert call("/api/live/workspace", expected=401)["detail"] == "Not signed in"
    assert call("/api/live/workspace", owner)["reply_to"] == USERS["owner"]
    assert call("/api/live/workspace", owner)["email_configured"]
    fake = {"name": "Fictional Lead", "email": "fake@example.com"}
    assert "detail" in call("/api/live/leads", owner, "POST", fake, 422)
    assert "detail" in call("/api/live/leads", owner, "POST", {"name": "Injected Owner", "email": "delivered@resend.dev", "owner_id": identities["other"]}, 422)
    cases = [("Warm", {}), ("Hot", {"stage": "Qualified", "intent": "ready", "timeframe": "soon", "financing": "ready"}), ("Hot", {"intent": "ready", "engagement": "responsive"}), ("Cold", {"intent": "exploring"}), ("Cold", {"intent": "not-interested"})]
    first = None
    for expected, signals in cases:
        lead = call("/api/live/leads", owner, "POST", {"name": f"API Check {expected} {uuid.uuid4().hex[:4]}", "email": "delivered@resend.dev", **signals}, 201)
        assert lead["priority"]["level"] == expected, lead
        assert lead["priority"]["reasons"]
        if first is None:
            first = lead
    assert first
    path = f"/api/live/leads/{first['id']}"
    assert not any(item["id"] == first["id"] for item in call("/api/live/workspace", other)["leads"])
    call(path, other, "PUT", fields(first, stage="Contacted"), 404)
    no_permission = call(path, owner, "PUT", fields(first, stage="Contacted"))
    assert not any(item["lead_id"] == first["id"] for item in call("/api/live/workspace", owner)["emails"])
    permitted = call(path, owner, "PUT", fields(no_permission, consent=True, consent_note="Provider test sink: explicitly opted in for this verification.", email_enabled=True))
    changed = call(path, owner, "PUT", fields(permitted, stage="Qualified", intent="ready", timeframe="soon", financing="ready"))
    assert changed["priority"]["level"] == "Hot"
    job = None
    for _ in range(35):
        matches = [item for item in call("/api/live/workspace", owner)["emails"] if item["lead_id"] == first["id"]]
        if matches and matches[0]["status"] not in {"queued", "sending"}:
            job = matches[0]
            break
        time.sleep(1)
    assert job and job["status"] == "accepted" and job["provider_id"], job
    print("PASS real managed-email request accepted by provider test sink; not claiming inbox delivery.")
    call(f"/api/live/emails/{job['id']}/retry", other, "POST", expected=404)
    unchanged = call(path, owner, "PUT", fields(changed, notes="Updated without a stage change"))
    assert len([item for item in call("/api/live/workspace", owner)["emails"] if item["lead_id"] == first["id"]]) == 1
    optout_token = asyncio.run(token_for_job(job["id"]))
    assert not call(f"/api/live/unsubscribe/{optout_token}")["unsubscribed"]
    assert call(f"/api/live/unsubscribe/{optout_token}", method="POST")["message"]
    refreshed = next(item for item in call("/api/live/workspace", owner)["leads"] if item["id"] == first["id"])
    assert refreshed["unsubscribed"] and not refreshed["email_enabled"]
    call(path, owner, "PUT", fields(refreshed, consent=True, email_enabled=True), 409)
    call(path, owner, "PUT", fields(unchanged), 409)
    converted = call(path, owner, "PUT", fields(refreshed, stage="Converted"))
    assert converted["stage"] == "Converted"
    assert len([item for item in call("/api/live/workspace", owner)["emails"] if item["lead_id"] == first["id"]]) == 1
    print("PASS public API, auth, ownership isolation, consent, Hot/Warm/Cold ratings, stage trigger, no duplicate, opt-out, stale revision and converted exclusion.")

if __name__ == "__main__":
    provision() if "--prepare" in sys.argv else run()