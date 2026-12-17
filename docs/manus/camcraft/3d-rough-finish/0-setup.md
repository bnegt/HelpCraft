# Manus: CamCraft 3D roughing and finishing (the help movie)

The steps-and-checks manus of the recorded help movie (the narrated video script is [README.md](README.md)). One movie in three chapters about the 3D operations on a part that is mostly flat: roughing it level by
level with **Adaptive**, finishing it with a **flat end mill**, and finishing it with a **ball nose**.
Asked for in GitHub issue 21 (HelpCraft):

> Can you do a video on how to do 3D adaptive roughing per level, and how to make 3D finish cuts with a flat
> end mill? I use the 'Sample plate' model that comes with SolidCraft. I attempt to use 3D Pocket for
> roughing, but it errors out saying the model fills the pocket at every level. Also, the part is flat: how
> do I use a flat end mill for finishing strategies like Parallel? The finishing strategies seem to limit me
> to ball or bull nose end mills.

| # | Chapter | Manus | Answers |
| --- | --- | --- | --- |
| 1 | Adaptive roughing per level | [1-adaptive-roughing.md](1-adaptive-roughing.md) | "the model fills the pocket at every level": Source must be the model, not the Stock |
| 2 | Finishing with a flat end mill | [2-flat-end-mill-finish.md](2-flat-end-mill-finish.md) | Parallel needs a ball nose; a flat end mill finishes with Waterline (walls) and a 3D Pocket (floor) |
| 3 | Finishing with a ball nose | [3-ball-nose-finish.md](3-ball-nose-finish.md) | Parallel with a ball nose, and why this flat part does not need it |

- Help movie: `docs/help/3d-rough-finish.mp4`
- Record: `scripts/plate3d-movie.sh` (plays `solidcraft-movies/plate3d.py`, burns with `solidcraft-movies/burn.py`)

## The part

SolidCraft 0.66.0, Start page › Samples › **Sample Plate**, saved as `tests/fixtures/sample-plate.sc`.
CamCraft names the model after the file: **sample-plate** (not "Sample Plate").

- A plate 80 × 50 × 8 mm (Z 0 to 8) with rounded vertical corners.
- A boss Ø24 mm from Z 8 to Z 22 at (40, 25), with a Ø12 bore through it.
- Two Ø8 holes through the plate at (12, 25) and (68, 25).
- No curved top surfaces: every face is flat or a vertical wall.

## The setup

- CamCraft 0.32.0 desktop (github.com/NeoTech/Camcraft/releases, `camcraft-0.32.0-linux-x86_64.tar.gz`),
  full screen at 1920 × 1080, opening `sample-plate.sc` (a SolidCraft design is imported as its final body).
- Before the movie starts (behind the intro card), over CamCraft's MCP port:
  - stock fitted to the part with 0 mm on every side: 80 × 50 × 22 mm, the part's box. The top of the stock
    is the top of the boss, so no Face is needed (see *Stock above the part* below)
  - three tools from the catalog: `EM-1200-2FL` (Ø12 flat end mill, 25 mm flutes), `EM-0800-4FL` (Ø8 flat
    end mill, 20 mm flutes), `BN-0600` (Ø6 ball nose, 15 mm flutes)
  - the **3D** ribbon tab, the view zoomed in three wheel steps. The Issues panel opens at the first (failing) Generate
- Everything after that is done in the window with real clicks and keys. CamCraft is not called while the
  movie plays (each MCP call shows a toast in the window); the recorder reads CamCraft's log to know when a
  Generate has finished, and checks everything over the MCP port behind the outro card.
- Waits longer than a few seconds while CamCraft plans a toolpath are cut from the movie: Adaptive about 38 s, the Waterline about 13 s, the ball nose Parallel about 9 s (on the recording machine, llvmpipe).

## Stock above the part

The movie's stock is the part's box. With stock above the part (`fit_stock` with a top margin, or a sawn
blank), face it first: **2D › Face**, **Heights › Cut Z › From: Top of model**, **Offset 0**. Face's default
Cut Z is the stock top, which removes nothing. Without the Face, the 3D Finish and the floor 3D Pocket warn
"Top below stock: the operation's top Z22.000 is below the stock top …". The Face must come before the
3D Pocket on the stock source of chapter 1, or that error changes to "nothing left to cut - the operations
ahead in the program already machined this area".

## The tools, and why these

| Tool | Used for | Why |
| --- | --- | --- |
| Ø12 flat end mill, 25 mm flutes | Adaptive roughing | Too big for the Ø12 bore (Ø11.4 with 0.3 mm left), so it stays out of it. Reaches Z 8 from Z 22 (14 mm) on its flutes |
| Ø8 flat end mill, 20 mm flutes | Waterline walls, floor | Reaches 14 mm down. A Ø6 end mill with 15 mm flutes (`EM-0600-4FL`) is refused by the shank-clearance check once the bottom is more than 15 mm under the stock top ("Raise Bottom of Part Z … or use a longer-reaching tool") |
| Ø6 ball nose | Parallel | The only tool kind 3D Finish Parallel cuts with |

## CamCraft bugs and limits met while making this (0.32.0)

- **Adaptive falls back to Offset rings on this part** unless the load is high enough for the cut in from
  the air: with the Ø8 end mill at the default 14.64 %, 20 %, 25 % or 35 %, and with the Ø12 at 14.64 % or
  25 %, every level was cut by Offset rings ("the HSM plan cut from the air would cut 32.5% of D at …, over
  the 25.0% optimal load by 30% - Offset rings cut the level at Z 22.000 instead"; at 35 % "would reach 10
  passes a level by retract hops (over 8)"). The Ø12 at 30 % holds it: Adaptive on every level but one area.
- **Method Trochoidal** took 12 minutes to plan one Adaptive 3D Pocket on this part (Ø8, 2 mm stepdown, llvmpipe).
- **Flat end mill + 3D Finish**: only Waterline. Parallel, Flat and Steep and shallow are refused ("the Flat
  pattern of 3D Finish cuts with a ball-nose"): the pattern named *Flat* refuses a flat end mill. The rule
  (`finish3d_tool.rs`): "a ball cuts every pattern; a flat end mill or bull-nose cuts the Waterline pattern
  only, at a stated stepdown". So a bull nose is limited the same way.
- **Waterline with a flat end mill cannot be fenced in**: Fill openings, Do not touch and the area controls
  are all refused ("cannot run yet with 'Fill openings'", "… beside 'Do not touch' items", "… inside area
  controls"). It follows every wall of the model, the Ø12 bore included.
- **Changing the Tool or the Source drops edits not yet applied**: pick Waterline, untick Stepdown Auto, then
  change the tool, and the pattern is back to Parallel with no word. Click **Apply** first.
- After that refusal the **Tool** box still shows the refused end mill while the operation keeps the ball nose.
- `list_operation_types` lists `max_engagement` for 3D Pocket, but `add_operation` refuses it as an unknown field.
