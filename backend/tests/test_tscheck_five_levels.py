"""Five lead likelihood levels reflecting readiness.

Criterion: "Five lead likelihood levels reflecting readiness." Verifies all five exact
labels are reachable from documented signals, unknown is neutral, explicit not-interested
is Highly unlikely, and reasons are explained.
"""
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from clerk_helper import token_for


def test_five_likelihood_levels_from_signals(client):
    token = token_for("owner")
    headers = {"Authorization": f"Bearer {token}"}
    suffix = uuid.uuid4().hex[:8]

    cases = [
        ("Neutral", {}),
        ("Highly likely", {"stage": "Qualified", "intent": "ready", "timeframe": "soon", "financing": "ready"}),
        ("Very likely", {"intent": "ready", "engagement": "responsive"}),
        ("Unlikely", {"intent": "exploring"}),
        ("Highly unlikely", {"intent": "not-interested"}),
    ]

    created_ids = []
    for expected_level, signals in cases:
        resp = client.post(
            "/live/leads",
            headers=headers,
            json={"name": f"tscheck-priority-{expected_level.replace(' ', '')}-{suffix}", "email": "delivered@resend.dev", **signals},
        )
        assert resp.status_code == 201, resp.text
        lead = resp.json()
        created_ids.append(lead["id"])
        assert lead["priority"]["level"] == expected_level, (expected_level, lead["priority"])
        assert lead["priority"]["reasons"], "priority must explain its factors"

    # Sanity: all five created rows are distinct and present in the owner's workspace.
    workspace = client.get("/live/workspace", headers=headers)
    assert workspace.status_code == 200
    ids_in_workspace = {item["id"] for item in workspace.json()["leads"]}
    assert set(created_ids) <= ids_in_workspace
