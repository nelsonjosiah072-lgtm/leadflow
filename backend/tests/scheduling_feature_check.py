"""Preview-only end-to-end checks. Real sends target the provider sink only."""
import asyncio
import json
import os
from pathlib import Path
import sys
import time
import urllib.parse
import uuid
from datetime import datetime, timedelta, timezone
import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
from live_feature_check import bapi, call, fields, PASSWORD
from email_test_safety import require_real_email_opt_in

EMAIL = "leadflow-schedules+clerk_test@example.com"
OTHER_EMAIL = "leadflow-other+clerk_test@example.com"

def prepare():
    assert os.environ["CLERK_SECRET_KEY"].startswith("sk_test_"), "Preview-only test provisioning"
    found = bapi("/users?" + urllib.parse.urlencode({"email_address": EMAIL}))
    user = found[0] if found else bapi("/users", {"email_address": [EMAIL], "password": PASSWORD, "skip_password_checks": True})
    token = bapi("/sign_in_tokens", {"user_id": user["id"], "expires_in_seconds": 600})["token"]
    file = Path("/tmp/clerk_ticket_schedules")
    file.write_text(token)
    file.chmod(0o600)
    print("Preview schedule-test account ready; short-lived browser ticket stored privately.")

def user_token(email):
    user = bapi("/users?" + urllib.parse.urlencode({"email_address": email}))[0]
    session = bapi("/sessions", {"user_id": user["id"]})
    return user["id"], bapi(f"/sessions/{session['id']}/tokens", {"expires_in_seconds": 600})["jwt"]

async def fixture_change(lead_id, owner_id, action):
    if action == "due":
        require_real_email_opt_in()
    from lib.db import db
    lead = await db.live_leads.find_one({"id": lead_id, "owner_id": owner_id})
    assert lead and lead["name"].startswith("Schedule check") and lead["email"] == "delivered@resend.dev"
    job = await db.live_emails.find_one({"id": lead["next_contact_job_id"], "owner_id": owner_id})
    if action == "due":
        due = datetime.now(timezone.utc) - timedelta(days=2)
        await db.live_emails.update_one({"id": job["id"], "owner_id": owner_id}, {"$set": {"due_at": due}})
        await db.live_leads.update_one({"id": lead_id, "owner_id": owner_id}, {"$set": {"next_contact_at": due}})
    return job["id"], job["unsubscribe_token"]

async def check_flow():
    require_real_email_opt_in()
    owner_id, token = user_token(EMAIL)
    _, other = user_token(OTHER_EMAIL)
    def snapshot(): return call("/api/live/workspace", token)
    def current(lead_id): return next(item for item in snapshot()["leads"] if item["id"] == lead_id)
    assert snapshot()["scheduler"]["configured"]
    assert call("/api/cron/followups", method="POST", body={}, expected=401)["detail"] == "Unauthorized"
    secret = os.environ["WEBHOOK_CRON_SECRET"]
    call("/api/cron/followups", secret, "POST", {}, 400)
    base = {"name": "Schedule check ready " + uuid.uuid4().hex[:5], "email": "delivered@resend.dev", "intent": "ready", "timeframe": "soon", "financing": "ready", "engagement": "responsive", "consent": True, "consent_note": "Provider test sink permission for scheduler verification only.", "email_enabled": True}
    lead = call("/api/live/leads", token, "POST", base, 201)
    body = {"revision": lead["revision"], "request_id": str(uuid.uuid4()), "kind": "call", "notes": "Discussed requested property requirements.", "schedule_next": True, "delay_days": 2}
    endpoint = f"/api/live/leads/{lead['id']}/contacts"
    call(endpoint, other, "POST", body, 404)
    saved = call(endpoint, token, "POST", body)
    assert len(saved["contact_history"]) == 1 and saved["next_contact_at"]
    delta = datetime.fromisoformat(saved["next_contact_at"].replace("Z", "+00:00")) - datetime.fromisoformat(saved["last_contact_at"].replace("Z", "+00:00"))
    assert delta == timedelta(days=2)
    duplicate = call(endpoint, token, "POST", body)
    assert len(duplicate["contact_history"]) == 1 and duplicate["next_contact_at"] == saved["next_contact_at"]
    next_path = f"/api/live/leads/{lead['id']}/next-contact"
    call(next_path, other, "PUT", {"revision": saved["revision"], "due_at": None}, 404)
    call(next_path, token, "PUT", {"revision": saved["revision"], "due_at": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()}, 422)
    future = (datetime.now(timezone.utc) + timedelta(days=3)).isoformat()
    changed = call(next_path, token, "PUT", {"revision": saved["revision"], "due_at": future})
    assert changed["next_contact_at"]
    jobs = [item for item in snapshot()["emails"] if item["lead_id"] == lead["id"]]
    assert sum(job["status"] == "scheduled" for job in jobs) == 1
    assert sum(job["status"] == "cancelled" for job in jobs) == 1
    moderate = call("/api/live/leads", token, "POST", {**base, "name": "Schedule check overdue " + uuid.uuid4().hex[:5], "intent": "unknown", "timeframe": "unknown", "financing": "unknown", "engagement": "unknown"}, 201)
    moderate = call(f"/api/live/leads/{moderate['id']}/contacts", token, "POST", {**body, "revision": moderate["revision"], "request_id": str(uuid.uuid4())})
    await fixture_change(moderate["id"], owner_id, "due")
    ordered = snapshot()["leads"]
    assert next(item for item in ordered if item["id"] == moderate["id"])["contact_priority"]["urgency"] == "overdue"
    assert [item["id"] for item in ordered].index(moderate["id"]) < [item["id"] for item in ordered].index(lead["id"])
    cancelled = call(f"/api/live/leads/{moderate['id']}/next-contact", token, "PUT", {"revision": moderate["revision"], "due_at": None})
    assert cancelled["next_contact_at"] is None
    notes = call(f"/api/live/leads/{lead['id']}", token, "PUT", fields(changed, notes="Notes-only edit must retain the scheduled next contact"))
    assert notes["next_contact_at"] == changed["next_contact_at"]
    job_id, _ = await fixture_change(lead["id"], owner_id, "due")
    run_id = "verification-" + str(uuid.uuid4())
    envelope = {"event": "schedule.triggered", "schedule_id": "leadflow-followups", "run_id": run_id, "dispatch_time": datetime.now(timezone.utc).isoformat(), "data": None}
    started = time.monotonic()
    ack = call("/api/cron/followups", secret, "POST", envelope)
    assert ack["accepted"] and not ack["duplicate"] and time.monotonic() - started < 5
    assert call("/api/cron/followups", secret, "POST", envelope)["duplicate"]
    sent = None
    for _ in range(35):
        data = snapshot()
        job = next(item for item in data["emails"] if item["id"] == job_id)
        if job["status"] not in {"scheduled", "sending", "queued"}:
            sent = job
            break
        await asyncio.sleep(1)
    assert sent and sent["status"] == "accepted" and sent["provider_id"], sent
    assert current(lead["id"])["next_contact_at"] is None
    another = current(lead["id"])
    another = call(endpoint, token, "POST", {**body, "revision": another["revision"], "request_id": str(uuid.uuid4())})
    _, unsubscribe_token = await fixture_change(lead["id"], owner_id, "inspect")
    call(f"/api/live/unsubscribe/{unsubscribe_token}", method="POST")
    opted_out = current(lead["id"])
    assert opted_out["next_contact_at"] is None and opted_out["contact_priority"]["urgency"] == "excluded"
    assert not any(job["status"] == "scheduled" for job in snapshot()["emails"] if job["lead_id"] == lead["id"])
    print("PASS next-contact scheduling, duplicate prevention, rescheduling, cancellation, owner isolation, urgency order, authenticated cron ack/dedupe, actual provider acceptance, and opt-out.")

def run():
    doc = yaml.safe_load(Path("/app/.emergent/crons.yml").read_text())
    assert len(doc["crons"]) <= 5
    job = next(item for item in doc["crons"] if item["name"] == "leadflow-followups")
    assert job["cron"] == "*/15 * * * *" and job["endpoint"] == "{{BASE_URL}}/api/cron/followups" and job["enabled"]
    assert set(job) <= {"name", "description", "cron", "endpoint", "method", "enabled"}
    assert call("/api/")["message"] == "Hello World"
    asyncio.run(check_flow())

if __name__ == "__main__":
    prepare() if "--prepare" in sys.argv else run()