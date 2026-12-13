#!/usr/bin/env bash
# scripts/help-movie.sh [slug] [spec] [name]   (default: main help-contour contour-path)
# Record a help movie from out/<slug>/: tests/<spec>.spec.ts writes out/help/<name>.webm, and
# this makes out/help/<name>.mp4 when ffmpeg is on the host. For example:
#   scripts/help-movie.sh v0.30.0 help-ops-2d-a ops-2d-a
set -euo pipefail
SLUG="${1:-main}"; SPEC="${2:-help-contour}"; NAME="${3:-contour-path}"
cd "$(dirname "$0")/.."
docker compose up -d web >/dev/null 2>&1
BASE_URL="http://localhost:8090/$SLUG/" docker compose run --rm -e HELP_MOVIE=1 -v "$PWD/out:/out" test \
  bash -c "npm ci --no-audit --no-fund >/dev/null && npx playwright test $SPEC --reporter=line" \
  2>&1 | grep -E 'help movie:|passed|failed|Error|error|expect|at .*spec' || true
if command -v ffmpeg >/dev/null; then
  # Start at the intro card (tests/lib/movie.ts logs when it went up), so the app never shows before
  # it; drop the still stretch of card the setup behind it took ("cut" in the .json) and every
  # stretch Movie.skipped() marked ("cuts": a Generate that froze the page).
  FILTER=$(python3 - "out/help/$NAME.json" <<'EOF'
import json, sys
j = json.load(open(sys.argv[1]))
cuts = sorted(c for c in [j.get("cut")] + (j.get("cuts") or []) if c and c[1] > 0)
keep, start = [], j["introAt"]
for a, b in cuts:
    if a > start: keep.append((start, a))
    start = max(start, b)
keep.append((start, None))
parts = [f"[0:v]trim=start={a}" + (f":end={b}" if b is not None else "") + f",setpts=PTS-STARTPTS[s{i}]"
         for i, (a, b) in enumerate(keep)]
print(";".join(parts) + ";" + "".join(f"[s{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=1[v]")
EOF
  )
  ffmpeg -loglevel error -y -i "out/help/$NAME.webm" -filter_complex "$FILTER" \
    -map "[v]" -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart "out/help/$NAME.mp4"
fi
ls -l out/help/ | grep -E "$NAME" || true
echo "help-movie: http://localhost:8090/help/$NAME.webm"
