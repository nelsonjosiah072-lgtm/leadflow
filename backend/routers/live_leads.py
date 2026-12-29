import hashlib
import os
import secrets
import uuid
from datetime import datetime, timezone, timedelta
from urllib.parse import urlparse
import httpx
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from pymongo import ReturnDocument
from clerk_auth import require_user
from emailer import email_content, send_email
from lib.db import db
from lib.lead_priority import priority_for
from lib.live_repository import LeadRepository, authorize, rate_limit
from models.live_leads import ActionResult, EmailJob, LeadCreate, LeadUpdate, LiveLead, LiveWorkspace, UnsubscribeInfo

router = APIRouter()

def now():
    return datetime.now(timezone.utc)

def serialize(doc):
    return LiveLead.model_validate({**{k: v for k, v in doc.items() if k not in {"_id", "owner_id", "reply_to"}}, "priority": priority_for(doc)})

async def verified_email(user_id: str):
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(f"https://api.clerk.com/v1/users/{user_id}", headers={"Authorization": f"Bearer {os.environ.get('CLERK_SECRET_KEY', '')}", "User-Agent": "LeadFlow"})
    if response.status_code != 200:
        raise HTTPException(503, "Could not confirm your verified reply address. Try again.")
    profile = response.json()
    address = next((email for email in profile.get("email_addresses", []) if email["id"] == profile.get("primary_email_address_id") and email.get("verification", {}).get("status") == "verified"), None)
    if not address:
        raise HTTPException(403, "Verify your sign-in email before using the live workspace.")
    return address["email_address"]

def app_origin(request: Request):
    allowed = {host.strip() for host in os.environ.get("EMAIL_ALLOWED_HOSTS", "").split(",") if host.strip()}
    origin = request.headers.get("origin")
    if not origin:
        host = (request.headers.get("x-forwarded-host") or request.headers.get("host", "")).split(",")[0].strip()
        origin = f"https://{host}"
    parsed = urlparse(origin)
    if parsed.scheme != "https" or parsed.netloc not in allowed or parsed.path not in {"", "/"}:
        raise HTTPException(503, "Email links are not configured for this app domain.")
    return f"https://{parsed.netloc}"

async def process_email(job_id: str):
    job = await db.live_emails.find_one_and_update({"id": job_id, "status": "queued"}, {"$set": {"status": "sending", "detail": "Submitting to email provider", "started_at": now()}}, return_document=ReturnDocument.AFTER)
    if not job:
        return
    try:
        lead = await LeadRepository(job["owner_id"]).get(job["lead_id"])
        authorize({"user_id": job["owner_id"]}, "send", lead)
        if not lead["consent"] or not lead["email_enabled"] or lead.get("unsubscribed") or lead["stage"] != job["stage"] or lead["revision"] != job["revision"] or lead["stage"] == "Converted":
            await db.live_emails.update_one({"id": job_id}, {"$set": {"status": "cancelled", "detail": "Lead changed, converted, or permission was removed before sending."}})
            return
        subject, html = email_content(lead["name"], job["stage"], job["origin"], job["unsubscribe_token"])
        provider_id = await send_email(to=[lead["email"]], subject=subject, html=html, reply_to=lead["reply_to"], idempotency_key=f"leadflow-{job_id}")
        await db.live_emails.update_one({"id": job_id}, {"$set": {"status": "accepted", "provider_id": provider_id, "detail": "Accepted by the email provider. Inbox delivery is not confirmed."}})
    except httpx.RequestError:
        await db.live_emails.update_one({"id": job_id}, {"$set": {"status": "unknown", "detail": "Provider connection interrupted. Delivery is uncertain; do not resend automatically."}})
    except HTTPException as exc:
        uncertain = exc.status_code == 502
        await db.live_emails.update_one({"id": job_id}, {"$set": {"status": "unknown" if uncertain else "failed", "detail": "Provider response uncertain. Check before resending." if uncertain else str(exc.detail)}})
    except Exception:
        await db.live_emails.update_one({"id": job_id}, {"$set": {"status": "unknown", "detail": "Processing interrupted. Check before resending to avoid a duplicate."}})

@router.get("/live/workspace", response_model=LiveWorkspace)
async def workspace(user=Depends(require_user)):
    repo = LeadRepository(user["user_id"])
    reply_to = await verified_email(user["user_id"])
    # Surface abandoned immediate sends honestly, rather than leaving 'sending' forever.
    cutoff = now() - timedelta(minutes=2)
    await db.live_emails.update_many({"owner_id": user["user_id"], "status": {"$in": ["queued", "sending"]}, "created_at": {"$lt": cutoff}}, {"$set": {"status": "unknown", "detail": "Processing interrupted. Acceptance is unknown; check before resending."}})
    leads = [serialize(item) for item in await repo.list()]
    return LiveWorkspace(leads=leads, emails=[EmailJob.model_validate(item) for item in await repo.emails()], email_configured=bool(os.environ.get("EMERGENT_EMAIL_KEY")), reply_to=reply_to, server_time=now())

@router.post("/live/leads", response_model=LiveLead, status_code=201)
async def create_lead(body: LeadCreate, user=Depends(require_user)):
    await rate_limit(f"create:{user['user_id']}", 30, 3600)
    reply_to = await verified_email(user["user_id"])
    doc = {**body.model_dump(), "email": str(body.email), "id": str(uuid.uuid4()), "revision": 1, "created_at": now(), "updated_at": now(), "reply_to": reply_to, "unsubscribed": False}
    await LeadRepository(user["user_id"]).insert(doc)
    return serialize(doc)

@router.put("/live/leads/{lead_id}", response_model=LiveLead)
async def update_lead(lead_id: str, body: LeadUpdate, request: Request, background: BackgroundTasks, user=Depends(require_user)):
    repo = LeadRepository(user["user_id"])
    old = await repo.get(lead_id)
    authorize(user, "update", old)
    if old["revision"] != body.revision:
        raise HTTPException(409, "This lead changed in another tab. Refresh and try again.")
    if old.get("unsubscribed") and (body.email_enabled or body.consent):
        raise HTTPException(409, "This prospect opted out. Automated emails cannot be re-enabled here.")
    sending = old["stage"] != body.stage and body.stage != "Converted" and body.consent and body.email_enabled and not old.get("unsubscribed")
    origin, reply_to = None, old["reply_to"]
    if sending:
        if not os.environ.get("EMERGENT_EMAIL_KEY"):
            raise HTTPException(503, "Email isn't configured. Disable email for this lead to save without sending.")
        origin = app_origin(request)
        reply_to = await verified_email(user["user_id"])
        await rate_limit(f"send-lead:{lead_id}", 1, 60)
        await rate_limit(f"send-user:{user['user_id']}", 10, 600)
        await rate_limit("send-app", 10, 600)
    doc = await repo.update(lead_id, body.revision, {**body.model_dump(exclude={"revision"}), "updated_at": now(), "reply_to": reply_to})
    if not doc:
        raise HTTPException(409, "This lead changed in another tab. Refresh and try again.")
    await db.live_emails.update_many({"owner_id": user["user_id"], "lead_id": lead_id, "status": "queued"}, {"$set": {"status": "cancelled", "detail": "Superseded by a newer saved lead update."}})
    if sending:
        job_id, token = str(uuid.uuid4()), secrets.token_urlsafe(32)
        await db.live_unsubscribes.insert_one({"token_hash": hashlib.sha256(token.encode()).hexdigest(), "lead_id": lead_id, "owner_id": user["user_id"]})
        await db.live_emails.insert_one({"id": job_id, "owner_id": user["user_id"], "lead_id": lead_id, "lead_name": doc["name"], "stage": body.stage, "revision": doc["revision"], "status": "queued", "created_at": now(), "detail": "Queued for immediate processing", "provider_id": None, "origin": origin, "unsubscribe_token": token})
        background.add_task(process_email, job_id)
    return serialize(doc)

@router.post("/live/emails/{job_id}/retry", response_model=ActionResult)
async def retry_email(job_id: str, background: BackgroundTasks, user=Depends(require_user)):
    job = await db.live_emails.find_one({"id": job_id, "owner_id": user["user_id"]})
    if not job:
        raise HTTPException(404, "Email not found")
    authorize(user, "send", job)
    if job["status"] != "failed":
        raise HTTPException(409, "Only messages explicitly rejected by the provider can be retried.")
    await rate_limit(f"retry:{job_id}", 1, 60)
    await rate_limit("send-app", 10, 600)
    updated = await db.live_emails.update_one({"id": job_id, "owner_id": user["user_id"], "status": "failed"}, {"$set": {"status": "queued", "created_at": now(), "detail": "Retry queued"}})
    if updated.modified_count:
        background.add_task(process_email, job_id)
    return ActionResult(message="Retry queued")

async def unsubscribe_record(token: str):
    if len(token) > 100:
        raise HTTPException(404, "Link not found")
    record = await db.live_unsubscribes.find_one({"token_hash": hashlib.sha256(token.encode()).hexdigest()})
    if not record:
        raise HTTPException(404, "Link not found")
    lead = await LeadRepository(record["owner_id"]).get(record["lead_id"])
    return record, lead

@router.get("/live/unsubscribe/{token}", response_model=UnsubscribeInfo)
async def unsubscribe_info(token: str):
    _, lead = await unsubscribe_record(token)
    return UnsubscribeInfo(unsubscribed=lead.get("unsubscribed", False))

@router.post("/live/unsubscribe/{token}", response_model=ActionResult)
async def unsubscribe(token: str):
    record, _ = await unsubscribe_record(token)
    await db.live_leads.update_one({"id": record["lead_id"], "owner_id": record["owner_id"]}, {"$set": {"unsubscribed": True, "consent": False, "email_enabled": False, "updated_at": now()}, "$inc": {"revision": 1}})
    await db.live_emails.update_many({"lead_id": record["lead_id"], "owner_id": record["owner_id"], "status": "queued"}, {"$set": {"status": "cancelled", "detail": "Prospect opted out."}})
    return ActionResult(message="Automated enquiry emails have been stopped.")