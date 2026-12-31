"""Builder-run screenshot collection. No app user can execute this through HTTP."""
import argparse
import asyncio
import csv
import hashlib
import json
import re
import secrets
import shutil
import sys
import zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from lib.db import db, ensure_indexes
from storage import APP_NAME, put_object

ROOTS = [Path("/root/.emergent/automation_output"), Path("/app/.screenshots"), Path("/app/tests/test-results"), Path("/app/test-results"), Path("/app/test_reports")]
IMAGE_TYPES = {".png", ".jpg", ".jpeg", ".webp"}


async def export(preview_url: str):
    url = urlsplit(preview_url)
    if url.scheme != "https" or not url.netloc or url.path not in ("", "/") or url.query or url.fragment:
        raise ValueError("Provide the HTTPS preview origin only")
    export_id = str(uuid4())
    output = Path("/tmp/leadflow-screenshot-exports") / export_id
    folder = output / "LeadFlow-Screenshots"
    folder.mkdir(parents=True, mode=0o700)
    sources = sorted((root, image) for root in ROOTS if root.exists() for image in root.rglob("*") if image.is_file() and not image.is_symlink() and image.suffix.lower() in IMAGE_TYPES)
    if not sources:
        raise RuntimeError("No saved screenshots were found")
    rows = []
    for index, (root, image) in enumerate(sources, 1):
        relative = image.relative_to(root)
        name = f"{index:04d}--" + re.sub(r"[^A-Za-z0-9._-]", "-", "--".join(relative.parts))
        destination = folder / name
        shutil.copy2(image, destination)
        rows.append({"file": name, "source": str(relative), "bytes": image.stat().st_size})
    with (folder / "INDEX.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=["file", "source", "bytes"])
        writer.writeheader()
        writer.writerows(rows)
    (folder / "README.txt").write_text(
        f"LeadFlow screenshots\n\n{len(rows)} saved images collected on {datetime.now(timezone.utc).isoformat()}.\n"
        "Every available PNG/JPEG/WebP screenshot in the project's browser-test output folders is included, including historical, failure and duplicate captures. Original image bytes are unchanged. INDEX.csv maps filenames to their original capture names.\n\n"
        "These are historical development snapshots: some show older prices, unfinished screens or test failures that were later fixed. They are not all pictures of the current website.\n\n"
        "Screenshots may contain private workspace/test-account information. Review before sharing publicly. This archive is not published on the website; its download link grants access to anyone who has it and expires after seven days. Save the ZIP and extract this folder to keep your copy.\n",
        encoding="utf-8",
    )
    archive = output / "LeadFlow-Screenshots.zip"
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as bundle:
        for file in sorted(folder.iterdir()):
            bundle.write(file, f"LeadFlow-Screenshots/{file.name}")
    with zipfile.ZipFile(archive) as bundle:
        if bundle.testzip() is not None:
            raise RuntimeError("Archive validation failed")
        assert len(bundle.namelist()) == len(rows) + 2
    data = archive.read_bytes()
    if len(data) > 100 * 1024 * 1024:
        raise RuntimeError("Archive exceeds the 100 MB export limit")
    stored = await asyncio.to_thread(put_object, f"{APP_NAME}/exports/builder/{export_id}.zip", data, "application/zip")
    token = secrets.token_urlsafe(32)
    created_at = datetime.now(timezone.utc)
    expires_at = created_at + timedelta(days=7)
    await ensure_indexes()
    await db.screenshot_exports.insert_one({
        "id": export_id, "owner_id": "builder-export", "kind": "screenshots",
        "access_hash": hashlib.sha256(token.encode()).hexdigest(),
        "storage_path": stored["path"], "original_filename": archive.name,
        "content_type": "application/zip", "size": len(data), "image_count": len(rows),
        "is_deleted": False, "created_at": created_at, "expires_at": expires_at,
    })
    result = {
        "id": export_id, "image_count": len(rows), "size": len(data),
        "folder": str(folder), "archive": str(archive),
        "sha256": hashlib.sha256(data).hexdigest(), "expires_at": expires_at.isoformat(),
        "download_url": preview_url.rstrip("/") + f"/api/exports/screenshots/{token}/LeadFlow-Screenshots.zip",
    }
    result_path = Path("/tmp/leadflow-screenshot-export.json")
    result_path.write_text(json.dumps(result, indent=2), encoding="utf-8")
    result_path.chmod(0o600)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview-url", required=True)
    args = parser.parse_args()
    asyncio.run(export(args.preview_url))