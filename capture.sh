#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [[ -z "${CAPTURE_URL:-}" || -z "${CAPTURE_DIR:-}" ]]; then
  echo "Set CAPTURE_URL and CAPTURE_DIR." >&2
  exit 1
fi

RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"
export CAPTURE_STRICT="${CAPTURE_STRICT:-1}"
export CAPTURE_AUTO_START="${CAPTURE_AUTO_START:-false}"

run_timed() {
  echo "+ $*"
  /usr/bin/time -p "$@"
}

run_timed mkdir -p "$CAPTURE_DIR"
run_timed node "$RUNTIME_DIR/scripts/default-capture.mjs"
