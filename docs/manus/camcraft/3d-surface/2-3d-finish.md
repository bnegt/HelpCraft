# Manus 2: follow the surface, 3D Finish

After the roughing the bowl is a staircase of 1 mm levels, 0.5 mm off the surface. **3D Finish** runs a ball nose
over the surface itself, in passes close enough that the ridges between them (the *scallops* or *cusps*) stay
small. Where the surface is shallow, parallel rows do it well; where it is steep, near the rim, the rows would
be far apart on the slope, so CamCraft adds waterlines: level rings round the steep flank.

- Starts from: manus 1 (3D Pocket1 generated)
- Ends with: **3D Finish1**, generated with the default pattern, *Review · 6631 moves · 1 warning*
- Reference: CamCraft guide *3D milling operations › 3D Finish*, *Surface quality*

## Steps

| # | Do | Check |
|---|---|---|
| 1 | **3D › 3D Finish** | "operation 3D Finish1 created". **Tool** BN-0600 (picked by itself: a finish wants a ball nose), **Source** *Selection*, the tabs **Geometry · Heights · Passes · Feeds** |
| 2 | **Geometry**: **Click selects** *Faces*, click inside the bowl | *Curved face 1 of 'mould-insert'*, the gold outline on the rim. The same face as the 3D Pocket |
| 3 | **Heights**: leave them | The key at the top left: Clearance 50.00, Top 25.00, Bottom 0.00. Bottom is a floor only: the passes follow the surface and never get there |
| 4 | **Passes**: read it, change nothing | **Pattern** *Parallel*, **Direction angle** 0.0°, **Stepover** *scallop law* ✓ Auto, **Gap link** *Jump*, **Steep flanks** ● *Waterlines* ○ *Leave uncut*, **Fill openings** *model surface* ✓ Off, **Cusp height** 0.05 mm, **Chord tolerance** *a quarter of cusp height* ✓ Auto |
| 5 | **Generate**, and wait | About a minute; the page does not answer meanwhile. "generated 3D Finish1: 6631 moves (268 plunge(s) @ 300, 15 level(s), 256 arc(s)), 1 warning(s) - raster: 5844 ground samples refused - their plunge column from clearance crosses the solid; what hides there stands as rest, …" |
| 6 | Look at the paths | Rows across the bowl in X, over the dome and down into the ring round it; on the steep flank, level rings (the status line counts 15 levels). Nothing on the block top or the outer walls |
| 7 | Open **Review** | *Review · 6631 moves · 1 warning*: "scallop 0.092 mm over the 0.073 mm tolerance at move 5307 (surface quality - the post is not held)". The operation row reads *review*: it posts |
| 8 | **Close** | |

> **Popup · 3D Finish: Pattern**
> | | |
> |---|---|
> | **Parallel** | Straight rows at the **Direction angle**, lowered onto the surface. The default; best on shallow areas |
> | **Waterline** | Level rings at constant Z. Best on steep walls |
> | **Steep and shallow** | Waterlines where it is steep, rows where it is shallow, split at an angle |
> | **Scallop · Spiral · Radial · Contour** | Rings offset across the surface, a spiral or spokes from a centre, offsets of the boundary |
> | **Pencil · Corner** | Along concave corners only: the rest a bigger tool left |
> | **Project · Flat · Ramp · Morphed spiral · Geodesic · Blend · Parallel - multi** | For special shapes; 16 patterns in all |

> **Popup · Stepover from the cusp height**
> | | |
> |---|---|
> | **Cusp height** | How high the ridge between two passes may be. 0.05 mm by default |
> | **Scallop law** | With **Auto** on, CamCraft works out the stepover from the cusp height and the ball: about 1.1 mm for Ø6 and 0.05 |
> | **On a slope** | The rows are spaced in the plan; on a slope they are further apart along the surface, and the cusps grow. That is what **Steep flanks** fixes |

> **Popup · Steep flanks**
> | | |
> |---|---|
> | **Waterlines** | Facets steeper than 45° get level rings as well. One operation does it all |
> | **Leave uncut** | Rows only; the steep flank is left for a later Waterline. Here: 3695 moves in 9 s, with the warning "waterlines off: 1656 steep flank facet(s) (>45 deg) left uncut" |

## Things to know

- **Finish after roughing.** On the full block the 3D Finish is refused: the ball would plunge from clearance straight through
  solid stock. It must come after the 3D Pocket in the operation list, which is also the program order.
- **The ground-samples note** is not a fault. The rows run over the whole bounding box of the face, and outside the bowl the
  drop from clearance would land on the block top, which is not part of the pick. Those samples are skipped.
- **Do not pick the top as well.** Ctrl+click on the block top adds it to the finish, and the rows then run over the top and down the
  outer walls: *Post refused · 30569 moves · 6331 warnings*, "tool meets the part on rapid move 24001", "shank/holder … collides with
  the part". The finish is for the surface the roughing left; flat tops belong to a Face.
- **The scallop warning stays.** It names one spot near the rim where the cusp comes out at 0.092 mm against a 0.073 mm tolerance.
  It does not shrink with a tighter stepover (0.4 mm: still 0.091), nor with **Steep and shallow** (same warning), and **Scallop**
  (0.452 mm) and **Spiral** (2.737 mm) are worse here. It is a surface-quality note, not a crash: the operation reads *review* and
  posts. Look at the spot in **Simulate** before you accept it, or polish the rim by hand.
- **It is slow.** Each **Generate** takes about a minute in the browser on this 5200-triangle mesh; a 16 000-triangle version of the same
  bowl did not finish in 15 minutes. Keep meshes for 3D work only as fine as the surface needs.
