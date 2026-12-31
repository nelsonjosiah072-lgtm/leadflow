"""Real immediate prospect follow-up on eligible stage change.

Criterion: with recorded consent and per-lead email enabled, a saved stage change queues
an immediate provider request and the log shows accepted + provider_id (never "delivered").
Creating a lead, editing notes without a stage change, no permission, and Converted must
not send. Sends only to delivered@resend.dev, kept to one send for this file (app limit
10/10min).
"""
import time
import sys
import uuid
from pathlib import Path
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))
from clerk_helper import token_for
from email_test_safety import real_email_tests_enabled, require_real_email_opt_in

pytestmark = pytest.mark.skipif(not real_email_tests_enabled(), reason="Real-email test intentionally disabled without separate approval and opt-in")

ORIGIN_HEADERS = {"Origin": "https://leadflow-193--5efat56g.preview.emergentagent.com"}

FIELD_NAMES = ["stage", "notes", "intent", "timeframe", "financing", "engagement", "consent", "consent_note", "email_enabled", "revision"]


def _fields(lead, **changes):
    return {**{k: lead[k] for k in FIELD_NAMES}, **changes}


def test_stage_change_sends_email_other_paths_do_not(client):
    require_real_email_opt_in()
    token = token_for("owner")
    headers = {"Authorization": f"Bearer {token}"}
    suffix = uuid.uuid4().hex[:8]

    created = client.post(
        "/live/leads",
        headers=headers,
        json={"name": f"tscheck-emailsend-{suffix}", "email": "delivered@resend.dev"},
    )
    assert created.status_code == 201, created.text
    lead = created.json()
    lead_id = lead["id"]

    # Creating the lead must not have queued any email.
    workspace = client.get("/live/workspace", headers=headers).json()
    assert not any(j["lead_id"] == lead_id for j in workspace["emails"])

    # Editing notes without a stage change: no permission yet either -> still no send.
    no_permission = client.put(f"/live/leads/{lead_id}", headers=headers, json=_fields(lead, notes="tscheck note, no stage change"))
    assert no_permission.status_code == 200, no_permission.text
    no_permission_lead = no_permission.json()
    workspace2 = client.get("/live/workspace", headers=headers).json()
    assert not any(j["lead_id"] == lead_id for j in workspace2["emails"])

    # Grant consent + email_enabled without changing stage: still no send (no stage change).
    permitted = client.put(
        f"/live/leads/{lead_id}",
        headers=headers,
        json=_fields(no_permission_lead, consent=True, consent_note="tscheck: prospect emailed to opt in for this verification.", email_enabled=True),
    )
    assert permitted.status_code == 200, permitted.text
    permitted_lead = permitted.json()
    workspace3 = client.get("/live/workspace", headers=headers).json()
    assert not any(j["lead_id"] == lead_id for j in workspace3["emails"])

    # Eligible stage change with consent + email_enabled -> queues an immediate send.
    changed = client.put(f"/live/leads/{lead_id}", headers={**headers, **ORIGIN_HEADERS}, json=_fields(permitted_lead, stage="Contacted"))
    assert changed.status_code == 200, changed.text
    changed_lead = changed.json()

    job = None
    for _ in range(30):
        jobs = [j for j in client.get("/live/workspace", headers=headers).json()["emails"] if j["lead_id"] == lead_id]
        if jobs and jobs[0]["status"] not in {"queued", "sending"}:
            job = jobs[0]
            break
        time.sleep(1)
    assert job is not None, "email job never left queued/sending"
    assert job["status"] == "accepted", job
    assert job["provider_id"], "accepted job must carry a provider id"
    assert "delivered" not in job["detail"].lower() or "not confirmed" in job["detail"].lower() or "not confirm" in job["detail"].lower()

    # Moving to Converted must never send, even with consent/email enabled.
    converted = client.put(f"/live/leads/{lead_id}", headers=headers, json=_fields(changed_lead, stage="Converted"))
    assert converted.status_code == 200, converted.text
    jobs_after_convert = [j for j in client.get("/live/workspace", headers=headers).json()["emails"] if j["lead_id"] == lead_id]
    # only the one earlier accepted job should exist, nothing new queued for the Converted move
    assert len(jobs_after_convert) == 1, jobs_after_convert

    # An injected owner_id / html / subject on create is rejected (model forbids extra fields / validated separately).
    other_token = token_for("other")
    injected = client.post(
        "/live/leads",
        headers=headers,
        json={"name": f"tscheck-injected-{suffix}", "email": "delivered@resend.dev", "owner_id": "someone-else", "html": "<b>x</b>", "subject": "hi"},
    )
    assert injected.status_code == 422, injected.text
