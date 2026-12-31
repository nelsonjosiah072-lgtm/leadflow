"""Isolated-environment backend-runtime and company-authorization checks.

Uses the isolated Python 3.12.16 build environment at /tmp/leadflow-vercel-build
(129 installed packages from the uv-repair lock) to import the ASGI app and
verify a real preview Mongo ping -- proving that installed environment is
healthy, not merely resolvable. Authenticated API checks then run over HTTP
against the running preview server with genuine preview JWTs for the existing
reliability fixtures in /tmp/company-reliability-identities.json (prepared via
`python tests/_run_company_reliability.py --prepare`, no email sent).

Only reads and expected-denial writes against those labelled fixture leads are
performed; no company send/cron/retry script is invoked and no production
credential exists.
"""
import json
import subprocess
import sys
from pathlib import Path

import httpx
import pytest

VENV_PY = "/tmp/leadflow-vercel-build/bin/python"
IDENTITIES_FILE = Path("/tmp/company-reliability-identities.json")
BASE = "http://localhost:8001/api"

ASGI_PROBE = r"""
import sys, asyncio
sys.path.insert(0, "/app/backend")
import server
import lib.db as db
app = server.app
assert type(app).__name__ == "FastAPI"
assert len(app.routes) > 0

async def _ping():
    return await db.db.command("ping")

result = asyncio.run(_ping())
print("ASGI_ROUTES=%d" % len(app.routes))
print("MONGO_PING_OK=%s" % (result.get("ok") == 1.0))
"""


@pytest.fixture(scope="module")
def identities():
    if not IDENTITIES_FILE.exists():
        pytest.skip("reliability identities fixture not prepared")
    data = json.loads(IDENTITIES_FILE.read_text())
    for name in ("manager_a", "manager_b", "agent_a", "agent_b"):
        assert data[name]["email"].endswith("+clerk_test@example.com")
    return data


def test_isolated_environment_imports_asgi_app_and_pings_mongo():
    assert Path(VENV_PY).exists(), "isolated build environment missing"
    result = subprocess.run([VENV_PY, "-c", ASGI_PROBE], capture_output=True, text=True, timeout=60)
    assert result.returncode == 0, result.stderr[-2000:]
    assert "ASGI_ROUTES=" in result.stdout
    assert "MONGO_PING_OK=True" in result.stdout


def test_managers_read_separate_company_state(identities):
    with httpx.Client(timeout=20) as c:
        r_a = c.get(f"{BASE}/company/state", headers={"Authorization": f"Bearer {identities['manager_a']['token']}"})
        r_b = c.get(f"{BASE}/company/state", headers={"Authorization": f"Bearer {identities['manager_b']['token']}"})
    assert r_a.status_code == 200 and r_b.status_code == 200
    company_a, company_b = r_a.json()["company"], r_b.json()["company"]
    assert company_a["id"] != company_b["id"]
    assert r_a.json()["member"]["company_id"] == company_a["id"]
    assert r_b.json()["member"]["company_id"] == company_b["id"]


def test_manager_only_overview_rejects_agent(identities):
    with httpx.Client(timeout=20) as c:
        r_manager = c.get(f"{BASE}/company/overview", headers={"Authorization": f"Bearer {identities['manager_a']['token']}"})
        r_agent = c.get(f"{BASE}/company/overview", headers={"Authorization": f"Bearer {identities['agent_a']['token']}"})
    assert r_manager.status_code == 200
    assert r_agent.status_code == 403


def test_cross_company_edit_is_not_found(identities):
    with httpx.Client(timeout=20) as c:
        workspace = c.get(f"{BASE}/live/workspace", headers={"Authorization": f"Bearer {identities['agent_a']['token']}"})
        assert workspace.status_code == 200
        leads = workspace.json()["leads"]
        assert leads, "agent_a fixture has no leads to verify isolation against"
        lead = leads[0]
        for foreign in ("agent_b", "manager_b"):
            r = c.put(
                f"{BASE}/live/leads/{lead['id']}",
                headers={"Authorization": f"Bearer {identities[foreign]['token']}"},
                json={"revision": lead["revision"], "notes": "tscheck cross-company attempt (expected 404)"},
            )
            assert r.status_code == 404, f"{foreign} should not reach manager_a's company lead, got {r.status_code}"


def test_no_token_rejected():
    with httpx.Client(timeout=20) as c:
        r = c.get(f"{BASE}/live/workspace")
    assert r.status_code in (401, 403)
