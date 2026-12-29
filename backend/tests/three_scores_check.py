"""Public-preview API smoke for three-color lead readiness; no emails sent."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
import sys
import uuid

sys.path.insert(0, str(Path(__file__).resolve().parent))
from live_feature_check import call, fields
from scheduling_feature_check import user_token, EMAIL
from lib.contact_priority import contact_priority_for
from lib.lead_priority import priority_for

def run():
    _, token = user_token(EMAIL)
    assert call("/api/")["message"] == "Hello World"
    assert call("/api/live/workspace", expected=401)["detail"] == "Not signed in"
    assert call("/api/no-score-route", expected=404)["detail"] == "Not Found"
    created = []
    for expected, rank, signals in [("Hot", 3, {"intent": "ready", "engagement": "responsive"}), ("Warm", 2, {}), ("Cold", 1, {"intent": "exploring"}), ("Cold", 1, {"intent": "not-interested"})]:
        lead = call("/api/live/leads", token, "POST", {"name": f"Score check {expected} {uuid.uuid4().hex[:5]}", "email": "delivered@resend.dev", **signals}, 201)
        assert lead["priority"]["level"] == expected and lead["priority"]["rank"] == rank
        assert lead["priority"]["reasons"]
        assert not lead["email_enabled"]
        created.append(lead)
    warm = created[1]
    updated = call(f"/api/live/leads/{warm['id']}", token, "PUT", fields(warm, intent="ready", financing="ready"))
    assert updated["priority"]["level"] == "Hot"
    workspace = call("/api/live/workspace", token)
    assert set(item["priority"]["level"] for item in workspace["leads"]) <= {"Hot", "Warm", "Cold"}
    assert not any(job["lead_id"] in {lead["id"] for lead in created} for job in workspace["emails"])
    sample = {"stage": "Appointment", "intent": "exploring", "timeframe": "unknown", "financing": "ready", "engagement": "unknown", "created_at": datetime.now(timezone.utc)}
    assert priority_for(sample).level == "Hot"  # exact 65-point threshold
    sample["financing"] = "unknown"
    assert priority_for(sample).level == "Warm"
    sample["stage"] = "Contacted"
    assert priority_for(sample).level == "Cold"  # 35 points
    overdue = {**created[1], "created_at": datetime.now(timezone.utc), "next_contact_at": datetime.now(timezone.utc) - timedelta(days=2)}
    upcoming = {**created[0], "created_at": datetime.now(timezone.utc), "next_contact_at": datetime.now(timezone.utc) + timedelta(days=2)}
    assert contact_priority_for(overdue).score > contact_priority_for(upcoming).score
    print("PASS public API, auth rejection, Hot/Warm/Cold mapping and ranks, threshold boundaries, saved updates, existing record recalculation, and urgency ordering. No emails sent.")

if __name__ == "__main__":
    run()