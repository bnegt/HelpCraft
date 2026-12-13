# Manus 3: break the edges, Deburr

A milled edge is sharp, and on a mould insert a sharp rim chips and cuts hands. **Deburr** runs a chamfer mill along
the part's convex edges and breaks each one with a small 45° chamfer. It finds the edges itself; you only say how
wide the break is and which edges to leave alone. Then the whole job is posted.

- Starts from: manus 2 (3D Pocket1 and 3D Finish1 generated)
- Ends with: **Deburr1**, *current*, *OK · 502 moves*, and `program.nc` with all three operations
- Reference: CamCraft guide *3D milling operations › Deburr*, *Posting and verification*

## Steps

| # | Do | Check |
|---|---|---|
| 1 | **3D › Deburr** | "operation Deburr1 created". **Tool** CM-0600-90 (picked by itself), **Source** *Stock*, the tabs **Geometry · Heights · Feeds** |
| 2 | **Geometry**: read it | *Whole stock contour (default) - picks bound the operation.* **Break mode** *Constant width*, **Break width** 0.5 mm, **Break profile** *Chamfer*, **Number of passes** 1, **Minimum edge angle** 40.0, **Holes › Skip round holes** off, **Excluded edges** *Exclude the picked edges*, **Unreachable edges** *Skip with note* |
| 3 | **Generate** as it is | "generated Deburr1: 7 moves (1 plunge(s) @ 300, …), 6 warning(s), 6 stop the post". The page: *Post refused · 7 moves · 6 warnings*: "move 1 cuts past the finish surface (stock-source deburr breaks into a part; use the part as source) - repeated on 4 more moves", "tool meets the part on rapid move 6". It ran round the stock outline, not the part's edges |
| 4 | **Source**: pick **mould-insert** | **Geometry** now reads *Whole of 'mould-insert' - the first pick replaces this.* |
| 5 | **Generate** | About 2 s. "generated Deburr1: 502 moves (101 plunge(s) @ 300, 51 level(s), 0 arc(s)), 0 warning(s) - deburr: 2560 convex edges bend less than 40 deg and were skipped - deburr: 4 edges climb steeper than the cone's flank and were skipped …". Deburr1 reads *current* ✓, the page *OK · 502 moves* |
| 6 | Look at the paths | A ring round the bowl's rim and a rectangle round the block's top edge. The four vertical corners of the block are not cut |
| 7 | **Close**. Tab **Post** → **Post** | "posted 3 op(s), 12876 lines in mm as program.nc (downloaded)". The **G-code - program** window opens |
| 8 | Read the start of the program | `O0001 (VMC 3-AXIS)`, `G21`, `(OPERATION: 3D Pocket1 - 3D POCKET - G54)`, `(T01 BB-0600-R1 - BULL-NOSE D6 R1)`, `T01 M6`, `G43 H01`, `S9500 M3`, `M8`, `G00 Z50.`, then the helix entry: `G03 … I0. J1.2 F1200.` stepping down from Z 26.25 to Z 24. Further down: `T02 M6` for 3D Finish1, `T03 M6` for Deburr1 |

> **Popup · Deburr: the settings**
> | | |
> |---|---|
> | **Break width** | How wide the chamfer is on each face, 0.5 mm. **Break mode** *Constant width* keeps it the same along the edge |
> | **Break profile** | *Chamfer* with a cone. A radius needs a corner-rounding tool |
> | **Minimum edge angle** | Edges whose faces meet at less than this are not edges to break: on a mesh, every triangle seam is a tiny "edge" |
> | **Excluded edges** | Pick edges that must stay sharp (a sealing edge, a datum) |
> | **Unreachable edges** | *Skip with note* leaves what the cone cannot reach and says so |

> **Popup · Source: Stock or the model**
> | | |
> |---|---|
> | **Stock** | Breaks the edges of the stock outline. Right only when the part *is* the stock outline, a sawn plate |
> | **The model** | Breaks the part's own edges, wherever they are, including the rim of a pocket |

## Things to know

- **2560 skipped edges** are the triangle seams of the mesh, all bending far less than 40°. Only the rim (the bowl's flank meets the top
  at about 60–70°) and the block's top edge (90°) pass. That is why a sharp rim matters in the model: a rounded rim has no
  edge to break.
- **4 edges skipped** are the block's vertical corners. A cone pointing down cannot chamfer a vertical edge: its flank would have to
  lie along it. Break those with a file, or in a second setup.
- **101 plunges** for one ring and one rectangle. In the program each piece of the rim is cut on its own: `G00` to Z 50, down to
  `Z24.667` at F300, one short segment at F1200, up to Z 50 again. Correct, but most of the time is spent in the air. The rim is
  made of mesh segments; on a CAD model with true curves the ring should be one pass.
- **Deviate** (tab **Simulate**) on this job did not finish within 5 minutes in the browser build, and the page does not answer
  while it runs. Run it in the desktop app, or save first.
- **The full job** in the posted program: `(T01 BB-0600-R1 - BULL-NOSE D6 R1)` roughs, `(T02 BN-0600 - BALL-NOSE D6 R3)` finishes,
  `(T03 CM-0600-90 - CHAMFER MILL D6)` deburrs at `S10000`. It ends `M9 M5 G91 G28 Z0 G28 X0 Y0 M30`. Check each `T… M6` against
  the tool table of the machine before you run it, and follow [first cut, manus 5](../first-cut/5-check-and-post.md) for the checks
  before the first cut.
