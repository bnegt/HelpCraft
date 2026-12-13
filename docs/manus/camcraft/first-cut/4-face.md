# Manus 4: the first cut, Face

The first operation of almost every milling job. **Face** skims the stock top flat, so every later depth is
measured from a known, clean surface. Here it takes the top 5 mm off the 20 mm block in two levels of 2.5 mm,
down to the top of the part's island at Z 15.

- Starts from: manus 3 (T1 EM-1000-4FL in the document)
- Ends with: **Face1**, generated, *current*, *OK · 44 moves*
- Reference: CamCraft guide *2D milling operations › Face*, *Operations › What a click picks*

## Steps

| # | Do | Check |
|---|---|---|
| 1 | Tab **2D** → **Face** (first in the Create group) | "operation Face1 created". **Face1** under Operations reads *never*. The page shows **Tool** EM-1000-4FL (the only tool that fits), **Coolant** Flood, **Source** Stock, and the tabs **Geometry · Heights · Passes · Feeds** |
| 2 | **Geometry**: leave it as it is | *Picking on - clicks edit the selection*. **Click selects:** Models · Faces · Edges · Vertices. *Whole stock contour (default) - picks bound the operation.* **Start point** and **Exit point** have their own **Pick** |
| 3 | **Heights › Clearance Z**: keep **From** *Top of stock*, **Offset** 25 | (= Z 45.000) |
| 4 | **Heights › Cut Z**: set **From** to **Top of model**, **Offset** 0 | (= Z 15.000). The heights key at the top left of the viewport follows |
| 5 | **Heights › Levels**: tick **Stage down to Cut Z**. Set **Top Z (first cut level)** to **From** *Top of stock*, **Offset** 0, and **Stepdown** to 2.5 | Top (= Z 20.000). Two levels: Z 17.5 and Z 15. A Ø10 tool in aluminium should not take 5 mm in one pass at full width |
| 6 | **Passes › Stepover (Y spacing)**: 6 | 60 % of the tool. *Pass starts at* is greyed: Face rows run edge to edge |
| 7 | **Feeds**: Feed 1200, Plunge feed 300, **Climb milling** on. Under **Cutting data**, with the material from manus 2, CamCraft suggests Vc 425 m/min · fz 0.075 mm, capped by the machine's 12000 rpm. **Apply suggestion** if you want it | |
| 8 | **Generate** | Status line: "generated Face1: 44 moves (2 plunge(s) @ 300, 2 level(s), 0 arc(s)), 0 warning(s)". Face1 reads *current* ✓, the page *OK · 44 moves*. The rows: green feed, cyan direction arrows |

> **Popup · The tabs of an operation**
> | | |
> |---|---|
> | **Geometry** | What to cut: picks in the viewport, the start and exit point, boundaries |
> | **Heights** | Clearance, top, cut / bottom, and what each is measured from |
> | **Passes** | Stepover, stepdown, stock to leave and the operation's own strategy |
> | **Lead in / Lead out** | How the tool enters, links between cuts and leaves (Contour, Pocket …; Face has none) |
> | **Feeds** | Feed, plunge feed, climb or conventional, spindle speed, cutting data |
>
> Edits wait until **Apply** or **Generate**. Both are one undo step (Ctrl+Z).

> **Popup · What a click picks (Click selects)**
> | | |
> |---|---|
> | **Models** | The whole part: the operation works from everything the model has |
> | **Faces** | One face: a whole flat face or a whole curved wall, never a single triangle. (Newer builds: double-click adds the tangent faces, a fillet and the walls it blends) |
> | **Edges** | A real edge, where two faces meet at a crease. Shift+click takes the whole loop, Alt+click one segment |
> | **Vertices** | A corner, where edges meet. For a start point or a work zero |
>
> Ctrl+click adds to the pick. Only what you can see is picked: turn the view to reach a face behind the part.
> Face needs no picks. Picked faces bound it to a smaller area.

> **Popup · Heights: From what?**
> | | |
> |---|---|
> | **Top of stock** | The top of the block, here Z 20. Clearance and the first level |
> | **Top of model** | The top of the part, here Z 15. "Top of model + 0" follows the part if the stock changes |
> | **Bottom of stock · Bottom of model** | For cuts that go through: a contour around the part, a through hole |
> | **Work offset** | The G54 zero, here the stock top |
> | **Selection** | The height of what you picked: the floor of a pocket, the top of a boss |
> | **Fixed value** | An absolute Z |
>
> Each height is **From** one of these plus an **Offset**, and the page shows where it lands: (= Z …).

## Things to know

- **Why Face first.** A sawn block is neither flat nor to size. After the Face, the top is flat and at a known Z, and every
  later depth (pocket floor, drill depth) is measured from it.
- **Top Z is where the material starts, not the first depth.** Set **Top Z** to the stock top and let **Stepdown** make the
  levels. With Top Z at *Top of model + 2.5*, the Face reads *review* with the note "Top below stock: the operation's top
  Z17.500 is below the stock top Z20.000 … approach rapids may enter uncut stock".
- **Stepover under the diameter.** 6 mm with a Ø10 tool overlaps the rows by 4 mm, so no ridge is left between them.
- **The state words** on an operation row: *never* (not generated) · *current* (up to date) · *stale* (something it depends on
  changed: generate again) · *review* (generated, with a note to read) · *refused* (the post refuses it) · *blocked*.
- Next in the real job: a **2D Pocket** around the island and the **Drill** for the four holes (CamCraft's
  `first-part` example), and a contour around the outside (the [contour help movie](../../../help/contour-path.mp4)).
