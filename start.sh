#!/usr/bin/env bash
set -euo pipefail
PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
: "${OPENCODE_WEB_DIR:?OPENCODE_WEB_DIR must be set by the runtime}"
PORT="${PORT:-3000}"
[[ "$PORT" =~ ^[0-9]+$ ]] && (( PORT >= 1 && PORT <= 65535 )) || { echo "Invalid PORT: $PORT" >&2; exit 1; }

# This standalone game has no external dependencies; its build is a static copy.
/usr/bin/time -p mkdir -p "$OPENCODE_WEB_DIR"
/usr/bin/time -p rm -rf "$PROJECT_DIR/dist"
/usr/bin/time -p mkdir -p "$PROJECT_DIR/dist"
/usr/bin/time -p cp -a "$PROJECT_DIR/game/." "$PROJECT_DIR/dist/"
/usr/bin/time -p test -s "$PROJECT_DIR/dist/index.html"
/usr/bin/time -p python3 -c 'import json, pathlib, sys; project, directory, web_dir = sys.argv[1:]; target = pathlib.Path(web_dir) / "deployment-output.json"; target.write_text(json.dumps({"project": project, "directory": directory}, indent=2) + "\n", encoding="utf-8")' "$PROJECT_DIR" "$PROJECT_DIR/dist" "$OPENCODE_WEB_DIR"

cd "$PROJECT_DIR/dist"
exec /usr/bin/time -p python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$PROJECT_DIR/dist"
