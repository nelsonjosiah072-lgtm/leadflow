"""Shared Mongo handle — import `client`/`db` from here (server.py, routers, seed.py)."""

import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel

load_dotenv(Path(__file__).parent.parent / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

logger = logging.getLogger(__name__)

# One entry per collection: every field a route filters, sorts, or dedupes on. Applied by ensure_indexes() at startup.
INDEXES: dict[str, list[IndexModel]] = {
    "status_checks": [IndexModel([("timestamp", DESCENDING)], name="timestamp_desc")],
    "live_leads": [IndexModel([("id", ASCENDING)], unique=True, name="lead_id"), IndexModel([("owner_id", ASCENDING), ("created_at", DESCENDING)], name="owner_leads")],
    "live_emails": [IndexModel([("id", ASCENDING)], unique=True, name="email_id"), IndexModel([("owner_id", ASCENDING), ("created_at", DESCENDING)], name="owner_emails"), IndexModel([("owner_id", ASCENDING), ("lead_id", ASCENDING), ("status", ASCENDING)], name="lead_emails")],
    "live_limits": [IndexModel([("id", ASCENDING)], unique=True, name="limit_id"), IndexModel([("expires_at", ASCENDING)], expireAfterSeconds=0, name="limit_expiry")],
    "live_unsubscribes": [IndexModel([("token_hash", ASCENDING)], unique=True, name="unsubscribe_token")],
    "live_cron_runs": [IndexModel([("id", ASCENDING)], unique=True, name="cron_run_id"), IndexModel([("expires_at", ASCENDING)], expireAfterSeconds=0, name="cron_expiry")],
    "live_scheduler": [IndexModel([("id", ASCENDING)], unique=True, name="scheduler_id")],
    "screenshot_exports": [IndexModel([("id", ASCENDING)], unique=True, name="screenshot_export_id"), IndexModel([("access_hash", ASCENDING)], unique=True, name="screenshot_export_access"), IndexModel([("expires_at", ASCENDING)], expireAfterSeconds=0, name="screenshot_export_expiry")],
    "users": [IndexModel([("user_id", ASCENDING), ("env", ASCENDING)], unique=True, name="user_environment"), IndexModel([("company_id", ASCENDING), ("env", ASCENDING)], name="company_members")],
    "companies": [IndexModel([("id", ASCENDING), ("env", ASCENDING)], unique=True, name="company_environment")],
    "company_invitations": [IndexModel([("id", ASCENDING)], unique=True, name="invitation_id"), IndexModel([("env", ASCENDING), ("email", ASCENDING), ("status", ASCENDING)], name="incoming_invitations"), IndexModel([("company_id", ASCENDING), ("env", ASCENDING)], name="company_invitations")],
    "company_audit": [IndexModel([("company_id", ASCENDING), ("env", ASCENDING), ("at", DESCENDING)], name="company_audit_events")],
    "demo_enquiries": [IndexModel([("id", ASCENDING)], unique=True, name="demo_enquiry_id"), IndexModel([("owner_id", ASCENDING), ("env", ASCENDING), ("request_id", ASCENDING)], unique=True, name="demo_request_deduplication")],
    "lead_sources": [IndexModel([("env", ASCENDING), ("company_id", ASCENDING), ("id", ASCENDING)], unique=True, name="source_company_id"), IndexModel([("env", ASCENDING), ("company_id", ASCENDING), ("name_key", ASCENDING)], unique=True, name="source_company_name")],
    "source_spend": [IndexModel([("env", ASCENDING), ("company_id", ASCENDING), ("month", ASCENDING), ("source_id", ASCENDING)], unique=True, name="source_month_spend")],
    "live_deals": [IndexModel([("env", ASCENDING), ("owner_id", ASCENDING), ("lead_id", ASCENDING)], unique=True, name="owned_deal"), IndexModel([("env", ASCENDING), ("company_id", ASCENDING), ("owner_id", ASCENDING), ("closing_completed", ASCENDING), ("closing_date", ASCENDING)], name="company_closings")],
}
INDEXES["live_emails"].append(IndexModel([("status", ASCENDING), ("due_at", ASCENDING)], name="due_emails"))
INDEXES["live_leads"].append(IndexModel([("company_id", ASCENDING), ("owner_id", ASCENDING), ("env", ASCENDING)], name="company_owned_leads"))


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:  # one at a time so a bad spec skips only itself
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:  # never block boot on an index; the log line names what to fix
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)
