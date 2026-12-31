"""Owner-only deal records; company-manager source spending and aggregate ROI.

No lead stages, contact history, email jobs or scheduling are changed here.
"""
import logging
import uuid
from datetime import date

from fastapi import HTTPException
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

from lib.company_access import ENV, audit, company_lock, current_member, now, owned_scope
from lib.company_repository import CompanyRepository
from lib.dates import today_iso
from lib.db import db
from lib.live_repository import LeadRepository
from models.growth import (MILESTONES, DealDetail, DealSummary, DealTask, DealUpdate,
                           DealWorkspace, LeadSource, RoiReport, RoiRow, SourceSpend, SpendUpdate)

logger = logging.getLogger(__name__)


def period(month):
    try:
        SpendUpdate.valid_month(month)
        start = date.fromisoformat(month + "-01")
        end = date(start.year + (start.month == 12), 1 if start.month == 12 else start.month + 1, 1)
        return start.isoformat(), end.isoformat()
    except (ValueError, TypeError):
        raise HTTPException(422, "Use a month in YYYY-MM format, between 1900 and 2100.") from None


def detail(lead_id, doc=None):
    doc = doc or {}
    saved = {task["key"]: task for task in doc.get("tasks", [])}
    tasks = [DealTask(key=key, title=title, completed=saved.get(key, {}).get("completed", False),
                      due_date=saved.get(key, {}).get("due_date"), completed_at=saved.get(key, {}).get("completed_at"))
             for key, title in MILESTONES]
    return DealDetail(lead_id=lead_id, revision=doc.get("revision", 0), source_id=doc.get("source_id"),
                      tasks=tasks, closing_date=doc.get("closing_date"), commission_cents=doc.get("commission_cents"),
                      notes=doc.get("notes", ""), updated_at=doc.get("updated_at"))


class GrowthRepository:
    def __init__(self, user_id):
        self.user_id = user_id

    async def member_scope(self):
        member = await current_member(self.user_id)
        scope = {**owned_scope(member), "env": ENV}
        return member, scope

    async def owned_lead(self, lead_id):
        try:
            lead = await LeadRepository(self.user_id).get(lead_id)
        except HTTPException:
            logger.info("deal_access user=%s lead=%s allowed=False", self.user_id, lead_id)
            raise
        logger.info("deal_access user=%s lead=%s allowed=True", self.user_id, lead_id)
        return lead

    async def sources(self, company_id):
        if not company_id:
            return []
        rows = await db.lead_sources.find({"company_id": company_id, "env": ENV}, {"_id": 0, "id": 1, "name": 1, "revision": 1}).sort("name", 1).to_list(None)
        return [LeadSource.model_validate(row) for row in rows]

    async def source(self, company_id, source_id):
        source = await db.lead_sources.find_one({"company_id": company_id, "env": ENV, "id": source_id}) if company_id else None
        if not source:
            raise HTTPException(404, "Lead source not found")
        return source

    async def workspace(self):
        member, scope = await self.member_scope()
        rows = await db.live_deals.find(scope, {"_id": 0, "lead_id": 1, "source_id": 1, "tasks": 1, "closing_completed": 1}).to_list(None)
        today = today_iso()
        summaries = []
        for row in rows:
            pending = [task["due_date"] for task in row.get("tasks", []) if not task["completed"] and task.get("due_date")]
            summaries.append(DealSummary(lead_id=row["lead_id"], source_id=row.get("source_id"),
                completed_count=sum(task["completed"] for task in row.get("tasks", [])), closing_completed=row.get("closing_completed", False),
                next_due_date=min(pending) if pending else None, overdue_count=sum(day < today for day in pending)))
        return DealWorkspace(sources=await self.sources(member.get("company_id")), deals=summaries, server_today=today, has_company=bool(member.get("company_id")))

    async def get_deal(self, lead_id):
        await self.owned_lead(lead_id)
        _, scope = await self.member_scope()
        return detail(lead_id, await db.live_deals.find_one({**scope, "lead_id": lead_id}))

    async def save_deal(self, lead_id, body: DealUpdate):
        await self.owned_lead(lead_id)
        member, scope = await self.member_scope()
        if body.source_id:
            await self.source(member.get("company_id"), body.source_id)
        old = await db.live_deals.find_one({**scope, "lead_id": lead_id})
        if (old or {}).get("revision", 0) != body.revision:
            raise HTTPException(409, "This checklist changed. Close and reopen it before saving again.")
        previous = {task["key"]: task for task in (old or {}).get("tasks", [])}
        timestamp = now()
        # BSON stores milliseconds. Return the same precision on an initial
        # insert as on later reads/updates, so completion history is stable.
        timestamp = timestamp.replace(microsecond=timestamp.microsecond // 1000 * 1000)
        inputs = {task.key: task for task in body.tasks}
        tasks = []
        for key, _ in MILESTONES:
            task = inputs[key]
            tasks.append({"key": key, "completed": task.completed, "due_date": task.due_date.isoformat() if task.due_date else None,
                          "completed_at": (previous.get(key, {}).get("completed_at") or timestamp) if task.completed else None})
        fields = {"source_id": body.source_id or None, "tasks": tasks,
                  "closing_completed": inputs["closing-completed"].completed,
                  "closing_date": body.closing_date.isoformat() if body.closing_date else None,
                  "commission_cents": body.commission_cents, "notes": body.notes, "updated_at": timestamp}
        # Re-check active membership immediately before the conditional write.
        member, scope = await self.member_scope()
        if old:
            saved = await db.live_deals.find_one_and_update({**scope, "lead_id": lead_id, "revision": body.revision},
                {"$set": fields, "$inc": {"revision": 1}}, return_document=ReturnDocument.AFTER)
            if not saved:
                raise HTTPException(409, "This checklist changed. Close and reopen it before saving again.")
        else:
            saved = {**fields, "lead_id": lead_id, "owner_id": self.user_id, "company_id": member.get("company_id"), "env": ENV, "revision": 1, "created_at": timestamp}
            try:
                await db.live_deals.insert_one(saved)
            except DuplicateKeyError:
                raise HTTPException(409, "A checklist was already saved. Close and reopen it.") from None
        await audit(member, "deal_saved", lead_id)
        return detail(lead_id, saved)

    async def save_source(self, name, source_id=None, revision=None):
        member, _ = await CompanyRepository(self.user_id).principal("source-manage")
        async with company_lock(member["company_id"]):
            member, _ = await CompanyRepository(self.user_id).principal("source-manage")
            scope = {"company_id": member["company_id"], "env": ENV}
            try:
                if source_id:
                    await self.source(member["company_id"], source_id)
                    saved = await db.lead_sources.find_one_and_update({**scope, "id": source_id, "revision": revision},
                        {"$set": {"name": name, "name_key": name.casefold()}, "$inc": {"revision": 1}}, return_document=ReturnDocument.AFTER)
                    if not saved:
                        raise HTTPException(409, "This source changed. Refresh before renaming it.")
                else:
                    if await db.lead_sources.count_documents(scope) >= 100:
                        raise HTTPException(409, "A company can track up to 100 sources.")
                    saved = {**scope, "id": str(uuid.uuid4()), "name": name, "name_key": name.casefold(), "revision": 1, "created_by": self.user_id, "created_at": now()}
                    await db.lead_sources.insert_one(saved)
            except DuplicateKeyError:
                raise HTTPException(409, "This company already has a source with that name.") from None
            await audit(member, "lead_source_saved", saved["id"])
            return LeadSource.model_validate(saved)

    async def save_spend(self, source_id, body: SpendUpdate):
        member, _ = await CompanyRepository(self.user_id).principal("source-manage")
        async with company_lock(member["company_id"]):
            member, _ = await CompanyRepository(self.user_id).principal("source-manage")
            await self.source(member["company_id"], source_id)
            scope = {"company_id": member["company_id"], "env": ENV, "source_id": source_id, "month": body.month}
            old = await db.source_spend.find_one(scope)
            if (old or {}).get("revision", 0) != body.revision:
                raise HTTPException(409, "This spending entry changed. Refresh before saving.")
            fields = {"amount_cents": body.amount_cents, "updated_by": self.user_id, "updated_at": now()}
            if old:
                saved = await db.source_spend.find_one_and_update({**scope, "revision": body.revision},
                    {"$set": fields, "$inc": {"revision": 1}}, return_document=ReturnDocument.AFTER)
                if not saved:
                    raise HTTPException(409, "This spending entry changed. Refresh before saving.")
            else:
                saved = {**scope, **fields, "revision": 1}
                try:
                    await db.source_spend.insert_one(saved)
                except DuplicateKeyError:
                    raise HTTPException(409, "This spending entry was already recorded. Refresh first.") from None
            await audit(member, "source_spend_saved", source_id + ":" + body.month)
            return SourceSpend.model_validate(saved)

    async def roi(self, month=None):
        member, _ = await CompanyRepository(self.user_id).principal("source-roi")
        month = month or today_iso()[:7]
        start, end = period(month)
        company_id = member["company_id"]
        sources = await self.sources(company_id)
        # Historical results from paused members stay in their company, while
        # paused principals cannot access or mutate these resources themselves.
        members = await db.users.find({"company_id": company_id, "env": ENV}, {"user_id": 1}).to_list(None)
        scope = {"env": ENV, "owner_id": {"$in": [person["user_id"] for person in members]},
                 "company_id": {"$in": [None, company_id]}, "closing_completed": True, "closing_date": {"$gte": start, "$lt": end}}
        grouped = await db.live_deals.aggregate([
            {"$match": scope},
            {"$group": {"_id": "$source_id", "closed": {"$sum": 1}, "commission": {"$sum": {"$ifNull": ["$commission_cents", 0]}},
                         "missing": {"$sum": {"$cond": [{"$eq": [{"$ifNull": ["$commission_cents", None]}, None]}, 1, 0]}}}},
        ]).to_list(None)
        totals = {row["_id"]: row for row in grouped}
        spending = await db.source_spend.find({"company_id": company_id, "env": ENV, "month": month}).to_list(None)
        costs = {row["source_id"]: row for row in spending}
        rows = []
        for source in sources:
            total = totals.pop(source.id, {})
            cost = costs.get(source.id)
            earned, missing = total.get("commission", 0), total.get("missing", 0)
            amount = cost["amount_cents"] if cost else None
            net = earned - amount if amount is not None and missing == 0 else None
            rows.append(RoiRow(source_id=source.id, source_name=source.name, source_revision=source.revision,
                closed_deals=total.get("closed", 0), commission_cents=earned, missing_commission=missing,
                spend_cents=amount, spend_revision=cost["revision"] if cost else 0, net_cents=net,
                roi_percent=round(net * 100 / amount, 2) if net is not None and amount else None))
        unattributed = sum(row["closed"] for row in totals.values())
        if unattributed:
            rows.append(RoiRow(source_id=None, source_name="Unattributed", source_revision=0, closed_deals=unattributed,
                commission_cents=sum(row["commission"] for row in totals.values()), missing_commission=sum(row["missing"] for row in totals.values()),
                spend_cents=None, spend_revision=0, net_cents=None, roi_percent=None))
        commission = sum(row.commission_cents for row in rows)
        spend = sum(row.spend_cents or 0 for row in rows)
        missing_commission = sum(row.missing_commission for row in rows)
        missing_spend = sum(row.source_id is not None and row.spend_cents is None for row in rows)
        complete = bool(sources) and not (missing_commission or missing_spend or unattributed)
        return RoiReport(month=month, server_today=today_iso(), rows=rows, closed_deals=sum(row.closed_deals for row in rows),
            commission_cents=commission, spend_cents=spend, missing_commission=missing_commission, missing_spend=missing_spend,
            unattributed_closed=unattributed, net_cents=commission - spend if complete else None,
            roi_percent=round((commission - spend) * 100 / spend, 2) if complete and spend else None)