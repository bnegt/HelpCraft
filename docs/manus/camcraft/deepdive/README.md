# CamCraft deep dives

One operation at a time, every setting on its page: what it changes when you change it, and when to
use it. Where a setting visibly changes the toolpath, the movie changes it and generates again.
The manus and the movie say the same things; the movie is recorded from the manus's script.

| # | Deep dive | Movie | Script |
|---|---|---|---|
| 1 | [Face](1-face.md) | `docs/help/deepdive-face.mp4` | `tests/deepdive-face.spec.ts` |
| 2 | 2D Contour | — | — |
| 3 | 2D Pocket | — | — |
| 6 | [2D Adaptive](6-adaptive.md), narrated | `docs/help/deepdive-adaptive.mp4` | `tests/deepdive-adaptive.spec.ts` |
| … | Slot, Trace, 2D Offset, Engrave, Chamfer, Circular, Thread, Trochoid, Undercut, V-Carve | | |

## The setting

- The 2D test plate (`tests/fixtures/ops-plate.obj`, 120 × 80 × 20 mm, one feature per operation), the stock
  fitted to it with a 1 mm margin (so there is something on top to face), and the five tools of the 2D operations movies (`setUp()` in `tests/lib/v030.ts`).
- CamCraft **v0.30.0**, the browser build.
- **The interface at 125 %** (Ctrl + =; Ctrl + − and Ctrl + 0 take it back). The Properties pane is then 370 px
  wide instead of 296, with larger text. In v0.30.0 the pane's width is fixed: dragging its edge does not
  resize it. The screen points for this scale are in `tests/lib/v030-ui125.ts`.

## How each deep dive is built

1. The operation: what it is for, what it picks, which tool.
2. The page from top to bottom, tab by tab, in CamCraft's own order: the top of the page, **Geometry**,
   **Heights**, **Passes** (and **Lead in / Lead out** where the operation has it), **Feeds**.
3. Per tab, a popup with every setting: **what it does**, then **When** to use it.
4. The settings that change the toolpath you can see are changed and generated again, each with what to look for.
5. A last popup: when to change what.

## Voiceover

Narrated deep dives use one voice: Kokoro's **`am_eric`**, made on this machine (the `kokoro-tts` container,
Kokoro-FastAPI on port 8880; nothing leaves the machine). The lines go in
`tests/fixtures/voice/<movie>/script.json`, one per beat; `scripts/voice-clips.cjs` makes the clips (am_eric
unless the file names another voice), the spec plays each with `d.say(id)`, and `scripts/help-movie.sh`
mixes them in. 2D Adaptive is the first: [6-adaptive.md](6-adaptive.md).

## Episodes 9–11 (v0.32.0)

Three standalone episodes recorded in CamCraft v0.32.0 on the [sample plate](../../../../tests/fixtures/ops-plate.obj). Each manus includes the narration, on-screen actions and a comparison Informationboard.

| Episode | Manus | Runtime | Private YouTube video |
|---|---|---:|---|
| 9 · 2D Chamfer | [9-chamfer.md](9-chamfer.md) | 2:08 | [Watch Chamfer](https://youtu.be/DxZTh2viCq4) |
| 10 · Circular | [10-circular.md](10-circular.md) | 2:18 | [Watch Circular](https://youtu.be/RVlGtD11Fa0) |
| 11 · Thread | [11-thread.md](11-thread.md) | 2:35 | [Watch Thread](https://youtu.be/6-W_jEZyjWg) |
| 18 · Drill | [18-drill.md](18-drill.md) | 2:39 | [youtu.be/p_90qSvMTwo](https://youtu.be/p_90qSvMTwo) (private, v0.34.0) |
| 19 · Bore | [19-bore.md](19-bore.md) | 3:03 | [youtu.be/mQRMj4k5mEs](https://youtu.be/mQRMj4k5mEs) (private, v0.34.0) |

Circular prepares the pilot hole used in Thread. Drill and Bore work on the same M8 hole: Drill makes it with the Ø6.8 tap drill, Bore finishes its wall with the Ø6 end mill. The videos require a YouTube account with access.

End episodes on the final result or a neutral closing card. Omit cards that promote the next episode.
