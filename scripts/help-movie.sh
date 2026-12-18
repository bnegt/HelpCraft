#!/usr/bin/env bash
# scripts/help-movie.sh [slug] [spec] [name]   (default: main help-contour contour-path)
# Record a help movie from out/<slug>/: tests/<spec>.spec.ts writes out/help/<name>.webm, and
# this makes out/help/<name>.mp4 when ffmpeg is on the host. For example:
#   scripts/help-movie.sh v0.30.0 help-ops-2d-a ops-2d-a
set -euo pipefail
SLUG="${1:-main}"; SPEC="${2:-help-contour}"; NAME="${3:-contour-path}"
cd "$(dirname "$0")/.."
# Every checkout shares the compose project "helpcraft": from a worktree, `up web` would swap the shared
# web server over to that worktree's out/. Start it only when nothing serves the build yet.
curl -sf -o /dev/null "http://localhost:8090/$SLUG/" || docker compose up -d web >/dev/null 2>&1
BASE_URL="http://localhost:8090/$SLUG/" docker compose run --rm --no-deps -e HELP_MOVIE=1 -v "$PWD/out:/out" test \
  bash -c "npm ci --no-audit --no-fund >/dev/null && npx playwright test $SPEC --reporter=line" \
  2>&1 | grep -E 'help movie:|passed|failed|Error|error|expect|at .*spec' || true
if command -v ffmpeg >/dev/null; then
  # Start at the intro card, drop the cuts, and play the logo on the card: scripts/help-movie-mp4.py.
  python3 scripts/help-movie-mp4.py "out/help/$NAME"
fi
ls -l out/help/ | grep -E "$NAME" || true
echo "help-movie: http://localhost:8090/help/$NAME.webm"
