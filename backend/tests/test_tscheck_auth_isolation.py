"""Protected private lead workspace: auth required, owner-only isolation.

Criterion: "Protected private lead workspace with email/Google sign-in and safe sign-out."
"""
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from clerk_helper import token_for


def test_workspace_requires_auth_and_isolates_owners(client):
    # Anonymous: protected route rejects with 401, no data leaked.
    anon = client.get("/live/workspace")
    assert anon.status_code == 401, anon.text

    owner_token = token_for("owner")
    other_token = token_for("other")
    owner_headers = {"Authorization": f"Bearer {owner_token}"}
    other_headers = {"Authorization": f"Bearer {other_token}"}

    owner_ws = client.get("/live/workspace", headers=owner_headers)
    assert owner_ws.status_code == 200, owner_ws.text
    assert "reply_to" in owner_ws.json()

    name = f"tscheck-auth-{uuid.uuid4().hex[:8]}"
    created = client.post(
        "/live/leads",
        headers=owner_headers,
        json={"name": name, "email": "delivered@resend.dev"},
    )
    assert created.status_code == 201, created.text
    lead = created.json()
    lead_id = lead["id"]

    # Owner sees their own new record.
    owner_ws2 = client.get("/live/workspace", headers=owner_headers)
    assert any(item["id"] == lead_id for item in owner_ws2.json()["leads"]) 

    # Second account cannot see or mutate the owner's record.
    other_ws = client.get("/live/workspace", headers=other_headers)
    assert not any(item["id"] == lead_id for item in other_ws.json()["leads"])

    other_get_attempt = client.put(
        f"/live/leads/{lead_id}",
        headers=other_headers,
        json={**{k: lead[k] for k in ["stage", "notes", "intent", "timeframe", "financing", "engagement", "consent", "consent_note", "email_enabled"]}, "revision": lead["revision"]},
    )
    assert other_get_attempt.status_code == 404, other_get_attempt.text
