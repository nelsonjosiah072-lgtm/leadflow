"""Read-only connectivity checks for the Vercel relay and existing live backend.

No auth submissions, records, sends or permission changes. Only GETs against
the public Vercel frontend and the existing trusted live backend status route.
"""
import time

import httpx
import pytest

VERCEL = "https://leadflow-frontend-rust.vercel.app"
LIVE = "https://leadflow-193.emergent.host"


@pytest.fixture(scope="module")
def vercel_client():
    with httpx.Client(timeout=30, follow_redirects=False) as c:
        yield c


def test_clerk_config_is_live_mode_enabled(vercel_client):
    r = vercel_client.get(f"{VERCEL}/api/clerk/config")
    assert r.status_code == 200
    body = r.json()
    assert body["enabled"] is True
    assert body["publishable_key"].startswith("pk_live_")


def test_demo_context_anonymous_is_unauthenticated(vercel_client):
    r = vercel_client.get(f"{VERCEL}/api/demo/context")
    assert r.status_code == 200
    body = r.json()
    assert body["authenticated"] is False
    assert body["email"] is None


@pytest.mark.parametrize("path", ["/api/live/workspace", "/api/company/overview"])
def test_protected_routes_reject_anonymous_access(vercel_client, path):
    r = vercel_client.get(f"{VERCEL}{path}")
    assert r.status_code == 401


def test_live_status_route_is_db_backed_and_reachable(vercel_client):
    r = vercel_client.get(f"{LIVE}/api/status", params={"cb": int(time.time())})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.parametrize("path,expected", [
    ("/workspace", "/workspace"),
    ("/sign-up", "/sign-up"),
    ("/demo", "/demo"),
])
def test_private_paths_redirect_to_existing_live_domain(vercel_client, path, expected):
    r = vercel_client.get(f"{VERCEL}{path}")
    assert r.status_code in (301, 302, 307, 308)
    location = r.headers["location"]
    assert location.startswith(LIVE)
    assert expected in location
