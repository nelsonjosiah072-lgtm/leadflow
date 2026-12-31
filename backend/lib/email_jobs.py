"""Shared, atomic email processing for immediate and platform-scheduled work."""
import hashlib
import secrets
import uuid
from datetime import datetime, timedelta, timezone
import httpx
from fastapi import HTTPException
from pymongo import ReturnDocument
from emailer import email_content, send_email
from lib.db import db
from lib.live_repository import LeadRepository, authorize, rate_limit
from lib.company_access import ENV, activity

def now():
    return datetime.now(timezone.utc)

async def build_scheduled_job(lead: dict, owner_id: str, origin: str, due_at: datetime, job_id: str | None = None):
    token = secrets.token_urlsafe(32)
    await db.live_unsubscribes.insert_one({"token_hash": hashlib.sha256(token.encode()).hexdigest(), "lead_id": lead["id"], "owner_id": owner_id})
    return {"id": job_id or str(uuid.uuid4()), "owner_id": owner_id, "company_id": lead.get("company_id"), "env": lead.get("env", ENV), "lead_id": lead["id"], "lead_name": lead["name"], "stage": lead["stage"], "revision": lead["revision"], "status": "scheduled", "kind": "scheduled-followup", "due_at": due_at, "created_at": now(), "detail": "Scheduled enquiry update; checked every 15 minutes", "provider_id": None, "origin": origin, "unsubscribe_token": token}

async def cancel_pending(owner_id: str, lead_id: str, detail: str, except_id: str | None = None):
    lead = await db.live_leads.find_one({"id": lead_id, "owner_id": owner_id, "env": {"$in": [ENV, None]}}, {"company_id": 1})
    if not lead:
        return
    query = {"owner_id": owner_id, "lead_id": lead_id, "company_id": lead.get("company_id"), "env": {"$in": [ENV, None]}, "status": {"$in": ["scheduled", "queued"]}}
    if except_id:
        query["id"] = {"$ne": except_id}
    await db.live_emails.update_many(query, {"$set": {"status": "cancelled", "detail": detail}})

async def process_email(job_id: str):
    job = await db.live_emails.find_one_and_update({"id": job_id, "env": {"$in": [ENV, None]}, "$or": [{"status": "queued"}, {"status": "scheduled", "due_at": {"$lte": now()}}]}, {"$set": {"status": "sending", "detail": "Submitting to email provider", "started_at": now()}}, return_document=ReturnDocument.AFTER)
    if not job:
        return
    scheduled = job.get("kind") == "scheduled-followup"
    try:
        lead = await LeadRepository(job["owner_id"]).get(job["lead_id"])
        authorize({"user_id": job["owner_id"]}, "send", lead)
        if job.get("company_id") != lead.get("company_id"):
            raise HTTPException(403, "The email and lead do not belong to the same company context.")
        superseded = lead.get("next_contact_job_id") != job_id if scheduled else lead["revision"] != job["revision"]
        if not lead["consent"] or not lead["email_enabled"] or lead.get("unsubscribed") or lead.get("intent") == "not-interested" or lead["stage"] != job["stage"] or superseded or lead["stage"] == "Converted":
            await db.live_emails.update_one({"id": job_id}, {"$set": {"status": "cancelled", "detail": "Lead changed, converted, opted out, or schedule was superseded."}})
            if scheduled:
                await db.live_leads.update_one({"id": lead["id"], "owner_id": job["owner_id"], "next_contact_job_id": job_id}, {"$set": {"next_contact_at": None, "next_contact_job_id": None}, "$inc": {"revision": 1}})
            return
        if scheduled:
            try:
                await rate_limit(f"send-lead:{lead['id']}", 1, 60)
                await rate_limit(f"send-user:{job['owner_id']}", 10, 600)
                await rate_limit("send-app", 10, 600)
            except HTTPException as exc:
                if exc.status_code != 429:
                    raise
                await db.live_emails.update_one({"id": job_id}, {"$set": {"status": "scheduled", "due_at": now() + timedelta(minutes=15), "detail": "Waiting for sending capacity; original next-contact time is retained."}})
                return
        subject, html = email_content(lead["name"], job["stage"], job["origin"], job["unsubscribe_token"])
        provider_id = await send_email(to=[lead["email"]], subject=subject, html=html, reply_to=lead["reply_to"], idempotency_key=f"leadflow-{job_id}")
        accepted_at = now()
        await db.live_emails.update_one({"id": job_id, "owner_id": job["owner_id"]}, {"$set": {"status": "accepted", "accepted_at": accepted_at, "provider_id": provider_id, "detail": "Accepted by the email provider. Inbox delivery is not confirmed."}})
        lead_scope = {"id": lead["id"], "owner_id": job["owner_id"], "company_id": lead.get("company_id"), "env": {"$in": [ENV, None]}}
        event = activity("email_accepted", "Scheduled follow-up accepted by provider" if scheduled else "Stage-change email accepted by provider", accepted_at)
        change = {"$push": {"manager_activity": {"$each": [event], "$slice": -50}}}
        if scheduled:
            change["$max"] = {"last_scheduled_email_accepted_at": accepted_at}
        await db.live_leads.update_one(lead_scope, change)
        if scheduled:
            await db.live_leads.update_one({"id": lead["id"], "owner_id": job["owner_id"], "next_contact_job_id": job_id}, {"$set": {"next_contact_at": None, "next_contact_job_id": None}, "$inc": {"revision": 1}})
    except httpx.RequestError:
        await db.live_emails.update_one({"id": job_id}, {"$set": {"status": "unknown", "detail": "Provider connection interrupted. Delivery is uncertain; do not resend automatically."}})
    except HTTPException as exc:
        uncertain = exc.status_code == 502
        await db.live_emails.update_one({"id": job_id}, {"$set": {"status": "unknown" if uncertain else "failed", "detail": "Provider response uncertain. Check before resending." if uncertain else str(exc.detail)}})
    except Exception:
        await db.live_emails.update_one({"id": job_id}, {"$set": {"status": "unknown", "detail": "Processing interrupted. Check before resending to avoid a duplicate."}})

async def process_due_emails(run_id: str):
    await db.live_scheduler.update_one({"id": "followups"}, {"$set": {"last_run_at": now(), "last_run_status": "Checking due emails"}}, upsert=True)
    try:
        jobs = await db.live_emails.find({"env": {"$in": [ENV, None]}, "status": "scheduled", "due_at": {"$lte": now()}}, {"id": 1}).sort("due_at", 1).limit(10).to_list(10)
        for job in jobs:
            await process_email(job["id"])
        await db.live_scheduler.update_one({"id": "followups"}, {"$set": {"last_run_status": f"Checked {len(jobs)} due emails", "last_run_at": now()}})
        await db.live_cron_runs.update_one({"id": run_id}, {"$set": {"status": "completed"}})
    except Exception:
        await db.live_scheduler.update_one({"id": "followups"}, {"$set": {"last_run_status": "Check interrupted; next scheduled check will resume"}})
        await db.live_cron_runs.update_one({"id": run_id}, {"$set": {"status": "failed"}})