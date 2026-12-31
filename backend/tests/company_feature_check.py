"""Preview-only company isolation / manager smoke, with isolated Clerk users."""
import asyncio
import json
import os
from pathlib import Path
import sys
import urllib.parse
import uuid
from datetime import datetime, timedelta, timezone

sys.path.insert(0, str(Path(__file__).resolve().parent))
from live_feature_check import bapi, call, fields, PASSWORD
from email_test_safety import require_real_email_opt_in

ACCOUNTS = {
    "manager_a": "leadflow-company-manager-a+clerk_test@example.com",
    "manager_b": "leadflow-company-manager-b+clerk_test@example.com",
    "agent_a": "leadflow-company-agent-a+clerk_test@example.com",
    "agent_b": "leadflow-company-agent-b+clerk_test@example.com",
    "ui_manager": "leadflow-company-demo+clerk_test@example.com",
    "ui_agent": "leadflow-company-agent-ui+clerk_test@example.com",
}
FILE = Path("/tmp/company-test-identities.json")


def prepare():
    assert os.environ["CLERK_SECRET_KEY"].startswith("sk_test_"), "Never provision production accounts"
    result = {}
    for label, email in ACCOUNTS.items():
        found = bapi("/users?" + urllib.parse.urlencode({"email_address": email}))
        user = found[0] if found else bapi("/users", {"email_address": [email], "password": PASSWORD, "skip_password_checks": True, "first_name": "Preview", "last_name": label.replace("_", " ").title()})
        session = bapi("/sessions", {"user_id": user["id"]})
        token = bapi(f"/sessions/{session['id']}/tokens", {"expires_in_seconds": 600})["jwt"]
        result[label] = {"user_id": user["id"], "email": email, "token": token}
        if label.startswith("ui_"):
            ticket = bapi("/sign_in_tokens", {"user_id": user["id"], "expires_in_seconds": 600})["token"]
            path = Path(f"/tmp/clerk_ticket_company_{label}")
            path.write_text(ticket)
            path.chmod(0o600)
    FILE.write_text(json.dumps(result))
    FILE.chmod(0o600)
    print("Prepared six isolated preview test accounts; tokens/tickets stored privately. No company role or real recipient was created.")


async def process_fixture(lead_id, account):
    require_real_email_opt_in()
    from lib.db import db
    from lib.email_jobs import process_email
    users = json.loads(FILE.read_text())
    owner_id = users[account]["user_id"]
    assert os.environ["CLERK_SECRET_KEY"].startswith("sk_test_")
    lead = await db.live_leads.find_one({"id": lead_id, "owner_id": owner_id})
    assert lead and lead["name"].startswith("Company check") and lead["email"] == "delivered@resend.dev"
    job = await db.live_emails.find_one({"id": lead.get("next_contact_job_id"), "owner_id": owner_id, "lead_id": lead_id, "status": "scheduled"})
    assert job, "Fixture must have a pending schedule"
    due = datetime.now(timezone.utc) - timedelta(seconds=5)
    await db.live_emails.update_one({"id": job["id"], "owner_id": owner_id, "status": "scheduled"}, {"$set": {"due_at": due}})
    await db.live_leads.update_one({"id": lead_id, "owner_id": owner_id}, {"$set": {"next_contact_at": due}})
    await process_email(job["id"])
    sent = await db.live_emails.find_one({"id": job["id"], "owner_id": owner_id})
    assert sent["status"] == "accepted" and sent.get("accepted_at"), sent.get("detail")
    print("PASS isolated scheduled test-sink email accepted with exact acceptance timestamp")
    return job


_real_process_fixture = process_fixture


async def run(no_send=False):
    if no_send:
        if process_fixture is _real_process_fixture:
            raise RuntimeError("No-send company checks require the synthetic fixture handler")
    else:
        require_real_email_opt_in()
    from lib.db import db
    users = json.loads(FILE.read_text())
    assert os.environ["CLERK_SECRET_KEY"].startswith("sk_test_")
    def api(actor, path, method="GET", body=None, expected=200):
        return call(path, users[actor]["token"] if actor else None, method, body, expected)
    assert call("/api/")["message"] == "Hello World"
    for path in ["/api/company/state", "/api/company/overview", "/api/users", "/api/demo/enquiries/unknown"]:
        assert api(None, path, expected=401)["detail"]
    assert call("/api/demo/context")["authenticated"] is False
    company = {}
    for suffix in ("a", "b"):
        label = f"manager_{suffix}"
        state = api(label, "/api/company/state")
        if not state["company"]:
            state = api(label, "/api/company", "POST", {"name": f"Company check API {suffix.upper()}", "share_existing_leads": True}, 201)
        assert state["company"]["name"].startswith("Company check") and state["member"]["role"] == "manager"
        company[suffix] = state["company"]["id"]
    assert company["a"] != company["b"]
    lead_ids = []
    for suffix in ("a", "b"):
        manager, agent = f"manager_{suffix}", f"agent_{suffix}"
        lead = api(agent, "/api/live/leads", "POST", {"name": f"Company check {suffix.upper()} {uuid.uuid4().hex[:6]}", "email": "delivered@resend.dev", "notes": f"PRIVATE_NOTE_{suffix}", "property_requirements": {"must_haves": f"PRIVATE_PROPERTY_{suffix}"}, "consent": True, "consent_note": "Provider sink test permission only.", "email_enabled": True}, 201)
        lead_ids.append(lead["id"])
        state = api(agent, "/api/company/state")
        if not state["company"]:
            invite = api(manager, "/api/company/invitations", "POST", {"email": users[agent]["email"]}, 201)
            api("manager_b" if suffix == "a" else "manager_a", f"/api/company/invitations/{invite['id']}/accept", "POST", {"share_existing_leads": True}, 404)
            api(agent, f"/api/company/invitations/{invite['id']}/accept", "POST", {"share_existing_leads": False}, 422)
            state = api(agent, f"/api/company/invitations/{invite['id']}/accept", "POST", {"share_existing_leads": True})
        assert state["company"]["id"] == company[suffix] and state["member"]["role"] == "agent"
    a, b = lead_ids
    def own(actor, lead_id): return next(row for row in api(actor, "/api/live/workspace")["leads"] if row["id"] == lead_id)
    api("agent_a", "/api/company/overview", expected=403)
    api("agent_a", "/api/users", expected=403)
    api("agent_a", "/api/company/invitations", "POST", {"email": users["agent_b"]["email"]}, 403)
    for actor, foreign in [("agent_a", b), ("manager_a", b), ("manager_b", a), ("agent_b", a)]:
        api(actor, f"/api/live/leads/{foreign}", "PUT", fields(own("agent_b" if foreign == b else "agent_a", foreign)), 404)
    api("manager_a", f"/api/live/leads/{a}", "PUT", fields(own("agent_a", a)), 404)
    api("manager_a", f"/api/company/leads/{b}", expected=404)
    api("manager_b", f"/api/company/leads/{a}", expected=404)
    api("manager_a", "/api/company/overview?agent_id=" + users["agent_b"]["user_id"], expected=404)
    api("agent_a", f"/api/live/leads/{a}", "PUT", {**fields(own("agent_a", a)), "company_id": company["b"]}, 422)
    for suffix, permitted, forbidden in [("a", a, b), ("b", b, a)]:
        overview = api(f"manager_{suffix}", "/api/company/overview?attention_only=false")
        assert any(row["id"] == permitted for row in overview["leads"])
        assert not any(row["id"] == forbidden for row in overview["leads"])
        encoded = json.dumps(overview)
        assert "PRIVATE_NOTE" not in encoded and "PRIVATE_PROPERTY" not in encoded and "delivered@resend.dev" not in encoded
    print("PASS two isolated companies, verified invitations, owner-only edits, manager-only summary access, private-field exclusion and cross-company rejection")

    invite = api("manager_b", "/api/company/invitations", "POST", {"email": users["agent_a"]["email"]}, 201)
    api("agent_a", f"/api/company/invitations/{invite['id']}/accept", "POST", {"share_existing_leads": True}, 409)
    api("manager_a", f"/api/company/invitations/{invite['id']}", "DELETE", expected=404)
    api("manager_b", f"/api/company/invitations/{invite['id']}", "DELETE")
    assert api("agent_a", "/api/company/state")["company"]["id"] == company["a"]

    actor = "agent_a"
    current = own(actor, a)
    api(actor, f"/api/live/leads/{a}/contacts", "POST", {"revision": current["revision"], "request_id": str(uuid.uuid4()), "kind": "call", "notes": "PRIVATE_CONTACT_NOTE", "schedule_next": True, "delay_days": 1})
    job = await process_fixture(a, actor)
    flagged = api("manager_a", f"/api/company/leads/{a}")
    assert flagged["needs_attention"] and flagged["accepted_at"]
    assert "PRIVATE_CONTACT_NOTE" not in json.dumps(api("manager_a", "/api/company/overview"))
    current = own(actor, a)
    api(actor, f"/api/live/leads/{a}", "PUT", fields(current, notes="PRIVATE_NOTE_EDIT"))
    assert api("manager_a", f"/api/company/leads/{a}")["needs_attention"]
    current = own(actor, a)
    api(actor, f"/api/live/leads/{a}/contacts", "POST", {"revision": current["revision"], "request_id": str(uuid.uuid4()), "kind": "meeting", "schedule_next": False})
    assert not api("manager_a", f"/api/company/leads/{a}")["needs_attention"]
    print("PASS exact scheduled acceptance triggers attention, private edits do not clear it, later logged contact clears it")

    members = api("manager_a", "/api/users")
    target = next(row for row in members["users"] if row["user_id"] == users["agent_a"]["user_id"])
    api("agent_a", f"/api/users/{target['user_id']}/role", "PATCH", {"role": "manager", "revision": target["revision"]}, 403)
    api("manager_b", f"/api/users/{target['user_id']}/role", "PATCH", {"role": "manager", "revision": target["revision"]}, 404)
    promoted = api("manager_a", f"/api/users/{target['user_id']}/role", "PATCH", {"role": "manager", "revision": target["revision"]})
    assert api("agent_a", "/api/company/overview")["company"]["id"] == company["a"]
    api("agent_a", f"/api/users/{target['user_id']}/role", "PATCH", {"role": "agent", "revision": promoted["revision"]}, 409)
    demoted = api("manager_a", f"/api/users/{target['user_id']}/role", "PATCH", {"role": "agent", "revision": promoted["revision"]})
    api("agent_a", "/api/company/overview", expected=403)
    paused = api("manager_a", f"/api/users/{target['user_id']}/access", "PATCH", {"active": False, "revision": demoted["revision"]})
    api("agent_a", "/api/live/workspace", expected=403)
    api("agent_a", "/api/company", "POST", {"name": "Cannot escape tenant", "share_existing_leads": True}, 409)
    assert api(None, f"/api/live/unsubscribe/{job['unsubscribe_token']}")["unsubscribed"] is False
    assert api(None, f"/api/live/unsubscribe/{job['unsubscribe_token']}", "POST")["message"]
    restored = api("manager_a", f"/api/users/{target['user_id']}/access", "PATCH", {"active": True, "revision": paused["revision"]})
    assert restored["status"] == "active" and own("agent_a", a)["unsubscribed"]
    print("PASS same-company role grants, immediate demotion/suspension checks, no self-demotion or tenant escape, opt-out still works after suspension")

    body = {"request_id": str(uuid.uuid4()), "full_name": "API Preview Demo Check", "company": "API validation only - not sent", "agents": "Just me"}
    api(None, "/api/demo/enquiries", "POST", body, 401)
    api("agent_a", "/api/demo/enquiries", "POST", {**body, "email": "arbitrary-recipient@example.com"}, 422)
    enquiry = api("agent_a", "/api/demo/enquiries", "POST", body, 201)
    duplicate = api("agent_a", "/api/demo/enquiries", "POST", body, 201)
    assert enquiry["id"] == duplicate["id"] and enquiry["email"] == users["agent_a"]["email"]
    api("manager_a", f"/api/demo/enquiries/{enquiry['id']}", expected=404)
    api("manager_b", f"/api/demo/enquiries/{enquiry['id']}/send", "POST", {}, 404)
    api("agent_a", f"/api/demo/enquiries/{enquiry['id']}/send", "POST", {"to": "arbitrary-recipient@example.com"}, 422)
    assert enquiry["notification_status"] == enquiry["confirmation_status"] == "pending"
    print("PASS authenticated own-enquiry records, verified recipient binding, deduplication and no open relay; API demo fixture not sent")
    Path("/tmp/company-check-results.json").write_text(json.dumps({"company_a": company["a"], "company_b": company["b"], "lead_a": a, "lead_b": b, "demo_id": enquiry["id"]}))


if __name__ == "__main__":
    if "--prepare" in sys.argv:
        prepare()
    elif "--process-fixture" in sys.argv:
        index = sys.argv.index("--process-fixture")
        asyncio.run(process_fixture(sys.argv[index + 1], sys.argv[index + 2]))
    else:
        asyncio.run(run())