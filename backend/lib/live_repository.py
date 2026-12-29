from datetime import datetime, timezone
from fastapi import HTTPException
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError
from lib.db import db

def authorize(principal: dict, action: str, resource: dict):
    if action not in {"read", "update", "send"} or resource.get("owner_id") != principal.get("user_id"):
        raise HTTPException(404, "Record not found")

class LeadRepository:
    def __init__(self, user_id: str):
        self.user_id = user_id

    async def get(self, lead_id: str):
        doc = await db.live_leads.find_one({"id": lead_id, "owner_id": self.user_id}, {"_id": 0})
        if not doc:
            raise HTTPException(404, "Lead not found")
        authorize({"user_id": self.user_id}, "read", doc)
        return doc

    async def list(self):
        return await db.live_leads.find({"owner_id": self.user_id}, {"_id": 0}).sort("created_at", -1).to_list(1000)

    async def insert(self, doc: dict):
        await db.live_leads.insert_one({**doc, "owner_id": self.user_id})

    async def update(self, lead_id: str, revision: int, fields: dict):
        return await db.live_leads.find_one_and_update({"id": lead_id, "owner_id": self.user_id, "revision": revision}, {"$set": fields, "$inc": {"revision": 1}}, return_document=ReturnDocument.AFTER, projection={"_id": 0})

    async def emails(self):
        return await db.live_emails.find({"owner_id": self.user_id}, {"_id": 0, "unsubscribe_token": 0, "origin": 0}).sort("created_at", -1).to_list(100)

async def rate_limit(key: str, limit: int, seconds: int):
    now = datetime.now(timezone.utc)
    bucket = int(now.timestamp()) // seconds
    try:
        await db.live_limits.find_one_and_update({"id": f"{key}:{bucket}", "count": {"$lt": limit}}, {"$inc": {"count": 1}, "$setOnInsert": {"expires_at": datetime.fromtimestamp((bucket + 2) * seconds, timezone.utc)}}, upsert=True)
    except DuplicateKeyError:
        raise HTTPException(429, "Please wait before sending another follow-up.")