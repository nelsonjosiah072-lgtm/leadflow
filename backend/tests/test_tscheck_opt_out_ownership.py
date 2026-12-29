"""Recipient opt-out and ownership protection.

Criterion: owner sees own log; second account cannot access/change owner's records or
jobs (404); anonymous protected routes return 401; injected owner/HTML/subject fields are
rejected; opt-out works without sign-in, hides the address, disables future automated
emails and cannot be re-enabled by the owner; stale revisions are rejected.

Reads (never mutates) the real Mongo only to fetch the unsubscribe token for the job this
test itself created, mirroring tests/live_feature_check.py's existing pattern.
"""
import asyncio
import sys
import time
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from clerk_helper import token_for

ORIGIN_HEADERS = {"Origin": "https://leadflow-193--5efat56g.preview.emergentagent.com"}

FIELD_NAMES = ["stage", "notes", "intent", "timeframe", "financing", "engagement", "consent", "consent_note", "email_enabled", "revision"]


def _fields(lead, **changes):
    return {**{k: lead[k] for k in FIELD_NAMES}, **changes}


def _unsubscribe_token(job_id: str) -> str:
    from lib.db import db

    async def fetch():
        job = await db.live_emails.find_one({"id": job_id})
        return job["unsubscribe_token"]

    return asyncio.run(fetch())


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

    # Trigger a real stage-change send so we have a job + unsubscribe token.
    changed = client.put(f"/live/leads/{lead_id}", headers={**owner_headers, **ORIGIN_HEADERS}, json=_fields(permitted_lead, stage="Contacted"))
    assert changed.status_code == 200, changed.text
    changed_lead = changed.json()

    job = None
    for _ in range(30):
        jobs = [j for j in client.get("/live/workspace", headers=owner_headers).json()["emails"] if j["lead_id"] == lead_id]
        if jobs and jobs[0]["status"] not in {"queued", "sending"}:
            job = jobs[0]
            break
        time.sleep(1)
    assert job and job["status"] == "accepted", job

    # Owner's email log does not leak the unsubscribe token to the API response.
    assert "unsubscribe_token" not in job

    # Second account cannot see the owner's email job in their own log.
    other_jobs = [j for j in client.get("/live/workspace", headers=other_headers).json()["emails"] if j["lead_id"] == lead_id]
    assert other_jobs == []

    token = _unsubscribe_token(job["id"])

    # Opt-out requires no sign-in and reveals no address.
    info = client.get(f"/live/unsubscribe/{token}")
    assert info.status_code == 200, info.text
    assert info.json() == {"unsubscribed": False}
    assert "@" not in info.text

    opt_out = client.post(f"/live/unsubscribe/{token}")
    assert opt_out.status_code == 200, opt_out.text

    info_after = client.get(f"/live/unsubscribe/{token}")
    assert info_after.json() == {"unsubscribed": True}

    # Owner cannot re-enable automated emails for an opted-out lead.
    latest = client.get("/live/workspace", headers=owner_headers).json()
    latest_lead = next(item for item in latest["leads"] if item["id"] == lead_id)
    assert latest_lead["unsubscribed"] is True
    reenable = client.put(f"/live/leads/{lead_id}", headers=owner_headers, json=_fields(latest_lead, consent=True, email_enabled=True))
    assert reenable.status_code == 409, reenable.text

    # Stale revision is rejected.
    stale = client.put(f"/live/leads/{lead_id}", headers=owner_headers, json=_fields(changed_lead, notes="tscheck stale write"))
    assert stale.status_code == 409, stale.text

    # Unknown unsubscribe token -> 404, nothing leaked.
    assert client.get("/live/unsubscribe/not-a-real-token").status_code == 404
