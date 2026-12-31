from datetime import datetime, timezone
from fastapi import HTTPException
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError
from lib.db import db
from lib.company_access import ENV, activity, current_member, owned_scope

def authorize(principal: dict, action: str, resource: dict):
    if action not in {"read", "update", "send"} or resource.get("owner_id") != principal.get("user_id"):
        raise HTTPException(404, "Record not found")

class LeadRepository:
    def __init__(self, user_id: str, optout_lead_id: str | None = None):
        self.user_id = user_id
        self.optout_lead_id = optout_lead_id

    async def scope(self):
        if self.optout_lead_id:
            return {"owner_id": self.user_id, "id": self.optout_lead_id, "env": {"$in": [ENV, None]}}
        return owned_scope(await current_member(self.user_id))

    async def get(self, lead_id: str):
        scope = await self.scope()
        if self.optout_lead_id and lead_id != self.optout_lead_id:
            raise HTTPException(404, "Lead not found")
        doc = await db.live_leads.find_one({**scope, "id": lead_id}, {"_id": 0})
        if not doc:
            raise HTTPException(404, "Lead not found")
        authorize({"user_id": self.user_id}, "read", doc)
        return doc

    async def list(self):
        if self.optout_lead_id:
            raise HTTPException(403, "Not allowed")
        return await db.live_leads.find(await self.scope(), {"_id": 0}).sort("created_at", -1).to_list(1000)

    async def insert(self, doc: dict):
        if self.optout_lead_id:
            raise HTTPException(403, "Not allowed")
        member = await current_member(self.user_id)
        owned_scope(member)
        await db.live_leads.insert_one({**doc, "owner_id": self.user_id, "company_id": member.get("company_id"), "env": ENV, "manager_activity": [activity("lead_added", "Lead added", doc["created_at"])]})

    async def update(self, lead_id: str, revision: int, fields: dict, event: dict | None = None):
        if self.optout_lead_id or {"owner_id", "company_id", "env", "role", "manager_activity"}.intersection(fields):
            raise HTTPException(403, "Not allowed")
        change = {"$set": fields, "$inc": {"revision": 1}}
        if event:
            change["$push"] = {"manager_activity": {"$each": [event], "$slice": -50}}
        return await db.live_leads.find_one_and_update({**await self.scope(), "id": lead_id, "revision": revision}, change, return_document=ReturnDocument.AFTER, projection={"_id": 0})

    async def emails(self):
        if self.optout_lead_id:
            raise HTTPException(403, "Not allowed")
        return await db.live_emails.find(await self.scope(), {"_id": 0, "unsubscribe_token": 0, "origin": 0}).sort("created_at", -1).to_list(100)

async def rate_limit(key: str, limit: int, seconds: int):
    now = datetime.now(timezone.utc)
    bucket = int(now.timestamp()) // seconds
    try:
        await db.live_limits.find_one_and_update({"id": f"{key}:{bucket}", "count": {"$lt": limit}}, {"$inc": {"count": 1}, "$setOnInsert": {"expires_at": datetime.fromtimestamp((bucket + 2) * seconds, timezone.utc)}}, upsert=True)
    except DuplicateKeyError:
        raise HTTPException(429, "Please wait before sending another follow-up.")