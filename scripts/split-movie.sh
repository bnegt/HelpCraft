#!/usr/bin/env bash
# Record a CamCraft + SolidCraft movie: both desktop apps side by side on one 2560 x 1440 screen
# (solidcraft-movies/split.py has the movies and their checks, solidcraft-movies/burn.py the cards,
# captions and the strip that names each app).
# A fresh helpcraft-pcbcraft-rec container (Xvfb, Mesa llvmpipe, ffmpeg, xdotool) with an empty HOME, so
# both apps start with their default settings, runs CamCraft (--mcp-port) and SolidCraft (--control),
# both opening a fresh copy of tests/fixtures/split-part.sc.
#
#   scripts/split-movie.sh side-by-side                 -> docs/help/camcraft-solidcraft-side-by-side.mp4
#   scripts/split-movie.sh quick-tip-auto-regenerate    -> docs/help/quick-tip-auto-regenerate.mp4
# CAMCRAFT: the extracted CamCraft release folder (default out/camcraft-app/v0.32.0/camcraft-0.32.0-linux-x86_64,
# from github.com/NeoTech/Camcraft/releases). SOLIDCRAFT_APPIMAGE: default the one solidcraft-cli starts.
set -euo pipefail
cd "$(dirname "$0")/.."
MOVIE=${1:?side-by-side or quick-tip-auto-regenerate}
case "$MOVIE" in
  side-by-side) OUT=docs/help/camcraft-solidcraft-side-by-side.mp4 ;;
  quick-tip-auto-regenerate) OUT=docs/help/quick-tip-auto-regenerate.mp4 ;;
  *) echo "unknown movie $MOVIE" >&2; exit 2 ;;
esac
MAIN=$(git rev-parse --path-format=absolute --git-common-dir)/..
CAMCRAFT=${CAMCRAFT:-$MAIN/out/camcraft-app/v0.32.0/camcraft-0.32.0-linux-x86_64}
APPIMAGE=${SOLIDCRAFT_APPIMAGE:-$(sed -n 's/^app="\(.*\)"$/\1/p' ~/.local/bin/solidcraft-cli)}
WORK=${WORK:-$PWD/out/split-movies}
APP="$WORK/app-$(basename "$APPIMAGE" .AppImage)"
mkdir -p "$WORK" docs/help
if [ ! -x "$APP/squashfs-root/usr/bin/solidcraft" ]; then
  mkdir -p "$APP" && (cd "$APP" && "$APPIMAGE" --appimage-extract >/dev/null)
fi
[ -x "$CAMCRAFT/camcraft-ui" ] || { echo "no CamCraft at $CAMCRAFT" >&2; exit 1; }
docker image inspect helpcraft-pcbcraft-rec >/dev/null 2>&1 ||
  docker build --network host -t helpcraft-pcbcraft-rec -f docker/pcbcraft-rec.Dockerfile docker
rm -rf "$WORK/home" "$WORK/job" && mkdir -p "$WORK/home" "$WORK/job"
cp tests/fixtures/split-part.sc "$WORK/job/part.sc"
docker run --rm --network host -u "$(id -u):$(id -g)" -e HOME=/work/home \
  -v "$APP/squashfs-root":/opt/sc:ro -v "$CAMCRAFT":/opt/cc:ro -v "$PWD/solidcraft-movies":/movies:ro -v "$WORK":/work \
  helpcraft-pcbcraft-rec bash -c '
    Xvfb :99 -screen 0 2560x1440x24 >/dev/null 2>&1 & sleep 1; export DISPLAY=:99
    /opt/sc/usr/bin/solidcraft --control 7811 --new-instance /work/job/part.sc > /work/sc.log 2>&1 &
    /opt/cc/camcraft-ui --gpu-backend gl --mcp-port 7813 /work/job/part.sc > /work/cc.log 2>&1 &
    for i in $(seq 90); do [ -f /work/home/.local/share/solidcraft/control/7811.token ] && break; sleep 1; done
    sleep 5
    cd /movies && python split.py '"$MOVIE"' /work/'"$MOVIE"
PY=.venv/bin/python; [ -x "$PY" ] || PY=$MAIN/.venv/bin/python
"$PY" solidcraft-movies/burn.py "$WORK/$MOVIE" "$OUT"
