#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
PROJECT_DIR="$(pwd)"
DIST_DIR="$PROJECT_DIR/dist"
PORT="${PORT:-3000}"

run_timed() {
  echo "+ $*"
  /usr/bin/time -p "$@"
}

mkdir -p "$DIST_DIR"

if [[ -f package-lock.json ]]; then
  run_timed npm ci --no-audit --no-fund
else
  run_timed npm install --no-audit --no-fund
fi

run_timed npm run build

if [[ -n "${OPENCODE_WEB_DIR:-}" ]]; then
  run_timed mkdir -p "$OPENCODE_WEB_DIR"
  /usr/bin/time -p /usr/bin/printf '%s' "{\"project\":\"$PROJECT_DIR\",\"directory\":\"$DIST_DIR\"}" > "$OPENCODE_WEB_DIR/deployment-output.json"
fi

if [[ ! -f "$DIST_DIR/index.html" ]]; then
  echo "Rendering defect: $DIST_DIR/index.html was not built" >&2
  exit 1
fi

exec /usr/bin/time -p npx --yes vite preview --host 0.0.0.0 --port "$PORT"
