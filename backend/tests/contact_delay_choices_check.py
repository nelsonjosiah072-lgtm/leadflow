"""Preview curl checks for selectable contact-email delays; no emails are sent."""
import os
from datetime import datetime, timedelta
from uuid import uuid4

from scheduling_feature_check import EMAIL, OTHER_EMAIL, user_token, call, fields


def parse(value):
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def run():
    assert os.environ["CLERK_SECRET_KEY"].startswith("sk_test_"), "Preview only"
    _, owner = user_token(EMAIL)
    _, other = user_token(OTHER_EMAIL)
    assert call("/api/")["message"] == "Hello World"
    assert call("/api/live/workspace", expected=401)["detail"] == "Not signed in"
    lead = call("/api/live/leads", owner, "POST", {
        "name": "Delay options check " + uuid4().hex[:8], "email": "delivered@resend.dev",
        "consent": True, "consent_note": "Provider sink preview test fixture; all future test schedules are cancelled.",
        "email_enabled": True,
    }, 201)
    path = f"/api/live/leads/{lead['id']}"

    def snapshot():
        workspace = call("/api/live/workspace", owner)
        current = next(item for item in workspace["leads"] if item["id"] == lead["id"])
        jobs = [item for item in workspace["emails"] if item["lead_id"] == lead["id"]]
        return current, jobs

    try:
        for index, days in enumerate([1, 2, 3, 7]):
            current, _ = snapshot()
            body = {"revision": current["revision"], "request_id": str(uuid4()), "kind": "call", "notes": "Simulated contact for delay verification, not a real call.", "schedule_next": True, "delay_days": days}
            if index == 0:
                assert call(path + "/contacts", other, "POST", body, 404)["detail"]
            saved = call(path + "/contacts", owner, "POST", body)
            assert parse(saved["next_contact_at"]) - parse(saved["last_contact_at"]) == timedelta(days=days)
            repeated = call(path + "/contacts", owner, "POST", body)
            assert repeated["revision"] == saved["revision"]
            assert len(repeated["contact_history"]) == index + 1
            _, jobs = snapshot()
            assert sum(job["status"] == "scheduled" for job in jobs) == 1
            assert sum(job["status"] == "cancelled" for job in jobs) == index
            assert len(jobs) == index + 1
            print(f"PASS {days}-day choice: one future email, server-based countdown, duplicate suppression and replacement")
        current, _ = snapshot()
        invalid = {"revision": current["revision"], "request_id": str(uuid4()), "kind": "call", "schedule_next": True, "delay_days": 5}
        assert call(path + "/contacts", owner, "POST", invalid, 422)["detail"]
        disabled = call(path, owner, "PUT", fields(current, email_enabled=False))
        assert disabled["next_contact_at"] is None
        denied = {**invalid, "revision": disabled["revision"], "delay_days": 1}
        assert call(path + "/contacts", owner, "POST", denied, 409)["detail"]
        logged = call(path + "/contacts", owner, "POST", {**denied, "schedule_next": False})
        assert logged["next_contact_at"] is None
        assert all(job["status"] == "cancelled" for job in snapshot()[1])
        print("PASS invalid delay rejected, disabled email prevents scheduling, manual contact remains available")
    finally:
        current, _ = snapshot()
        if current["next_contact_at"]:
            cleared = call(path + "/next-contact", owner, "PUT", {"revision": current["revision"], "due_at": None})
            assert cleared["next_contact_at"] is None
    print("PASS no test email sent and no test schedule left pending")


if __name__ == "__main__":
    run()