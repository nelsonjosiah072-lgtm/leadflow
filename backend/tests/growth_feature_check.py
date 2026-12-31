"""Real preview API regression; only labelled fixtures, no email or stage changes."""
import json
from pathlib import Path
import uuid

from live_feature_check import call

USERS = Path("/tmp/company-reliability-identities.json")


def run():
    users = json.loads(USERS.read_text())
    def api(actor, path, method="GET", body=None, expected=200):
        return call("/api" + path, users[actor]["token"], method, body, expected)
    suffix = uuid.uuid4().hex[:10]
    source = api("manager_a", "/company/lead-sources", "POST", {"name": "Growth web " + suffix}, 201)
    foreign = api("manager_b", "/company/lead-sources", "POST", {"name": "Growth other " + suffix}, 201)
    api("manager_a", "/company/lead-sources", "POST", {"name": source["name"].upper()}, 409)
    api("agent_a", "/company/lead-sources", "POST", {"name": "Forbidden source " + suffix}, 403)
    api("agent_a", "/company/source-roi", expected=403)
    call("/api/company/source-roi", expected=401)
    lead = api("agent_a", "/live/leads", "POST", {"name": "Growth check " + suffix, "email": "delivered@resend.dev"}, 201)
    lead_id = lead["id"]
    first = api("agent_a", f"/live/deals/{lead_id}")
    assert first["revision"] == 0 and len(first["tasks"]) == 11
    assert [t["title"] for t in first["tasks"]] == ["Offer submitted", "Offer accepted", "Earnest money deposited", "Inspection scheduled", "Inspection completed", "Financing approved", "Appraisal completed", "Title work completed", "Final walkthrough completed", "Closing scheduled", "Closing completed"]
    assert not any(d["lead_id"] == lead_id for d in api("agent_a", "/live/deals")["deals"]), "GET created a deal"
    for actor in ["manager_a", "agent_b", "manager_b"]:
        api(actor, f"/live/deals/{lead_id}", expected=404)
    call(f"/api/live/deals/{lead_id}", expected=401)
    workspace = api("agent_a", "/live/deals")
    assert source["id"] in {s["id"] for s in workspace["sources"]}
    assert foreign["id"] not in {s["id"] for s in workspace["sources"]}
    today, month = workspace["server_today"], workspace["server_today"][:7]
    body = {"revision": 0, "source_id": source["id"], "tasks": [{"key": t["key"], "completed": True, "due_date": today} for t in first["tasks"]], "closing_date": today, "commission_cents": 500000, "notes": "PRIVATE GROWTH NOTE " + suffix}
    api("agent_a", f"/live/deals/{lead_id}", "PUT", {**body, "owner_id": users["manager_a"]["user_id"]}, 422)
    api("agent_a", f"/live/deals/{lead_id}", "PUT", {**body, "source_id": foreign["id"]}, 404)
    api("agent_b", f"/live/deals/{lead_id}", "PUT", body, 404)
    api("manager_a", f"/live/deals/{lead_id}", "PUT", body, 404)
    api("agent_a", f"/live/deals/{lead_id}", "PUT", {**body, "tasks": body["tasks"][:-1]}, 422)
    saved = api("agent_a", f"/live/deals/{lead_id}", "PUT", body)
    assert saved["revision"] == 1 and saved["commission_cents"] == 500000
    assert all(t["completed_at"] for t in saved["tasks"])
    reloaded = api("agent_a", f"/live/deals/{lead_id}")
    assert reloaded["tasks"] == saved["tasks"] and reloaded["updated_at"] == saved["updated_at"]
    api("agent_a", f"/live/deals/{lead_id}", "PUT", body, 409)
    spending = {"month": month, "amount_cents": 100000, "revision": 0}
    api("agent_a", f"/company/lead-sources/{source['id']}/spend", "PUT", spending, 403)
    api("manager_b", f"/company/lead-sources/{source['id']}/spend", "PUT", spending, 404)
    api("manager_a", f"/company/lead-sources/{source['id']}/spend", "PUT", {**spending, "amount_cents": -1}, 422)
    api("manager_a", f"/company/lead-sources/{source['id']}/spend", "PUT", {**spending, "amount_cents": 1.5}, 422)
    api("manager_a", f"/company/lead-sources/{source['id']}/spend", "PUT", {**spending, "company_id": "other"}, 422)
    cost = api("manager_a", f"/company/lead-sources/{source['id']}/spend", "PUT", spending)
    assert cost["revision"] == 1
    api("manager_a", f"/company/lead-sources/{source['id']}/spend", "PUT", spending, 409)
    report = api("manager_a", f"/company/source-roi?month={month}")
    row = next(r for r in report["rows"] if r["source_id"] == source["id"])
    assert (row["closed_deals"], row["commission_cents"], row["spend_cents"], row["roi_percent"]) == (1, 500000, 100000, 400.0)
    assert not any(word in json.dumps(report) for word in [lead["email"], lead["name"], body["notes"], "owner_id", "tasks"])
    other_report = api("manager_b", f"/company/source-roi?month={month}&company_id={users['manager_a']['user_id']}")
    assert source["id"] not in {r["source_id"] for r in other_report["rows"]}
    api("manager_a", "/company/source-roi?month=invalid", expected=422)
    unknown = api("agent_a", f"/live/deals/{lead_id}", "PUT", {**body, "revision": 1, "commission_cents": None})
    assert unknown["tasks"][0]["completed_at"] == saved["tasks"][0]["completed_at"]
    row = next(r for r in api("manager_a", f"/company/source-roi?month={month}")["rows"] if r["source_id"] == source["id"])
    assert row["missing_commission"] == 1 and row["roi_percent"] is None
    zero = api("manager_a", f"/company/lead-sources/{source['id']}/spend", "PUT", {**spending, "amount_cents": 0, "revision": 1})
    api("agent_a", f"/live/deals/{lead_id}", "PUT", {**body, "revision": 2})
    row = next(r for r in api("manager_a", f"/company/source-roi?month={month}")["rows"] if r["source_id"] == source["id"])
    assert row["spend_cents"] == 0 and row["roi_percent"] is None and row["missing_commission"] == 0
    api("manager_a", f"/company/lead-sources/{source['id']}/spend", "PUT", {**spending, "revision": zero["revision"]})
    renamed = api("manager_a", f"/company/lead-sources/{source['id']}", "PUT", {"name": source["name"] + " renamed", "revision": source["revision"]})
    assert renamed["id"] == source["id"]
    unchanged = next(l for l in api("agent_a", "/live/workspace")["leads"] if l["id"] == lead_id)
    assert all(unchanged[k] == lead[k] for k in ["revision", "stage", "notes", "last_contact_at", "next_contact_at", "email_enabled"])
    assert not any(j["lead_id"] == lead_id for j in api("agent_a", "/live/workspace")["emails"])
    member = next(m for m in api("manager_a", "/users")["users"] if m["user_id"] == users["agent_a"]["user_id"])
    try:
        api("manager_a", f"/users/{member['user_id']}/access", "PATCH", {"active": False, "revision": member["revision"]})
        api("agent_a", "/live/deals", expected=403)
        api("agent_a", f"/live/deals/{lead_id}", expected=403)
    finally:
        latest = next(m for m in api("manager_a", "/users")["users"] if m["user_id"] == member["user_id"])
        if latest["status"] == "suspended":
            api("manager_a", f"/users/{member['user_id']}/access", "PATCH", {"active": True, "revision": latest["revision"]})
    print("PASS real company source/spend CRUD, exact 11 milestones, commission ROI400%, unknown/zero handling, stale-write rejection, owner/tenant/role/paused denial, private-field omission and unchanged lead/email state. No email sent.")


if __name__ == "__main__":
    run()