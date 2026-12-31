"""Deploy only the approved frontend source/config to the existing Vercel project.

Token is read from the process environment, never from files or command arguments.
No backend secrets, tests, customer data, or environment files are uploaded.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import subprocess

import httpx


ROOT = Path(__file__).resolve().parents[1]


def source_files():
    tracked = subprocess.check_output(["git", "ls-files", "frontend"], cwd=ROOT, text=True).splitlines()
    names = sorted(set(tracked + ["frontend/vercel.json", "frontend/yarn.lock"]))
    selected = []
    for name in names:
        path = Path(name)
        if any(part.startswith(".env") or part in {"node_modules", ".vercel", "dist", "tests", "__pycache__"} for part in path.parts):
            continue
        file = ROOT / path
        if file.is_file():
            selected.append((name, file.read_bytes()))
    assert selected and any(name == "frontend/vercel.json" for name, _ in selected)
    return selected


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--project", required=True)
    parser.add_argument("--team", required=True)
    parser.add_argument("--production", action="store_true")
    args = parser.parse_args()
    with httpx.Client(base_url="https://api.vercel.com", headers={"Authorization": "Bearer " + os.environ["VERCEL_TOKEN"]}, timeout=90) as client:
        params = {"teamId": args.team}
        response = client.get(f"/v9/projects/{args.project}", params=params)
        response.raise_for_status()
        project = response.json()
        assert project["framework"] == "vite" and project["rootDirectory"] == "frontend"
        domains = client.get(f"/v9/projects/{args.project}/domains", params=params)
        domains.raise_for_status()
        assert any(d["name"] == "leadflow-frontend-rust.vercel.app" for d in domains.json()["domains"]), "Not the approved frontend project"

        def upload(item):
            name, content = item
            digest = hashlib.sha1(content).hexdigest()
            result = client.post("/v2/files", params=params, content=content,
                                 headers={"x-vercel-digest": digest, "Content-Type": "application/octet-stream"})
            result.raise_for_status()
            return {"file": name, "sha": digest, "size": len(content)}

        files = source_files()
        with ThreadPoolExecutor(max_workers=4) as pool:
            uploaded = list(pool.map(upload, files))
        body = {"name": project["name"], "project": args.project, "files": uploaded,
                "projectSettings": {"framework": "vite", "rootDirectory": "frontend"}}
        if args.production:
            body["target"] = "production"
        result = client.post("/v13/deployments", params=params, json=body)
        result.raise_for_status()
        deployment = result.json()
        print(json.dumps({"id": deployment["id"], "url": deployment["url"], "readyState": deployment.get("readyState"),
                          "target": deployment.get("target"), "files": len(files)}))


if __name__ == "__main__":
    main()