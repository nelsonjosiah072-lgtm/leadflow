import hmac
import os
import uuid
from datetime import timedelta
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from pydantic import ValidationError
from pymongo.errors import DuplicateKeyError
from clerk_auth import require_user
from lib.db import db
from lib.email_jobs import build_scheduled_job, cancel_pending, process_due_emails
from lib.live_repository import LeadRepository, authorize, rate_limit
from lib.company_access import activity
from models.live_leads import ContactLogCreate, ContactRecord, CronAck, CronEnvelope, LiveLead, NextContactUpdate
from routers.live_leads import app_origin, now, serialize, verified_email

router = APIRouter()

def eligible(lead):
    return lead["consent"] and lead["email_enabled"] and not lead.get("unsubscribed") and lead["stage"] != "Converted" and lead.get("intent") != "not-interested"

@router.post("/live/leads/{lead_id}/contacts", response_model=LiveLead)
async def log_contact(lead_id: str, body: ContactLogCreate, request: Request, user=Depends(require_user)):
    repo = LeadRepository(user["user_id"])
    lead = await repo.get(lead_id)
    authorize(user, "update", lead)
    if any(item["id"] == body.request_id for item in lead.get("contact_history", [])):
        return serialize(lead)
    if lead["revision"] != body.revision:
        raise HTTPException(409, "This lead changed. Refresh before logging this contact.")
    if body.schedule_next and not eligible(lead):
        raise HTTPException(409, "Enable recorded enquiry permission and email follow-ups for an active, interested prospect before scheduling.")
    await rate_limit(f"log-contact:{user['user_id']}", 30, 3600)
    at = now()
    due = at + timedelta(days=body.delay_days) if body.schedule_next else None
    job_id = str(uuid.uuid4()) if due else None
    reply_to = await verified_email(user["user_id"]) if due else lead["reply_to"]
    job = await build_scheduled_job(lead, user["user_id"], app_origin(request), due, job_id) if due else None
    history = [ContactRecord(id=body.request_id, kind=body.kind, notes=body.notes, logged_at=at, scheduled_for=due).model_dump(), *lead.get("contact_history", [])][:30]
    updated = await repo.update(lead_id, body.revision, {"last_contact_at": at, "contact_history": history, "next_contact_at": due, "next_contact_job_id": job_id, "reply_to": reply_to, "updated_at": at}, activity("followup_scheduled", f"Automatic email scheduled in {body.delay_days} days", at) if due else None)
    if not updated:
        raise HTTPException(409, "This lead changed. Refresh and try again.")
    await cancel_pending(user["user_id"], lead_id, "Replaced by a newly logged contact.")
    if job:
        await db.live_emails.insert_one(job)
    return serialize(updated)

@router.put("/live/leads/{lead_id}/next-contact", response_model=LiveLead)
async def update_next_contact(lead_id: str, body: NextContactUpdate, request: Request, user=Depends(require_user)):
    repo = LeadRepository(user["user_id"])
    lead = await repo.get(lead_id)
    authorize(user, "update", lead)
    if lead["revision"] != body.revision:
        raise HTTPException(409, "This lead changed. Refresh before changing the schedule.")
    old_job = await db.live_emails.find_one({**await repo.scope(), "id": lead.get("next_contact_job_id")})
    if not old_job or old_job["status"] not in {"scheduled", "failed"}:
        raise HTTPException(409, "This email is no longer waiting to send. Check the email log before changing it.")
    due = body.due_at
    if due and (due.tzinfo is None or due <= now() or due > now() + timedelta(days=90)):
        raise HTTPException(422, "Choose a future time within 90 days, with a timezone.")
    if due and not eligible(lead):
        raise HTTPException(409, "This lead is not eligible for automated enquiry emails.")
    job_id = str(uuid.uuid4()) if due else None
    job = await build_scheduled_job(lead, user["user_id"], app_origin(request), due, job_id) if due else None
    updated = await repo.update(lead_id, body.revision, {"next_contact_at": due, "next_contact_job_id": job_id, "updated_at": now()}, activity("followup_scheduled" if due else "followup_cancelled", "Automatic follow-up rescheduled" if due else "Pending automatic follow-up cancelled"))
    if not updated:
        raise HTTPException(409, "This lead changed. Refresh and try again.")
    await cancel_pending(user["user_id"], lead_id, "Schedule changed or cancelled by its owner.")
    if job:
        await db.live_emails.insert_one(job)
    return serialize(updated)

@router.post("/cron/followups", response_model=CronAck)
async def scheduled_followups(request: Request, background: BackgroundTasks):
    # Cron endpoints must ack 2xx immediately; enqueue/background the actual work.
    secret = os.environ.get("WEBHOOK_CRON_SECRET", "")
    header = request.headers.get("authorization", "")
    if not secret or not header.startswith("Bearer ") or not hmac.compare_digest(header[7:], secret):
        raise HTTPException(401, "Unauthorized")
    try:
        envelope = CronEnvelope.model_validate(await request.json())
    except (ValueError, ValidationError):
        raise HTTPException(400, "Invalid scheduler envelope")
    run_id = request.headers.get("x-webhook-id") or envelope.run_id
    if len(run_id) > 200:
        raise HTTPException(400, "Invalid run identifier")
    try:
        await db.live_cron_runs.insert_one({"id": run_id, "status": "queued", "created_at": now(), "expires_at": now() + timedelta(days=7)})
    except DuplicateKeyError:
        return CronAck(duplicate=True)
    background.add_task(process_due_emails, run_id)
    return CronAck()