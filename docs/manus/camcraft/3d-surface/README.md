# CamCraft: a 3D surface

Three operations for a part that is not made of flat floors and straight walls: **3D Pocket** roughs out
the shape, **3D Finish** follows the surface with a ball nose, and **Deburr** breaks the sharp edges with
a chamfer mill. Each manus starts where the previous one ended.

The part is a small mould insert (`tests/fixtures/mould-insert.obj`, made by `tests/fixtures/gen_mould_insert.py`):
a 100 × 70 × 25 mm block with an oval bowl, 80 × 50 mm at the rim. The bowl is one smooth surface,
shallow in the middle and steepening to about 60–70° at the rim, with a dome rising to Z 22 in the middle.
The lowest point, in the ring round the dome, is Z 14.3. The rim and the outer edges are sharp, for the Deburr.

| # | Manus | You end with | New ideas |
|---|---|---|---|
| 1 | [Rough it out: 3D Pocket](1-3d-pocket.md) | The model, stock and three tools; **3D Pocket1**, 10 levels of 1 mm, 0.5 mm left on the surface | Picking a curved face, Bottom Z from the model, reach, stock to leave, the entry notes |
| 2 | [Follow the surface: 3D Finish](2-3d-finish.md) | **3D Finish1**, Parallel rows with waterlines on the steep rim, Ø6 ball nose | Patterns, stepover from the cusp height, steep and shallow, why the finish comes after the roughing |
| 3 | [Break the edges: Deburr](3-deburr.md) | **Deburr1**, a 0.5 mm chamfer round the rim and the top edges, and `program.nc` for all three | Source stock vs model, edges it skips, the post |

## Popups

As in [the first cut](../first-cut/README.md): short "good to know" boxes, shown in a help movie as a
yellow-framed box beside the step (`Movie.popup()` in `tests/lib/movie.ts`).

## Conventions

- Lengths in mm, feeds in mm/min. Z up. The part's bottom sits on Z 0, so the block top is Z 25. The stock is
  fitted to the part with margin 0: no Face is needed, the top is already the finished top.
- **Bold** is a button, tab or field as CamCraft names it. "3D › 3D Pocket" means the 3D Pocket button on the 3D ribbon tab.
- Walked through in CamCraft **v0.30.0** (the browser build, 2026-12-10): every step, field name, status line and
  number in the Check columns is what that build showed. The first-cut series explains the window, stock, tools and
  heights; these manuses take that as known.
- The model is a mesh (2602 vertices, 5200 triangles). CamCraft groups triangles into faces by the angle between
  them, which is why the bowl is a single smooth surface: see *Things to know* in manus 1.
- Times are from the browser build on a desktop PC. 3D Finish takes about a minute per **Generate**, and the
  page does not answer while it runs.
