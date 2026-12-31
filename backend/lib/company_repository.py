"""All company/manager reads are scoped before pagination and aggregation."""
import re
import uuid
from datetime import timedelta, timezone

from fastapi import HTTPException
from pymongo import ReturnDocument

from lib.company_access import ENV, ROLES, audit, authorize_company, company_lock, current_member, now, verified_identity
from lib.db import db
from lib.lead_priority import priority_for
from lib.live_repository import rate_limit
from models.companies import AgentActivity, CompanyInfo, CompanyInvitation, CompanyMember, CompanyState, ManagerActivityEvent, ManagerLead, ManagerOverview


def utc(value):
    return value.replace(tzinfo=timezone.utc) if value and value.tzinfo is None else value


def invitation_view(doc):
    status = "expired" if doc["status"] == "pending" and utc(doc["expires_at"]) <= now() else doc["status"]
    return CompanyInvitation(**{**doc, "status": status, "expires_at": utc(doc["expires_at"])})


class CompanyRepository:
    def __init__(self, user_id: str):
        self.user_id = user_id

    async def principal(self, action: str):
        member = await current_member(self.user_id)
        authorize_company(member, action)
        company = await db.companies.find_one({"id": member["company_id"], "env": ENV, "is_deleted": {"$ne": True}}, {"_id": 0, "id": 1, "name": 1})
        if not company:
            raise HTTPException(404, "Company not found")
        return member, company

    async def state(self):
        member = await current_member(self.user_id)
        company = await db.companies.find_one({"id": member.get("company_id"), "env": ENV, "is_deleted": {"$ne": True}}, {"_id": 0, "id": 1, "name": 1}) if member.get("company_id") else None
        invitations = []
        if not member.get("company_id"):
            identity = await verified_identity(self.user_id)
            invitations = await db.company_invitations.find({"env": ENV, "email": identity["email"], "status": "pending", "expires_at": {"$gt": now()}}, {"_id": 0}).sort("created_at", -1).to_list(100)
        return CompanyState(member=CompanyMember.model_validate(member), company=CompanyInfo.model_validate(company) if company else None, invitations=[invitation_view(item) for item in invitations], server_time=now())

    async def create(self, name: str):
        member = await current_member(self.user_id)
        if member.get("company_id") or member["status"] != "active":
            raise HTTPException(409, "This account already belongs to a company. Company switching is not available.")
        await rate_limit(f"company-create:{self.user_id}", 3, 3600)
        company = {"id": str(uuid.uuid4()), "env": ENV, "name": name, "created_by": self.user_id, "created_at": now()}
        await db.companies.insert_one(company)
        claimed = await db.users.find_one_and_update({"user_id": self.user_id, "env": ENV, "company_id": None, "status": "active"}, {"$set": {"company_id": company["id"], "role": "manager", "joined_at": now()}, "$inc": {"revision": 1}}, return_document=ReturnDocument.AFTER)
        if not claimed:
            await db.companies.update_one({"id": company["id"], "created_by": self.user_id, "env": ENV}, {"$set": {"is_deleted": True, "deleted_at": now()}})
            raise HTTPException(409, "Company membership changed. Refresh and try again.")
        await audit(claimed, "company_created", company["id"])
        return await self.state()

    async def members(self):
        member, _ = await self.principal("members")
        rows = await db.users.find({"company_id": member["company_id"], "env": ENV}, {"_id": 0}).sort("name", 1).to_list(None)
        return [CompanyMember.model_validate(row) for row in rows]

    async def invites(self):
        member, _ = await self.principal("invite")
        rows = await db.company_invitations.find({"company_id": member["company_id"], "env": ENV}, {"_id": 0}).sort("created_at", -1).limit(100).to_list(100)
        return [invitation_view(row) for row in rows]

    async def invite(self, email: str):
        member, company = await self.principal("invite")
        inviter = await verified_identity(self.user_id)
        email = email.lower()
        if email == member["email"].lower():
            raise HTTPException(422, "You already belong to this company.")
        await rate_limit(f"company-invite:{self.user_id}", 30, 3600)
        async with company_lock(company["id"]):
            member, _ = await self.principal("invite")
            existing = await db.company_invitations.find_one({"company_id": company["id"], "env": ENV, "email": email, "status": "pending", "expires_at": {"$gt": now()}})
            if existing:
                return invitation_view(existing)
            doc = {"id": str(uuid.uuid4()), "company_id": company["id"], "company_name": company["name"], "env": ENV, "email": email, "inviter_email": inviter["email"], "status": "pending", "created_by": self.user_id, "created_at": now(), "expires_at": now() + timedelta(days=7)}
            await db.company_invitations.insert_one(doc)
            await audit(member, "agent_invited", doc["id"])
            return invitation_view(doc)

    async def accept(self, invitation_id: str):
        identity = await verified_identity(self.user_id)
        invite = await db.company_invitations.find_one({"id": invitation_id, "env": ENV, "email": identity["email"]}, {"_id": 0})
        if not invite:
            raise HTTPException(404, "Invitation unavailable")
        async with company_lock(invite["company_id"]):
            member = await current_member(self.user_id)
            invite = await db.company_invitations.find_one({"id": invitation_id, "company_id": invite["company_id"], "env": ENV, "email": identity["email"]}, {"_id": 0})
            if not invite or invite["status"] in {"revoked", "expired"} or utc(invite["expires_at"]) <= now():
                raise HTTPException(404, "Invitation unavailable or expired")
            if member.get("company_id"):
                if member["company_id"] == invite["company_id"] and invite.get("accepted_by") == self.user_id:
                    return await self.state()
                raise HTTPException(409, "This account already belongs to a company. Company switching is not available.")
            if invite["status"] != "pending" or member["status"] != "active":
                raise HTTPException(404, "Invitation unavailable")
            claimed = await db.users.find_one_and_update({"user_id": self.user_id, "env": ENV, "company_id": None, "status": "active"}, {"$set": {"company_id": invite["company_id"], "role": "agent", "email": identity["email"], "name": identity["name"], "joined_at": now()}, "$inc": {"revision": 1}}, return_document=ReturnDocument.AFTER)
            if not claimed:
                raise HTTPException(409, "Company membership changed. Refresh and try again.")
            await db.company_invitations.update_one({"id": invitation_id, "company_id": invite["company_id"], "env": ENV, "status": "pending"}, {"$set": {"status": "accepted", "accepted_by": self.user_id, "accepted_at": now()}})
            await audit(claimed, "invitation_accepted", invitation_id)
        return await self.state()

    async def revoke(self, invitation_id: str):
        member, company = await self.principal("revoke")
        async with company_lock(company["id"]):
            member, _ = await self.principal("revoke")
            result = await db.company_invitations.update_one({"id": invitation_id, "company_id": company["id"], "env": ENV, "status": "pending"}, {"$set": {"status": "revoked"}})
            if not result.modified_count:
                raise HTTPException(404, "Pending invitation not found")
            await audit(member, "invitation_revoked", invitation_id)

    async def change_member(self, target_id: str, revision: int, role=None, active=None):
        action = "role" if role is not None else "access"
        member, company = await self.principal(action)
        async with company_lock(company["id"]):
            member, _ = await self.principal(action)
            target = await db.users.find_one({"user_id": target_id, "company_id": company["id"], "env": ENV}, {"_id": 0})
            if not target:
                raise HTTPException(404, "Member not found")
            if target_id == self.user_id:
                raise HTTPException(409, "You cannot reduce or change your own manager access.")
            if target["revision"] != revision:
                raise HTTPException(409, "This member changed. Refresh before editing access.")
            fields = {"role": role} if role is not None else {"status": "active" if active else "suspended"}
            if role is not None and role not in ROLES:
                raise HTTPException(403, "Role not allowed")
            updated = await db.users.find_one_and_update({"user_id": target_id, "company_id": company["id"], "env": ENV, "revision": revision}, {"$set": fields, "$inc": {"revision": 1}}, return_document=ReturnDocument.AFTER, projection={"_id": 0})
            if not updated:
                raise HTTPException(409, "This member changed. Refresh before editing access.")
            await audit(member, f"member_{action}_changed", target_id)
            return CompanyMember.model_validate(updated)

    async def scope(self):
        member, company = await self.principal("overview")
        people = await db.users.find({"company_id": company["id"], "env": ENV}, {"_id": 0}).to_list(None)
        # Immutable affiliations securely include pre-company, owner-bound records.
        query = {"owner_id": {"$in": [person["user_id"] for person in people]}, "company_id": {"$in": [company["id"], None]}, "env": {"$in": [ENV, None]}}
        return company, people, query

    @staticmethod
    def flags():
        active = {"$and": [{"$ne": ["$stage", "Converted"]}, {"$ne": ["$intent", "not-interested"]}, {"$ne": [{"$ifNull": ["$unsubscribed", False]}, True]}, {"$eq": ["$consent", True]}, {"$ne": [{"$ifNull": ["$last_scheduled_email_accepted_at", None]}, None]}]}
        return {"$set": {"needs_attention": {"$and": [active, {"$lte": [{"$ifNull": ["$last_contact_at", None]}, "$last_scheduled_email_accepted_at"]}]}, "followed_up": {"$and": [active, {"$gt": ["$last_contact_at", "$last_scheduled_email_accepted_at"]}]}}}

    @staticmethod
    def lead_view(doc, people):
        person = people.get(doc["owner_id"], {})
        return ManagerLead(id=doc["id"], name=doc["name"], owner_id=doc["owner_id"], agent_name=person.get("name", "Company member"), stage=doc["stage"], likelihood=priority_for(doc).level, last_contact_at=utc(doc.get("last_contact_at")), accepted_at=utc(doc.get("last_scheduled_email_accepted_at")), next_contact_at=utc(doc.get("next_contact_at")), needs_attention=bool(doc.get("needs_attention")))

    async def lead(self, lead_id):
        _, people, scope = await self.scope()
        rows = await db.live_leads.aggregate([{"$match": {**scope, "id": lead_id}}, self.flags(), {"$project": {"notes": 0, "email": 0, "consent_note": 0, "property_requirements": 0, "contact_history": 0, "reply_to": 0, "manager_activity": 0}}]).to_list(1)
        if not rows:
            raise HTTPException(404, "Lead not found")
        return self.lead_view(rows[0], {person["user_id"]: person for person in people})

    async def overview(self, attention_only: bool, agent_id: str | None, search: str, page: int):
        company, people, scope = await self.scope()
        people_by_id = {person["user_id"]: person for person in people}
        if agent_id and agent_id not in people_by_id:
            raise HTTPException(404, "Agent not found")
        summaries = await db.live_leads.aggregate([{"$match": scope}, self.flags(), {"$group": {"_id": "$owner_id", "lead_count": {"$sum": 1}, "needs_attention": {"$sum": {"$cond": ["$needs_attention", 1, 0]}}, "followed_up": {"$sum": {"$cond": ["$followed_up", 1, 0]}}, "last_contact_at": {"$max": "$last_contact_at"}}}]).to_list(None)
        totals = {row["_id"]: row for row in summaries}
        agents = [AgentActivity(user_id=person["user_id"], name=person["name"], email=person["email"], role=person["role"], status=person["status"], lead_count=totals.get(person["user_id"], {}).get("lead_count", 0), needs_attention=totals.get(person["user_id"], {}).get("needs_attention", 0), followed_up=totals.get(person["user_id"], {}).get("followed_up", 0), last_contact_at=utc(totals.get(person["user_id"], {}).get("last_contact_at"))) for person in people]
        agents.sort(key=lambda item: (-item.needs_attention, item.name.lower()))
        filters = {}
        if attention_only:
            filters["needs_attention"] = True
        if agent_id:
            filters["owner_id"] = agent_id
        if search:
            filters["name"] = {"$regex": re.escape(search), "$options": "i"}
        projection = {"_id": 0, "id": 1, "name": 1, "owner_id": 1, "stage": 1, "intent": 1, "timeframe": 1, "financing": 1, "engagement": 1, "last_contact_at": 1, "last_scheduled_email_accepted_at": 1, "next_contact_at": 1, "needs_attention": 1}
        result = await db.live_leads.aggregate([{"$match": scope}, self.flags(), {"$match": filters}, {"$facet": {"rows": [{"$sort": {"needs_attention": -1, "last_scheduled_email_accepted_at": 1, "id": 1}}, {"$skip": (page - 1) * 25}, {"$limit": 25}, {"$project": projection}], "count": [{"$count": "value"}]}}]).to_list(1)
        result = result[0]
        events = await db.live_leads.aggregate([
            {"$match": scope},
            {"$project": {"id": 1, "name": 1, "owner_id": 1, "events": {"$concatArrays": [{"$ifNull": ["$manager_activity", []]}, {"$map": {"input": {"$ifNull": ["$contact_history", []]}, "as": "contact", "in": {"id": "$$contact.id", "kind": "contact_logged", "detail": {"$concat": ["Logged ", "$$contact.kind"]}, "at": "$$contact.logged_at"}}}]}}},
            {"$unwind": "$events"}, {"$sort": {"events.at": -1, "events.id": -1}}, {"$limit": 50},
        ], allowDiskUse=True).to_list(50)
        recent = [ManagerActivityEvent(id=row["events"]["id"], lead_id=row["id"], lead_name=row["name"], agent_name=people_by_id[row["owner_id"]]["name"], kind=row["events"]["kind"], detail=row["events"]["detail"], at=utc(row["events"]["at"])) for row in events]
        return ManagerOverview(company=CompanyInfo.model_validate(company), agents=agents, leads=[self.lead_view(row, people_by_id) for row in result["rows"]], recent_activity=recent, total_leads=sum(agent.lead_count for agent in agents), attention_count=sum(agent.needs_attention for agent in agents), matching_leads=result["count"][0]["value"] if result["count"] else 0, page=page, page_size=25, server_time=now())