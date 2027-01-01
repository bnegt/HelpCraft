#!/usr/bin/env bash
# Record the CamCraft movie "3D roughing and finishing" (GitHub issue 21) from the desktop app, CamCraft alone
# on a 1920 x 1080 screen (solidcraft-movies/plate3d.py plays docs/manus/camcraft/3d-rough-finish/ and checks it;
# solidcraft-movies/burn.py adds the cards, captions and step badges and cuts the long waits).
# A fresh helpcraft-pcbcraft-rec container (Xvfb, Mesa llvmpipe, ffmpeg, xdotool) with an empty HOME runs
# CamCraft (--mcp-port 7843) on a fresh copy of tests/fixtures/sample-plate.sc: SolidCraft 0.66.0's
# Start page > Samples > Sample Plate, saved as a file.
#
#   scripts/plate3d-movie.sh          -> docs/help/3d-rough-finish.mp4
# CAMCRAFT: the extracted CamCraft release folder (default out/camcraft-app/v0.32.0/camcraft-0.32.0-linux-x86_64,
# from github.com/NeoTech/Camcraft/releases).
set -euo pipefail
cd "$(dirname "$0")/.."
MOVIE=3d-rough-finish
OUT=docs/help/$MOVIE.mp4
MAIN=$(git rev-parse --path-format=absolute --git-common-dir)/..
CAMCRAFT=${CAMCRAFT:-$MAIN/out/camcraft-app/v0.32.0/camcraft-0.32.0-linux-x86_64}
WORK=${WORK:-$PWD/out/plate3d-movie}
[ -x "$CAMCRAFT/camcraft-ui" ] || { echo "no CamCraft at $CAMCRAFT" >&2; exit 1; }
docker image inspect helpcraft-pcbcraft-rec >/dev/null 2>&1 ||
  docker build --network host -t helpcraft-pcbcraft-rec -f docker/pcbcraft-rec.Dockerfile docker
rm -rf "$WORK/home" "$WORK/job" && mkdir -p "$WORK/home" "$WORK/job" docs/help
cp tests/fixtures/sample-plate.sc "$WORK/job/sample-plate.sc"
STATUS=0
docker run --rm --network host -u "$(id -u):$(id -g)" -e HOME=/work/home \
  -v "$CAMCRAFT":/opt/cc:ro -v "$PWD/solidcraft-movies":/movies:ro -v "$WORK":/work \
  helpcraft-pcbcraft-rec bash -c '
    Xvfb :99 -screen 0 1920x1080x24 >/dev/null 2>&1 & sleep 1; export DISPLAY=:99
    /opt/cc/camcraft-ui --gpu-backend gl --mcp-port 7843 /work/job/sample-plate.sc > /work/cc.log 2>&1 &
    sleep 3
    cd /movies && python plate3d.py /work/'"$MOVIE" || STATUS=$?
PY=.venv/bin/python; [ -x "$PY" ] || PY=$MAIN/.venv/bin/python
"$PY" solidcraft-movies/burn.py "$WORK/$MOVIE" "$OUT"
[ "$STATUS" = 0 ] || { echo "some checks failed: see $WORK/$MOVIE.events.json" >&2; exit "$STATUS"; }
