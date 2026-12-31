"""Deployment configuration checks only; no provider, account or email actions."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LIVE = "https://leadflow-193.emergent.host"


def test_public_frontend_keeps_api_prefix_and_private_destinations():
    config = json.loads((ROOT / "frontend/vercel.json").read_text())
    assert config["rewrites"][0] == {"source": "/api/:path*", "destination": LIVE + "/api/:path*"}
    assert config["rewrites"][-1] == {"source": "/(.*)", "destination": "/index.html"}
    redirects = {entry["source"]: entry for entry in config["redirects"]}
    for route in ["/workspace", "/demo", "/sign-in/:path*", "/sign-up/:path*"]:
        assert redirects[route] == {"source": route, "destination": LIVE + route, "permanent": False}


def test_uv_bootstrap_is_before_dependency_resolution():
    config = json.loads((ROOT / "backend/vercel.json").read_text())
    assert config["framework"] == "fastapi"
    assert config["installCommand"] == "bash scripts/vercel-install.sh"
    script = (ROOT / "backend/scripts/vercel-install.sh").read_text()
    assert 'UV_VERSION_PIN="0.14.0"' in script
    assert script.index('UV_INSTALL_DIR=') < script.index('"$UV" lock --check') < script.index('"$UV" sync --active --locked')
    assert 'install -m 755 "$UV" /usr/local/bin/uv' in script
    assert '"${VIRTUAL_ENV:?' in script
    assert (ROOT / "backend/.python-version").read_text().strip() == "3.12"