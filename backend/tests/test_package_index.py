"""Build-only regression: download the pinned wheel without installing or sending anything."""
import email
import os
from pathlib import Path
import shlex
import subprocess
import sys
import zipfile


def test_clean_build_downloads_pinned_emergent_package(tmp_path):
    requirements = Path(__file__).resolve().parents[1] / "requirements.txt"
    lines = [line.strip() for line in requirements.read_text().splitlines()]
    package_lines = [line for line in lines if line.startswith("emergentintegrations")]
    assert package_lines == ["emergentintegrations==0.2.2"]
    index_lines = [line for line in lines if line.startswith("--extra-index-url")]
    assert index_lines == ["--extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/"]

    # Keep the build independent of this pod's pip configuration and package cache.
    env = {key: value for key, value in os.environ.items() if not key.startswith("PIP_")}
    env["PIP_CONFIG_FILE"] = os.devnull
    args = [sys.executable, "-m", "pip", "download", "--disable-pip-version-check",
            "--no-cache-dir", "--no-deps", "--only-binary=:all:",
            "--index-url", "https://pypi.org/simple", "--dest", str(tmp_path)]
    for line in index_lines:
        args.extend(shlex.split(line))
    result = subprocess.run(args + package_lines, env=env, capture_output=True,
                            text=True, timeout=120)
    assert result.returncode == 0, result.stdout + result.stderr
    wheels = list(tmp_path.glob("emergentintegrations-0.2.2-*.whl"))
    assert len(wheels) == 1
    with zipfile.ZipFile(wheels[0]) as wheel:
        metadata_paths = [path for path in wheel.namelist() if path.endswith(".dist-info/METADATA")]
        assert len(metadata_paths) == 1
        metadata = email.message_from_bytes(wheel.read(metadata_paths[0]))
        assert metadata["Name"] == "emergentintegrations"
        assert metadata["Version"] == "0.2.2"