"""Read-only, expiring capability links for screenshots requested by the builder.

No public listing, upload, lead access or arbitrary storage-path endpoint exists.
The local export script creates a grant for exactly one archive. Anyone holding
that link can download it until expiry; ordinary app visitors receive no grant.
"""
import hashlib
import re
from datetime import datetime, timezone

import requests
from fastapi import APIRouter, HTTPException, Response
from starlette.concurrency import run_in_threadpool

from lib.db import db
from storage import get_object

router = APIRouter(prefix="/exports/screenshots", tags=["Screenshot exports"])


@router.get("/{token}/LeadFlow-Screenshots.zip", response_class=Response)
async def download_screenshots(token: str):
    if not re.fullmatch(r"[A-Za-z0-9_-]{43}", token):
        raise HTTPException(404, "Download unavailable or expired")
    digest = hashlib.sha256(token.encode()).hexdigest()
    record = await db.screenshot_exports.find_one({
        "access_hash": digest, "owner_id": "builder-export", "kind": "screenshots",
        "is_deleted": False, "expires_at": {"$gt": datetime.now(timezone.utc)},
    })
    if not record:
        raise HTTPException(404, "Download unavailable or expired")
    try:
        data, _ = await run_in_threadpool(get_object, record["storage_path"])
    except (requests.RequestException, RuntimeError):
        raise HTTPException(503, "The screenshot download is temporarily unavailable. Please try again.") from None
    return Response(content=data, media_type="application/zip", headers={
        "Content-Disposition": 'attachment; filename="LeadFlow-Screenshots.zip"',
        "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex, nofollow, noarchive",
    })