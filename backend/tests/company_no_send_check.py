"""Run existing company checks with synthetic acceptance, NEVER an email send.

Only fresh, labelled preview fixtures are touched. Cancel the future job via
the real owner-scoped API before recording a clearly MOCKED acceptance event.
No scheduled job is moved into the past and no production worker is invoked.
"""
import asyncio
import json
import os
from datetime import datetime, timezone

import company_feature_check as checks


async def synthetic_acceptance(lead_id, account):
    from lib.db import db

    assert os.environ["CLERK_SECRET_KEY"].startswith("sk_test_")
    user = json.loads(checks.FILE.read_text())[account]
    scope = {"owner_id": user["user_id"], "env": "preview", "lead_id": lead_id}
    lead = await db.live_leads.find_one({"id": lead_id, "owner_id": user["user_id"]})
    assert lead and lead["name"].startswith("Company check") and lead["email"] == "delivered@resend.dev"
    job = await db.live_emails.find_one({**scope, "id": lead["next_contact_job_id"], "status": "scheduled"})
    assert job and job["due_at"].replace(tzinfo=timezone.utc) > datetime.now(timezone.utc)
    checks.call(f"/api/live/leads/{lead_id}/next-contact", user["token"], "PUT",
                {"revision": lead["revision"], "due_at": None})
    accepted_at = datetime.now(timezone.utc)
    result = await db.live_emails.update_one({**scope, "id": job["id"], "status": "cancelled"}, {"$set": {
        "status": "accepted", "accepted_at": accepted_at,
        "provider_id": "mock-no-send-fixture", "detail": "MOCKED acceptance for reliability test; no email sent",
    }})
    assert result.modified_count == 1
    # Mirror the worker's denormalized marker only on this labelled fixture.
    # Manager queries intentionally do not reconstruct acceptance from logs.
    result = await db.live_leads.update_one({"id": lead_id, "owner_id": user["user_id"], "env": "preview"}, {
        "$set": {"last_scheduled_email_accepted_at": accepted_at},
        "$push": {"manager_activity": {"id": job["id"], "kind": "email_accepted",
                   "detail": "MOCKED scheduled acceptance; no email sent", "at": accepted_at}},
    })
    assert result.modified_count == 1
    print("MOCKED acceptance fixture recorded after cancellation; no provider or worker was called")
    return job


if __name__ == "__main__":
    checks.process_fixture = synthetic_acceptance
    asyncio.run(checks.run(no_send=True))