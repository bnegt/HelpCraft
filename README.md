# HelpCraft

Playwright against [CamCraft](https://github.com/NeoTech/Camcraft)'s browser build, in Docker:
build any branch or PR to wasm, serve it, and drive it from a headless Chromium. Either Claude
drives it by hand (Playwright MCP), or scripted Playwright tests do.

![CamCraft main running in the container](docs/camcraft-in-docker.png)

Help movies: [how to make a contour toolpath](docs/help/contour-path.mp4) in CamCraft (1:31, `tests/help-contour.spec.ts`)
and [how to make a square body](docs/help/solidcraft-square-body.mp4) in SolidCraft (0:54, `tests/solidcraft/square-body.spec.ts`).
PCBCraft, one movie per manus: [outline](docs/help/pcbcraft-manus-1-board-outline.mp4) (0:40) ·
[schematic](docs/help/pcbcraft-manus-2-schematic-nets.mp4) (0:55) · [layout](docs/help/pcbcraft-manus-3-placement-routing.mp4) (1:01) ·
[fabrication](docs/help/pcbcraft-manus-4-fabrication.mp4) (1:00) (`scripts/pcbcraft-movies.sh`).
CamCraft 2D operations, what each is for, on one test plate (`fixtures/ops-plate.obj`, v0.30.0):
[part 1](docs/help/ops-2d-a.mp4) (4:36) Face, Contour, Pocket, Slot, Trace, Adaptive, Offset (`tests/help-ops-2d-a.spec.ts`) ·
[part 2](docs/help/ops-2d-b.mp4) (5:09) Engrave, Chamfer, Circular, Thread, Trochoid, Undercut, V-Carve (`tests/help-ops-2d-b.spec.ts`).

[CamCraft 2D operation deep dives](docs/manus/camcraft/deepdive/README.md) cover Chamfer, Circular and Thread on the sample plate.

PCBCraft manuses: [build the RampsTerminalHat](docs/manus/pcbcraft/README.md) in four multi-step manuses
(board outline → schematic and nets → placement, routing and pours → fabrication outputs), checked through PCBCraft's MCP.

CamCraft manuses: [the first cut](docs/manus/camcraft/first-cut/README.md), from an empty document to the first
operation (a Face) in five manuses (model and machine → stock and work zero → tools → Face → check and post), with
"good to know" popups on surface picks, tool types, heights and stock shapes.

What CamCraft's UI redesign could add so an AI can drive it without pixel coordinates (with what egui
0.36 already offers): [PLAYWRIGHT-AI-CONTROL.md](PLAYWRIGHT-AI-CONTROL.md).

## Pieces (`docker-compose.yml`)

| service | what it does |
|---|---|
| `build` | `docker compose run --rm build NeoTech/Camcraft main` (or `pr:4009`, or a branch). Runs CamCraft's own `web/build-app-wasm.sh --release` + `check-app-page.sh`, writes `out/<slug>/`. The source and cargo registry sit in volumes, so later builds are incremental. |
| `web` | serves `out/` at `http://localhost:8090/<slug>/` |
| `mcp` | Playwright MCP (with vision/coordinate tools) on `http://localhost:8931/mcp`, registered for Claude Code in `.mcp.json` |
| `test` | `docker compose run --rm test` runs the Playwright suite in `tests/` (`BASE_URL` picks the build) |

```sh
docker compose run --rm build NeoTech/Camcraft main   # first build is slow (full workspace to wasm)
docker compose up -d web mcp
docker compose run --rm test                          # suite against out/main
scripts/test-pr.sh 4009                               # build pr:4009, run the suite against it, summarise
scripts/compare-pr.sh 4009                            # same steps on main and pr-4009: before | after | diff
scripts/help-movie.sh                                 # record the "how to make a contour toolpath" help movie
scripts/help-movie.sh v0.30.0 help-ops-2d-a ops-2d-a  # or another one: slug, spec, movie name
docker compose run --rm test npx playwright test --project solidcraft   # SolidCraft manus (solidcraft.io/app)
scripts/solidcraft-movie.sh                           # record the "make a square body in SolidCraft" help movie
scripts/solidcraft-desktop-movie.sh                   # the SolidCraft Christmas tree plugin movie, from the desktop app (Xvfb)
scripts/split-movie.sh side-by-side                   # CamCraft and SolidCraft side by side (issue 19); also quick-tip-auto-regenerate
scripts/plate3d-movie.sh                              # CamCraft 3D roughing and finishing on the Sample Plate (issue 21), from the desktop app
node scripts/voice-clips.cjs tests/fixtures/voice/deepdive-adaptive   # the voice clips of a narrated movie (local Kokoro; am_eric is the house voice)
scripts/help-movie.sh v0.30.0 deepdive-adaptive deepdive-adaptive  # Deep dive: 2D Adaptive, narrated; mixes the clips in
```

`compare-pr.sh` writes `out/compare/pr-N/{before,after,diff}/` and an `index.html`, served at
`http://localhost:8090/compare/pr-N/`. It prints a per-step summary (`identical`, `N px differ`).

## Tests (`tests/`)

| spec | what |
|---|---|
| `smoke.spec.ts` | status reaches `running`, WebGPU present, canvas not one flat colour, no panics |
| `dovetail.spec.ts` | Camcraft#4004: a dovetail cutter has a Corner radius that keeps its value and changes the drawing. Fails on main (expected failure there via `test.fail`), passes on PR #4009. Finds the label by itself: the row that changes from End mill to Ball nose |
| `intro-card.spec.ts` | not a test: only the intro and outro cards of the help movies (`tests/lib/movie.ts`), a quick look at their layout: `scripts/help-movie.sh v0.30.0 intro-card intro-card`. Runs only with `HELP_MOVIE=1` |
| `help-contour.spec.ts` | not a test: a captioned how-to video of making a contour toolpath, with a drawn cursor; `scripts/help-movie.sh` writes `out/help/contour-path.webm` (and `.mp4` with ffmpeg on the host). Runs only with `HELP_MOVIE=1` |
| `help-ops-2d-a.spec.ts`, `help-ops-2d-b.spec.ts` | not tests: the two "2D operations" help movies, seven operations each on `fixtures/ops-plate.obj` (made by `fixtures/gen_ops_plate.py`, one feature per operation), with a popup per operation: what it is for, what it is mainly used on, what it picks, which tool. The setup runs behind the intro card. Screen points for v0.30.0 in `lib/v030.ts`, not `coords.ts`. Runs only with `HELP_MOVIE=1` |
| `compare.spec.ts`, `calibrate.spec.ts` | not tests: capture for `compare-pr.sh`, and calibration shots (below); skipped unless `CAPTURE_DIR` / `CALIBRATE` is set |
| `contour.spec.ts` | manus 1: import `fixtures/first-part.obj`, fit stock, add a 6 mm end mill, outside contour on the bottom edge loop, generate; a baseline screenshot per step. manus 1b: Post, catch the `download`, and check the G-code ring is the part's outline offset by the tool radius, with no gouges and full depth |

The suite has two Playwright projects. `camcraft` (the default) is everything above. `solidcraft`
(`tests/solidcraft/`) runs only with `--project solidcraft`, against https://solidcraft.io/app or `SOLIDCRAFT_URL`:

| spec | what |
|---|---|
| `solidcraft/square-body.spec.ts` | manus ([script](docs/manus/solidcraft-square-body.md)): New design → Create Sketch on XY → 2-Point Rectangle, typed 50 × 50 → Finish Sketch → Extrude 50 → Home view; checks one closed body with 6 planar faces, bbox (−25, −25, 0)…(25, 25, 50) and 125 000 mm³. With `HELP_MOVIE=1` it records the help movie |

SolidCraft needs no coordinates: its browser API (`window.solidcraft`) names every button (`ui.handles`),
gives screen points for planes and sketch points (`ui.at`, `ui.sketchToScreen`) and reports the dialog,
sketch and bodies. The manus uses it only to find and check; every action is a real click or keystroke.

Coordinates for CamCraft live only in `tests/lib/coords.ts` (helpers in `tests/lib/camcraft.ts`, flows in `tests/lib/flows.ts`).
They are written in the v0.28.0 layout. Builds after 0.28 add a menu bar above the ribbon, so `open()` finds the
Browser pane tab (`tests/fixtures/browser-tab.png`) and `shift()` moves each point by what it measured: the ribbon
and pane contents by the full 24 px, the 3D scene by half (the viewport keeps it centred), and floating windows and
pane-bottom buttons not at all (`fixedOnScreen` / `inViewport` in `coords.ts`). Baselines and `toolLibrary.newTool`
follow main; on v0.28.0 the flows still run and manus 1b passes, but the screenshots differ and dovetail misses
"New tool…" (x 915 there).

### When CamCraft's layout moves

1. **See what broke.** `docker compose run --rm -e CALIBRATE=1 test npx playwright test calibrate` saves,
   before every click, a screenshot with a crosshair and the coordinate's `coords.ts` name, in the state it
   is clicked in: `tests/test-results/calibrate/<flow>/NN-<name>.png`. Leaf through; the first one off target
   is where to start. A failing spec's `test-results/*/test-failed-1.png` and trace say the same.
2. **Re-find the points with Claude and the MCP** (`docker compose up -d web mcp`). Ask, for example:
   *"Open http://localhost:8090/main/ with the Playwright MCP, walk the contour flow in `tests/lib/flows.ts`
   step by step with screenshots, and give me new coordinates for every point in `tests/lib/coords.ts` that
   no longer lands on its control. Change only coords.ts."* Fixtures for the file chooser are at
   `/tmp/.playwright-mcp/fixtures/` inside the MCP container. Prefer stable handles: filter lists to one row,
   scroll lists to an end, press Frame before clicking geometry.
3. **Re-run calibrate** and check the shots, then the specs.
4. **Refresh baselines** only once the flow is right again, and look at what changed before committing:
   `docker compose run --rm test npx playwright test --update-snapshots`, then `git diff --stat tests/*-snapshots`.
   Baselines carry the Playwright project in their name (`NN-camcraft-linux.png`); a file without it is never
   compared, and a run that says "A snapshot doesn't exist ..., writing actual" checked nothing (#14).
The MCP container sees `tests/fixtures/` at `/tmp/.playwright-mcp/fixtures/` (its only allowed upload
root besides the project path), and saves downloads such as `program.nc` in `/tmp/.playwright-mcp/`.

## Things found the hard way

- **The GPU is required.** CamCraft draws with wgpu. In Chromium in Docker:
  - SwiftShader WebGPU (`--use-webgpu-adapter=swiftshader`) starts at 60 fps but every screenshot
    and canvas readback is plain white;
  - SwiftShader WebGL2 makes CamCraft panic: `create_render_pipeline 'viewport3d-wide'`:
    *"The selected version doesn't support Features(NOPERSPECTIVE_QUALIFIER)"* (an upstream bug
    in the WebGL2 fallback);
  - so `/dev/dri` is passed in and Chromium runs WebGPU on Vulkan (Mesa, Intel Arc/UHD).
    `RENDER_GID`/`VIDEO_GID` in `.env` (copy `.env.example`) are the host's `render`/`video` group ids.
- The `test` container runs as `HOST_UID`/`HOST_GID` (from `.env`), so `tests/node_modules` and
  the reports stay owned by you. `tests/smoke.spec.ts` checks the status div reaches `running`,
  WebGPU is present, the canvas isn't one flat colour, and the console has no panics.
- **The build image copies CamCraft's CI** (the `wasm` job in `.github/workflows/release.yml`: clang-18/llvm-18,
  stable Rust, wasm32). `docker/wasm-job.snapshot.yml` is that job as copied (comments dropped); `build` prints a
  yellow WARNING with a diff when the ref it builds has a different job. Then bring `docker/build.Dockerfile`
  in line, run `scripts/update-wasm-snapshot.sh` and `docker compose build build`.
- egui draws everything on one `<canvas>`, so there is no DOM to select: clicks go by coordinates
  at a fixed 1440x900 viewport. Useful DOM hooks: `#camcraft-status[data-state]`
  (`running`/`refused`), console output, and the `<input type=file>` the app opens to import models.
- The catalog's EM-0600-4FL has 15 mm of flute under an 8 mm shank: on the 15 mm plate (17 mm
  below the fitted stock top) Post refuses with shank collisions, so the test sets the flute to 25 mm.
- The status bar text isn't in the console or the DOM; asserting on it means pixels.
- egui handles a key on its next frame: text typed straight after Tab lands in the old field
  (in SolidCraft, 50 Tab 50 became one 5050 mm side). Wait a couple of animation frames after a key.
- Host networking is used throughout (localhost only). Port 8080 is often taken; this uses 8090.
