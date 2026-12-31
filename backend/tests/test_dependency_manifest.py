"""Static full-manifest/lock checks only: no app, database, installation or emails."""
from pathlib import Path
import tomllib

from packaging.requirements import Requirement
from packaging.utils import canonicalize_name

BACKEND = Path(__file__).resolve().parents[1]
WHEEL = "https://customer-assets.emergentagent.com/internal-asset/library/litellm-1.80.0-py3-none-any.whl"
INDEX = "https://d33sy5i8bnduwe.cloudfront.net/simple/"


def manifests():
    project = tomllib.loads((BACKEND / "pyproject.toml").read_text())
    lock = tomllib.loads((BACKEND / "uv.lock").read_text())
    lines = [line.strip() for line in (BACKEND / "requirements.txt").read_text().splitlines()]
    requirements = [line for line in lines if line and not line.startswith(("#", "--"))]
    return project, lock, requirements, lines


def test_all_existing_requirements_are_in_the_project():
    project, _, requirements, lines = manifests()
    assert len(requirements) == 33
    assert len(set(requirements)) == len(requirements)
    assert set(project["project"]["dependencies"]) == set(requirements)
    assert f"litellm @ {WHEEL}" in requirements
    assert "emergentintegrations==0.2.2" in requirements
    assert f"--extra-index-url {INDEX}" in lines
    assert project["tool"]["uv"]["sources"]["emergentintegrations"] == {"index": "emergent"}
    assert {"name": "emergent", "url": INDEX, "explicit": True} in project["tool"]["uv"]["index"]


def test_full_direct_set_and_constraints_are_locked():
    project, lock, requirements, _ = manifests()
    assert lock["requires-python"] == project["project"]["requires-python"]
    root = next(p for p in lock["package"] if p["name"] == "leadflow-backend")
    declared = {canonicalize_name(r.name): r for r in map(Requirement, requirements)}
    assert {d["name"] for d in root["dependencies"]} == set(declared)
    metadata = {item["name"]: item for item in root["metadata"]["requires-dist"]}
    assert set(metadata) == set(declared)
    for name, requirement in declared.items():
        assert metadata[name].get("specifier", "") == str(requirement.specifier)
        assert metadata[name].get("url") == requirement.url
        packages = [p for p in lock["package"] if p["name"] == name]
        assert packages, f"Missing direct dependency: {name}"
        assert all(p["version"] in requirement.specifier for p in packages)
    available = {p["name"] for p in lock["package"]}
    for package in lock["package"]:
        assert all(d["name"] in available for d in package.get("dependencies", []))


def test_required_integration_sources_and_versions_are_fixed():
    _, lock, _, _ = manifests()
    emergent = next(p for p in lock["package"] if p["name"] == "emergentintegrations")
    litellm = next(p for p in lock["package"] if p["name"] == "litellm")
    assert emergent["version"] == "0.2.2" and emergent["source"] == {"registry": INDEX}
    assert litellm["version"] == "1.80.0" and litellm["source"] == {"url": WHEEL}
    assert litellm["wheels"][0]["url"] == WHEEL
    assert litellm["wheels"][0]["hash"].startswith("sha256:")