#!/usr/bin/env bash
set -euo pipefail
PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR for screenshot evidence}"
: "${RUNTIME_DIR:?RUNTIME_DIR must point to the installed runtime scripts}"
/usr/bin/time -p test -f "$RUNTIME_DIR/scripts/default-capture.mjs"
/usr/bin/time -p mkdir -p "$CAPTURE_DIR"
cd "$PROJECT_DIR"
# Strict mode makes in-page runtime errors and failed same-origin assets a rendering failure.
export CAPTURE_STRICT=1
exec /usr/bin/time -p node "$RUNTIME_DIR/scripts/default-capture.mjs"
