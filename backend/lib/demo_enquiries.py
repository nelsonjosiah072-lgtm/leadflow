"""Authenticated transactional demo enquiries. No caller-selected recipients."""
import os
import uuid
from datetime import timedelta
from html import escape

import httpx
from fastapi import HTTPException
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

from emailer import send_email
from lib.company_access import ENV, now, verified_identity
from lib.db import db
from lib.live_repository import rate_limit
from models.demo_enquiries import DemoReceipt

DEMO_OWNER_EMAIL = "nelsonjosiah072@gmail.com"


def demo_template(record: dict, channel: str):
    name, company, email, agents = (escape(record[key]) for key in ("full_name", "company", "email", "agents"))
    if channel == "notification":
        subject = "New demo enquiry | LeadFlow"
        content = f"<h2 style='font-size:20px'>New demo enquiry</h2><p>{name} submitted a demo enquiry.</p><p><strong>Verified email:</strong> {email}<br><strong>Company:</strong> {company}<br><strong>Team size:</strong> {agents}</p><p>Reply to this email to contact the visitor. No date or time has been booked.</p>"
    else:
        subject = "Your demo enquiry | LeadFlow"
        content = f"<h2 style='font-size:20px'>Thanks for your enquiry, {name}.</h2><p>Your demo enquiry for {company} ({agents}) has been submitted to LeadFlow.</p><p>This confirms receipt of an enquiry only. <strong>No demo date or time has been booked.</strong> A time still needs to be arranged directly.</p><p>You can reply to this message to reach LeadFlow.</p>"
    html = f"<table role='presentation' width='100%' style='background:#F8FAFC'><tr><td style='padding:32px;font-family:Arial,sans-serif;color:#334155'><h1 style='color:#101C31'>LeadFlow</h1>{content}<p style='font-size:12px;color:#64748B'>Reference: {escape(record['id'])}<br>Sent by LeadFlow about your demo enquiry. This message does not create a subscription or authorize any payment.</p></td></tr></table>"
    return subject, html


class DemoRepository:
    def __init__(self, user_id: str):
        self.scope = {"owner_id": user_id, "env": ENV}
        self.user_id = user_id

    async def get(self, enquiry_id: str):
        record = await db.demo_enquiries.find_one({**self.scope, "id": enquiry_id}, {"_id": 0})
        if not record:
            raise HTTPException(404, "Enquiry not found")
        # Interrupted submissions must not be silently resent after a restart.
        for channel in ("notification", "confirmation"):
            await db.demo_enquiries.update_one({**self.scope, "id": enquiry_id, f"{channel}.status": "sending", f"{channel}.started_at": {"$lt": now() - timedelta(minutes=2)}}, {"$set": {f"{channel}.status": "unknown"}})
        return await db.demo_enquiries.find_one({**self.scope, "id": enquiry_id}, {"_id": 0})

    @staticmethod
    def receipt(record):
        owner_status, visitor_status = record["notification"]["status"], record["confirmation"]["status"]
        if owner_status == visitor_status == "accepted":
            message = "Your enquiry and confirmation were accepted for sending. Inbox delivery is not confirmed, and no meeting has been booked."
        elif "unknown" in {owner_status, visitor_status}:
            message = "Email acceptance is uncertain. We will not automatically resend. Contact LeadFlow with this reference before trying again."
        elif "sending" in {owner_status, visitor_status}:
            message = "Your enquiry is saved and email processing is in progress. Refresh the status shortly; no meeting is booked."
        elif owner_status == "accepted":
            message = "The notification to LeadFlow was accepted for sending, but your confirmation still needs attention. You can retry the unfinished email without resending the accepted one."
        else:
            message = "Your enquiry is saved, but the notification has not been accepted for sending. Retry or contact LeadFlow directly."
        return DemoReceipt(id=record["id"], full_name=record["full_name"], email=record["email"], company=record["company"], agents=record["agents"], notification_status=owner_status, confirmation_status=visitor_status, can_retry=not ({"sending", "unknown"} & {owner_status, visitor_status}) and bool({"pending", "failed"} & {owner_status, visitor_status}), message=message)

    async def create(self, body):
        existing = await db.demo_enquiries.find_one({**self.scope, "request_id": body.request_id}, {"_id": 0})
        if existing:
            return self.receipt(await self.get(existing["id"]))
        identity = await verified_identity(self.user_id)
        if not os.environ.get("EMERGENT_EMAIL_KEY"):
            raise HTTPException(503, "Demo email is unavailable. Please contact LeadFlow directly.")
        await rate_limit(f"demo-create:{self.user_id}", 3, 3600)
        record = {**body.model_dump(), **self.scope, "id": str(uuid.uuid4()), "email": identity["email"], "notification_email": DEMO_OWNER_EMAIL, "created_at": now(), "notification": {"status": "pending"}, "confirmation": {"status": "pending"}}
        try:
            await db.demo_enquiries.insert_one(record)
        except DuplicateKeyError:
            record = await db.demo_enquiries.find_one({**self.scope, "request_id": body.request_id}, {"_id": 0})
        return self.receipt(record)

    async def send(self, enquiry_id: str):
        record = await self.get(enquiry_id)
        # A confirmation can go only to the account's still-verified address.
        identity = await verified_identity(self.user_id)
        if record["email"].lower() != identity["email"].lower():
            raise HTTPException(409, "Your verified email changed. Contact LeadFlow about this enquiry.")
        await rate_limit(f"demo-send:{self.user_id}:{enquiry_id}", 5, 600)
        for channel in ("notification", "confirmation"):
            record = await self.get(enquiry_id)
            if channel == "confirmation" and record["notification"]["status"] != "accepted":
                break
            if record[channel]["status"] not in {"pending", "failed"}:
                continue
            await rate_limit("send-app", 10, 600)
            claimed = await db.demo_enquiries.find_one_and_update({**self.scope, "id": enquiry_id, f"{channel}.status": {"$in": ["pending", "failed"]}}, {"$set": {f"{channel}.status": "sending", f"{channel}.started_at": now()}}, return_document=ReturnDocument.AFTER, projection={"_id": 0})
            if not claimed:
                continue
            try:
                subject, html = demo_template(claimed, channel)
                target = claimed["notification_email"] if channel == "notification" else claimed["email"]
                reply = claimed["email"] if channel == "notification" else claimed["notification_email"]
                provider_id = await send_email(to=[target], subject=subject, html=html, reply_to=reply, idempotency_key=f"demo-{enquiry_id}-{channel}")
                outcome = {"status": "accepted", "provider_id": provider_id, "accepted_at": now()}
            except (httpx.RequestError, TimeoutError):
                outcome = {"status": "unknown"}
            except HTTPException as exc:
                outcome = {"status": "unknown" if exc.status_code >= 500 and exc.status_code != 503 else "failed"}
            except ValueError:
                outcome = {"status": "failed"}
            await db.demo_enquiries.update_one({**self.scope, "id": enquiry_id, f"{channel}.status": "sending"}, {"$set": {channel: outcome}})
        return self.receipt(await self.get(enquiry_id))