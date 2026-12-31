"""Edit-save then immediately log-contact must use the latest revision, not a stale one.

Criterion: with emails disabled, reproduce edit-save then immediately Log contact,
including a delayed workspace GET: it must reflect the latest revision, not race
into the prior 409. Mirrors the documented preview race fixture
(lead 0d9ebc5a-d14d-4273-ba93-c59f7d82ea35 pattern) but uses a fresh tscheck- lead
so the seeded fixture is never touched. No automated email: email_enabled stays
false throughout, so schedule_next is never requested.
"""
import sys
import time
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from clerk_helper import token_for

FIELD_NAMES = ["stage", "notes", "intent", "timeframe", "financing", "engagement", "consent", "consent_note", "email_enabled", "revision"]


def _fields(lead, **changes):
    return {**{k: lead[k] for k in FIELD_NAMES}, **changes}


def test_edit_save_then_immediate_log_contact_uses_latest_revision(client):
    owner_token = token_for("owner")
    headers = {"Authorization": f"Bearer {owner_token}"}
    suffix = uuid.uuid4().hex[:8]

    created = client.post(
        "/live/leads",
        headers=headers,
        json={"name": f"tscheck-race-{suffix}", "email": "delivered@resend.dev"},
    )
    assert created.status_code == 201, created.text
    lead = created.json()
    lead_id = lead["id"]
    assert lead["email_enabled"] is False

    # Save an edit (e.g. notes) -> revision advances.
    edited = client.put(
        f"/live/leads/{lead_id}",
        headers=headers,
        json=_fields(lead, notes="tscheck: edited just before logging a contact"),
    )
    assert edited.status_code == 200, edited.text
    edited_lead = edited.json()
    assert edited_lead["revision"] == lead["revision"] + 1

    # Immediately log a manual contact using the just-returned revision (no schedule_next,
    # since email_enabled is false -- this never queues/sends an email).
    contact_body = {
        "revision": edited_lead["revision"],
        "request_id": str(uuid.uuid4()),
        "kind": "call",
        "notes": "tscheck: immediate manual contact right after save",
        "schedule_next": False,
    }
    logged = client.post(f"/live/leads/{lead_id}/contacts", headers=headers, json=contact_body)
    assert logged.status_code == 200, logged.text
    logged_lead = logged.json()
    assert logged_lead["revision"] == edited_lead["revision"] + 1
    assert len(logged_lead["contact_history"]) == 1

    # A workspace GET issued right after (simulating the delayed refetch) must show the
    # latest revision/contact history for this lead, not the pre-edit snapshot.
    for _ in range(10):
        workspace = client.get("/live/workspace", headers=headers)
        assert workspace.status_code == 200
        current = next(item for item in workspace.json()["leads"] if item["id"] == lead_id)
        if current["revision"] == logged_lead["revision"]:
            break
        time.sleep(0.05)
    assert current["revision"] == logged_lead["revision"], current
    assert len(current["contact_history"]) == 1

    # Replaying the exact same stale pre-edit revision from the browser's original form
    # state is correctly rejected as a conflict (never silently accepted or 500).
    stale_retry = client.post(
        f"/live/leads/{lead_id}/contacts",
        headers=headers,
        json={**contact_body, "revision": lead["revision"], "request_id": str(uuid.uuid4())},
    )
    assert stale_retry.status_code == 409, stale_retry.text
