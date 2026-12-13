#!/usr/bin/env bash
# Record the SolidCraft "Christmas tree plugin" help movie (docs/manus/solidcraft/christmas-tree-plugin.md)
# from the real SolidCraft desktop app: the web build cannot install plugins.
# A fresh helpcraft-pcbcraft-rec container (Xvfb, Mesa llvmpipe, ffmpeg, xdotool) runs the AppImage's
# extracted app with --control and an empty HOME, so the plugin is installed from GitHub on camera;
# solidcraft-movies/movie.py drives it and checks each step, solidcraft-movies/burn.py adds the cards
# and captions on the host (Pillow from the repo's .venv).
#
#   scripts/solidcraft-desktop-movie.sh [path/to/solidcraft-X.Y.Z-linux-x86_64.AppImage]
# Default AppImage: the one solidcraft-cli starts (~/.local/bin/solidcraft-cli). Needs network for GitHub.
# Writes: docs/help/solidcraft-christmas-tree.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
APPIMAGE=${1:-$(sed -n 's/^app="\(.*\)"$/\1/p' ~/.local/bin/solidcraft-cli)}
WORK=${WORK:-$PWD/out/solidcraft-movies}
APP="$WORK/app-$(basename "$APPIMAGE" .AppImage)"
mkdir -p "$WORK" docs/help
if [ ! -x "$APP/squashfs-root/usr/bin/solidcraft" ]; then
  mkdir -p "$APP" && (cd "$APP" && "$APPIMAGE" --appimage-extract >/dev/null)
fi
docker image inspect helpcraft-pcbcraft-rec >/dev/null 2>&1 ||
  docker build --network host -t helpcraft-pcbcraft-rec -f docker/pcbcraft-rec.Dockerfile docker
rm -rf "$WORK/home" && mkdir -p "$WORK/home"
docker run --rm --network host -u "$(id -u):$(id -g)" -e HOME=/work/home \
  -v "$APP/squashfs-root":/opt/sc:ro -v "$PWD/solidcraft-movies":/movies:ro -v "$WORK":/work \
  helpcraft-pcbcraft-rec bash -c '
    Xvfb :99 -screen 0 1600x1000x24 >/dev/null 2>&1 & sleep 1; export DISPLAY=:99
    /opt/sc/usr/bin/solidcraft --control 7801 --new-instance > /work/app.log 2>&1 &
    for i in $(seq 60); do [ -f /work/home/.local/share/solidcraft/control/7801.token ] && break; sleep 1; done
    sleep 8
    cd /movies && python movie.py /work/christmas-tree'
PY=.venv/bin/python; [ -x "$PY" ] || PY=$(git rev-parse --git-common-dir)/../.venv/bin/python
"$PY" solidcraft-movies/burn.py "$WORK/christmas-tree" docs/help/solidcraft-christmas-tree.mp4
