"""Managed private object storage for builder-generated screenshot exports."""
import os

import requests

STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
APP_NAME = "leadflow-193"


def storage_key() -> str:
    key = os.environ.get("EMERGENT_STORAGE_KEY")
    if not key:
        raise RuntimeError("File storage is not configured")
    return key


def put_object(path: str, data: bytes, content_type: str) -> dict:
    response = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": storage_key(), "Content-Type": content_type},
        data=data, timeout=60,
    )
    response.raise_for_status()
    return response.json()


def get_object(path: str) -> tuple[bytes, str]:
    response = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": storage_key()}, timeout=60,
    )
    response.raise_for_status()
    return response.content, response.headers.get("Content-Type", "application/octet-stream")