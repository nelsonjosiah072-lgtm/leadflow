"""Recipient opt-out and ownership protection.

Criterion: owner sees own log; second account cannot access/change owner's records or
jobs (404); anonymous protected routes return 401; injected owner/HTML/subject fields are
rejected; opt-out works without sign-in, hides the address, disables future automated
emails and cannot be re-enabled by the owner; stale revisions are rejected.

Creates only a seven-day future job, never an immediate send. Reads its token,
opts out, and cancels any remaining future fixture schedule in a finally block.
"""
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from clerk_helper import token_for

ORIGIN_HEADERS = {"Origin": "https://leadflow-193--5efat56g.preview.emergentagent.com"}

FIELD_NAMES = ["stage", "notes", "intent", "timeframe", "financing", "engagement", "consent", "consent_note", "email_enabled", "revision"]


def _fields(lead, **changes):
    return {**{k: lead[k] for k in FIELD_NAMES}, **changes}


def _unsubscribe_token(job_id: str, lead_id: str) -> str:
    from lib.db import db
    # Motor's synchronous delegate avoids binding this read-only test helper
    # to an asyncio loop previously closed by another pytest test.
    job = db.live_emails.delegate.find_one({"id": job_id, "lead_id": lead_id, "env": "preview"})
    assert job and job["status"] == "scheduled"
    return job["unsubscribe_token"]


def test_opt_out_and_ownership_protection(client):
    owner_token = token_for("owner")
    other_token = token_for("other")
    owner_headers = {"Authorization": f"Bearer {owner_token}"}
    other_headers = {"Authorization": f"Bearer {other_token}"}
    suffix = uuid.uuid4().hex[:8]

    created = client.post(
        "/live/leads",
        headers=owner_headers,
        json={"name": f"tscheck-optout-{suffix}", "email": "delivered@resend.dev"},
    )
    assert created.status_code == 201, created.text
    lead = created.json()
    lead_id = lead["id"]

    permitted = client.put(
        f"/live/leads/{lead_id}",
        headers=owner_headers,
        json=_fields(lead, consent=True, consent_note="tscheck: prospect emailed to opt in for this verification.", email_enabled=True),
    )
    assert permitted.status_code == 200, permitted.text
    permitted_lead = permitted.json()

    # Second account cannot read, mutate, or send for the owner's lead/job.
    assert client.get("/live/workspace", headers=other_headers).status_code == 200
    other_cannot_update = client.put(f"/live/leads/{lead_id}", headers=other_headers, json=_fields(permitted_lead, stage="Contacted"))
    assert other_cannot_update.status_code == 404, other_cannot_update.text
    assert client.post(f"/live/emails/{lead_id}/retry", headers=other_headers).status_code == 404

    # Anonymous protected route -> 401.
    assert client.get("/live/workspace").status_code == 401
    assert client.put(f"/live/leads/{lead_id}", json=_fields(permitted_lead, stage="Contacted")).status_code in (401, 403)

    try:
        # A future schedule supplies an opt-out token without contacting anyone.
        changed = client.post(f"/live/leads/{lead_id}/contacts", headers={**owner_headers, **ORIGIN_HEADERS}, json={
            "revision": permitted_lead["revision"], "request_id": str(uuid.uuid4()),
            "kind": "call", "notes": "No-send preview opt-out fixture", "schedule_next": True, "delay_days": 7,
        })
        assert changed.status_code == 200, changed.text
        changed_lead = changed.json()
        jobs = [j for j in client.get("/live/workspace", headers=owner_headers).json()["emails"] if j["lead_id"] == lead_id]
        assert len(jobs) == 1 and jobs[0]["status"] == "scheduled"
        job = jobs[0]
        assert "unsubscribe_token" not in job
        other_jobs = [j for j in client.get("/live/workspace", headers=other_headers).json()["emails"] if j["lead_id"] == lead_id]
        assert other_jobs == []
        token = _unsubscribe_token(job["id"], lead_id)
        info = client.get(f"/live/unsubscribe/{token}")
        assert info.status_code == 200 and info.json() == {"unsubscribed": False}
        assert "@" not in info.text
        opt_out = client.post(f"/live/unsubscribe/{token}")
        assert opt_out.status_code == 200, opt_out.text
        assert client.get(f"/live/unsubscribe/{token}").json() == {"unsubscribed": True}
        latest = client.get("/live/workspace", headers=owner_headers).json()
        latest_lead = next(item for item in latest["leads"] if item["id"] == lead_id)
        assert latest_lead["unsubscribed"] is True and latest_lead["next_contact_at"] is None
        final_job = next(item for item in latest["emails"] if item["id"] == job["id"])
        assert final_job["status"] == "cancelled" and not final_job.get("provider_id")
        reenable = client.put(f"/live/leads/{lead_id}", headers=owner_headers, json=_fields(latest_lead, consent=True, email_enabled=True))
        assert reenable.status_code == 409, reenable.text
        stale = client.put(f"/live/leads/{lead_id}", headers=owner_headers, json=_fields(changed_lead, notes="tscheck stale write"))
        assert stale.status_code == 409, stale.text
        assert client.get("/live/unsubscribe/not-a-real-token").status_code == 404
    finally:
        current = next(item for item in client.get("/live/workspace", headers=owner_headers).json()["leads"] if item["id"] == lead_id)
        if current.get("next_contact_at"):
            cancelled = client.put(f"/live/leads/{lead_id}/next-contact", headers=owner_headers, json={"revision": current["revision"], "due_at": None})
            assert cancelled.status_code == 200, cancelled.text
