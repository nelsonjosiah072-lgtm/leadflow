"""Public-preview curl smoke for property requirements; never sends email."""
import os
from urllib.parse import urlencode
from uuid import uuid4

from live_feature_check import USERS, bapi, call, fields
from models.live_leads import LiveLead, PropertyRequirements


def token_for_existing_user(email):
    assert os.environ["CLERK_SECRET_KEY"].startswith("sk_test_"), "Preview-only check"
    users = bapi("/users?" + urlencode({"email_address": email}))
    assert users, "Existing preview test account is required"
    session = bapi("/sessions", {"user_id": users[0]["id"]})
    return bapi(f"/sessions/{session['id']}/tokens", {"expires_in_seconds": 600})["jwt"]


def run():
    owner = token_for_existing_user(USERS["owner"])
    other = token_for_existing_user(USERS["other"])
    assert call("/api/")["message"] == "Hello World"
    assert call("/api/live/workspace", expected=401)["detail"] == "Not signed in"
    assert call("/api/phase-one-not-a-route", expected=404)["detail"] == "Not Found"
    requirements = {
        "currency": "USD", "budget_min": 450000, "budget_max": 700000,
        "preferred_areas": "Logan Square\nAvondale", "property_type": "house",
        "bedrooms_min": 3, "bathrooms_min": 2.5,
        "must_haves": "Step-free access and a garage", "deal_breakers": "Major renovation",
    }
    lead = call("/api/live/leads", owner, "POST", {
        "name": f"Property API smoke {uuid4().hex[:8]}", "email": "delivered@resend.dev",
        "consent": True, "consent_note": "Preview provider sink fixture; no real prospect. Future schedule cancelled by this check.",
        "email_enabled": True, "property_requirements": requirements,
    }, 201)
    lead_id = lead["id"]
    path = f"/api/live/leads/{lead_id}"

    def owned():
        workspace = call("/api/live/workspace", owner)
        return next(item for item in workspace["leads"] if item["id"] == lead_id), [item for item in workspace["emails"] if item["lead_id"] == lead_id]

    assert lead["property_requirements"] == requirements
    loaded, jobs = owned()
    assert loaded["property_requirements"] == requirements and not jobs
    assert not any(item["id"] == lead_id for item in call("/api/live/workspace", other)["leads"])
    assert call(path, other, "PUT", fields(lead, property_requirements=requirements), 404)["detail"]
    for invalid in [
        {"budget_min": -1}, {"budget_min": 8, "budget_max": 7}, {"currency": "EUR"},
        {"bedrooms_min": 1.5}, {"bathrooms_min": 2.25}, {"property_type": "unrecognized"},
    ]:
        assert call(path, owner, "PUT", fields(lead, property_requirements=invalid), 422)["detail"]
    assert owned()[0]["revision"] == lead["revision"]
    legacy = LiveLead.model_validate({key: value for key, value in lead.items() if key != "property_requirements"})
    assert legacy.property_requirements == PropertyRequirements()
    print("PASS USD requirements persist; legacy defaults, range/type validation, anonymous access and owner isolation")

    try:
        scheduled = call(path + "/contacts", owner, "POST", {
            "revision": lead["revision"], "request_id": str(uuid4()), "kind": "call",
            "notes": "Simulated contact for preview schedule-retention verification; no real call made.",
            "schedule_next": True, "delay_days": 7,
        })
        before, before_jobs = owned()
        assert len(before_jobs) == 1 and before_jobs[0]["status"] == "scheduled"
        updated_requirements = {**requirements, "budget_max": 775000, "must_haves": "Garage and outdoor space"}
        updated = call(path, owner, "PUT", fields(scheduled, property_requirements=updated_requirements))
        assert updated["priority"] == before["priority"]
        assert updated["contact_priority"] == before["contact_priority"]
        assert updated["next_contact_at"] == before["next_contact_at"]
        assert owned()[1] == before_jobs
        retained = call(path, owner, "PUT", fields(updated, notes="Old-client update omits the property field"))
        assert retained["property_requirements"] == updated_requirements
        assert call(path, owner, "PUT", fields(updated, property_requirements={}), 409)["detail"]
        zeroed = call(path, owner, "PUT", fields(retained, property_requirements={"budget_min": 0, "budget_max": 0, "bedrooms_min": 0, "bathrooms_min": 0}))
        assert zeroed["property_requirements"]["budget_min"] == 0
        assert zeroed["property_requirements"]["bedrooms_min"] == 0
        cleared = call(path, owner, "PUT", fields(zeroed, property_requirements={}))
        assert cleared["property_requirements"] == PropertyRequirements().model_dump()
        assert owned()[1] == before_jobs
        print("PASS requirements-only edits preserve readiness, contact order and pending schedule; no sends, stale update rejected, omissions retained, zero/clear supported")
    finally:
        current, _ = owned()
        if current["next_contact_at"]:
            cancelled = call(path + "/next-contact", owner, "PUT", {"revision": current["revision"], "due_at": None})
            assert cancelled["next_contact_at"] is None
    print("PASS future test schedule cancelled; no due email or real prospect used")


if __name__ == "__main__":
    run()