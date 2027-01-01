# Manus: CamCraft and SolidCraft together

Two movies about a part that is designed in SolidCraft and machined in CamCraft. Both apps are on screen,
side by side, and have the same file open. They were asked for in GitHub issue 19 (HelpCraft): "Make a
side-by-side video of CamCraft and SolidCraft".

| # | Movie | Length | Manus |
| --- | --- | --- | --- |
| 1 | CamCraft and SolidCraft, side by side | about 1:20 | [1-side-by-side.md](1-side-by-side.md) |
| 2 | Quick Tips: Auto generate toolpath when SolidCraft saves | about 0:35 | [2-quick-tip-auto-regenerate.md](2-quick-tip-auto-regenerate.md) |

## What it rests on

- **Linked models** (CamCraft #2463). A model imported from a file stays linked to that file (the Browser's
  model menu has Unlink). CamCraft checks the file once a second while the project is open. When the file
  gets new contents, CamCraft imports it again under the same name, as one undo step. The operations on
  that model go **Stale**; nothing is regenerated, posted or saved by itself.
- **Regenerate toolpaths when a linked model changes** (CamCraft 0.32.0, #6721). An opt-in setting on
  Settings › **Tools and import**, off by default. With it on, the stale operations are regenerated right
  after the import. It never posts or saves.
- A `.sc` file from SolidCraft is imported as its final body ("the cached final body only"). CamCraft follows
  each picked face by the name SolidCraft gave it, and asks you to review the pick after a new import
  (**Mark reviewed**).
- Only the CamCraft **desktop** app watches files. The browser build cannot import a `.sc` file or watch it.

## The setup

- CamCraft 0.32.0 desktop (github.com/NeoTech/Camcraft/releases, `camcraft-0.32.0-linux-x86_64.tar.gz`)
  on the left half of a 2560 × 1440 screen.
- SolidCraft 0.61.0 desktop on the right half.
- The part, `tests/fixtures/split-part.sc`: a 100 × 60 × 20 mm block with a pocket 8 mm deep at the top.
  The pocket is `pocket_length` × `pocket_width`, 40 × 30 mm, two named parameters in SolidCraft.
- Both apps open the same copy of the file, `part.sc`.
- Before the movie starts (behind the intro card), CamCraft gets its stock, tool and operation over its
  MCP port:
  - stock fitted to the part with 2 mm on each side
  - a 6 mm 4-flute flat end mill (`EM-0600-4FL` from the catalog)
  - a 2D Pocket, `Pocket1`, made from the recognised pocket (`detect_pockets`)

Recorded with `scripts/split-movie.sh <movie>`: a fresh container (Xvfb, Mesa llvmpipe) with an empty HOME,
so both apps start with their default settings. `solidcraft-movies/split.py` plays each manus with real clicks
and keystrokes and checks each step over both apps' control ports. `solidcraft-movies/burn.py` adds the cards,
captions and the strip that names the apps.
