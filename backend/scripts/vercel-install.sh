#!/usr/bin/env bash
set -euo pipefail

# Vercel's custom installCommand runs before its default uv lock/sync branch.
# Use its isolated venv; never install into a developer's running app by default.
: "${VIRTUAL_ENV:?Activate an isolated build virtualenv before running this script}"
test -x "$VIRTUAL_ENV/bin/python"
PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"
test -f uv.lock

UV_VERSION_PIN="0.14.0"
TOOL_DIR="$(mktemp -d "${TMPDIR:-/tmp}/leadflow-uv.XXXXXX")"
trap 'rm -rf "$TOOL_DIR"' EXIT
curl --fail --silent --show-error --location --connect-timeout 15 --max-time 120 \
  "https://astral.sh/uv/${UV_VERSION_PIN}/install.sh" -o "$TOOL_DIR/install.sh"
UV_INSTALL_DIR="$TOOL_DIR/bin" UV_NO_MODIFY_PATH=1 sh "$TOOL_DIR/install.sh"
UV="$TOOL_DIR/bin/uv"
"$UV" --version | grep -E '^uv 0\.14\.0([[:space:]]|$)'

# The Vercel builder retains this absolute path for runtime-package injection
# after installCommand. Upgrade that ephemeral build-image tool as well; a
# PATH-only override would leave later builder invocations on the old version.
if [ -n "${VERCEL_BUILD_IMAGE:-}" ]; then
  test -x /usr/local/bin/uv
  install -m 755 "$UV" /usr/local/bin/uv
  /usr/local/bin/uv --version | grep -E '^uv 0\.14\.0([[:space:]]|$)'
fi

"$UV" lock --check --python "$VIRTUAL_ENV/bin/python"
"$UV" sync --active --locked --no-dev --no-editable --no-install-project
"$UV" pip check --python "$VIRTUAL_ENV/bin/python"
echo "LeadFlow dependencies installed with uv ${UV_VERSION_PIN}; lock unchanged."