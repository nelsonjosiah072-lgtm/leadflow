"""Company identity and small, server-derived authorization rules.

A sign-in belongs to at most one company. Membership is never reassigned through
the API; suspension preserves affiliation and company data. No platform admin.
"""
import logging
import os
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone

import httpx
from fastapi import HTTPException
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

from lib.db import db

ENV = "live" if os.environ.get("CLERK_PUBLISHABLE_KEY", "").startswith("pk_live_") else "preview"
ROLES = ["manager", "agent"]
logger = logging.getLogger(__name__)


def now():
    return datetime.now(timezone.utc)


async def verified_identity(user_id: str):
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(f"https://api.clerk.com/v1/users/{user_id}", headers={"Authorization": f"Bearer {os.environ.get('CLERK_SECRET_KEY', '')}", "User-Agent": "LeadFlow"})
    except httpx.RequestError:
        # An unavailable identity service must fail closed, not become an
        # unhandled 500 or a successful anonymous/empty-account response.
        raise HTTPException(503, "Could not verify your account. Please try again.") from None
    if response.status_code != 200:
        raise HTTPException(503, "Could not verify your account. Please try again.")
    profile = response.json()
    email = next((item["email_address"].lower() for item in profile.get("email_addresses", []) if item["id"] == profile.get("primary_email_address_id") and item.get("verification", {}).get("status") == "verified"), None)
    if not email:
        raise HTTPException(403, "Verify your sign-in email before joining a company.")
    name = " ".join(filter(None, [profile.get("first_name"), profile.get("last_name")])).strip() or email
    return {"email": email, "name": name[:160]}


async def current_member(user_id: str):
    member = await db.users.find_one({"user_id": user_id, "env": ENV}, {"_id": 0})
    if not member:
        identity = await verified_identity(user_id)
        try:
            member = await db.users.find_one_and_update({"user_id": user_id, "env": ENV}, {"$setOnInsert": {**identity, "role": "agent", "company_id": None, "status": "active", "revision": 1, "created_at": now()}}, upsert=True, return_document=ReturnDocument.AFTER, projection={"_id": 0})
        except DuplicateKeyError:
            member = await db.users.find_one({"user_id": user_id, "env": ENV}, {"_id": 0})
    if not member or member.get("role") not in ROLES or member.get("status") not in {"active", "suspended"}:
        raise HTTPException(403, "Company access is unavailable. Contact your manager.")
    return member


def authorize_company(member: dict, action: str):
    allowed = member.get("status") == "active" and bool(member.get("company_id")) and member.get("role") == "manager" and action in {"overview", "members", "invite", "revoke", "role", "access", "source-manage", "source-roi"}
    logger.info("company_authorization user=%s company=%s action=%s allowed=%s", member.get("user_id"), member.get("company_id"), action, allowed)
    if not allowed:
        raise HTTPException(403, "An active manager of this company is required.")


def owned_scope(member: dict):
    if member["status"] != "active":
        raise HTTPException(403, "Your company access is paused. Contact your manager.")
    company_id = member.get("company_id")
    return {"owner_id": member["user_id"], "env": {"$in": [ENV, None]}, "company_id": {"$in": [None, company_id]} if company_id else None}


@asynccontextmanager
async def company_lock(company_id: str):
    token = str(uuid.uuid4())
    locked = await db.companies.find_one_and_update({"id": company_id, "env": ENV, "is_deleted": {"$ne": True}, "$or": [{"lock_until": {"$exists": False}}, {"lock_until": {"$lt": now()}}]}, {"$set": {"lock_token": token, "lock_until": now() + timedelta(seconds=30)}})
    if not locked:
        raise HTTPException(409, "Another company change is being saved. Please try again.")
    try:
        yield
    finally:
        await db.companies.update_one({"id": company_id, "env": ENV, "lock_token": token}, {"$unset": {"lock_token": "", "lock_until": ""}})


async def audit(member: dict, action: str, target: str):
    await db.company_audit.insert_one({"id": str(uuid.uuid4()), "env": ENV, "company_id": member.get("company_id"), "actor_id": member["user_id"], "action": action, "target_id": target, "at": now()})


def activity(kind: str, detail: str, at=None):
    return {"id": str(uuid.uuid4()), "kind": kind, "detail": detail, "at": at or now()}