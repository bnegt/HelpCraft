# Deep dive 1: Face

Every setting of the **Face** operation: what it changes, and when to use it.

- Starts from: the 2D test plate, stock fitted with a 1 mm margin (Z 21 on top of the part's Z 20), five tools, the **2D** ribbon tab (see the [README](README.md))
- Ends with: **Face1**, generated: the stock faced down to the part's top (Z 20) in two levels of 0.5 mm, 7 mm stepover, arc turns, a start point on the left corner, aluminium as the workpiece material
- Movie: `docs/help/deepdive-face.mp4` · Script: `tests/deepdive-face.spec.ts`
- Reference: CamCraft guide *2D milling operations › Face*

## What Face is

| | |
|---|---|
| **For** | Skimming the top of the stock flat at one height: usually the first operation, so every later depth starts from a clean, known surface |
| **Picks** | None needed: it faces the whole stock top. Picks on the Geometry tab bound it to a smaller area |
| **Tool** | A flat end mill or a bull-nose. The bigger it is, the fewer rows it takes |
| **Rather than** | A Pocket, when the whole top is to be cleared and not a region inside the part |

## The settings

### The top of the page

| Setting | What it does | When to use it |
|---|---|---|
| **Tool** | The cutter. Face takes a flat end mill or a bull-nose; any other tool is refused by name | The largest flat tool the machine can drive: fewer rows and a flatter face. Change the stepover with it |
| **Coolant** | Off, Flood, Mist, Air or Through tool: what the program turns on while this operation cuts | Flood for most metals, Air or Mist for plastics and wood, Off for a dry run |
| **Source** | What the operation works from: the Stock, or one of the models | Stock to face the raw block, which is what Face is for |
| **Setup** | The setup (work offset and stock) the operation belongs to | |
| **Status** | *never generated*, *OK · N moves*, or why it was refused | Generate again after every change |

### Geometry

| Setting | What it does | When to use it |
|---|---|---|
| **Click selects** | What a click in the viewport picks: Models, Faces, Edges or Vertices. Nothing picked: the whole stock top | Pick faces or a closed edge chain to face only part of the top |
| **Start point** | Where the first row begins: **Pick start**, then click near a corner. It snaps to a corner of the faced area; **Start X / Start Y** show it | To start in air, away from a clamp, or on the side the chips should go |
| **Exit point** | Where the tool leaves after the last row: **Pick exit**, the same way | To finish away from the part or a clamp, ready for the next tool |
| **Boundary › Containment** | How the tool meets a picked boundary: Inside (its edge touches from inside), Centre on, Outside, or *As the kind cuts*: Face's own rule, rows that overrun both ends | Inside to keep the whole tool within a picked area |
| **Inside boundary offset** | Moves the picked loop: + grows the area, − shrinks it | To face a little past, or short of, an edge |
| **Outside boundary offset** | Moves only the stock side of an open boundary: − pulls the passes in the air closer | To cut less air |
| **Offset corners** | Round arcs the corners of an offset area, Sharp keeps them square | |
| **Extend past open edges** | Carries the area past edges that have no material beyond them | To run fully off a part edge and leave no ridge |
| **Do not touch** (+ **Clearance**) | Faces or edges the whole tool, holder included, must keep clear of, by Clearance. Rows stop short of them; if a level cannot reach Cut Z clear of them, Face is refused by name | Clamps, a vice jaw, or a face that is already finished |

Picking works on the Geometry tab only. **Clear start** and **Clear exit** take a point away again.

### Heights

| Setting | What it does | When to use it |
|---|---|---|
| **Tilted plane (3+2)** | Faces on a tilted plane, for machines with indexed 4th and 5th axes | Off on a 3-axis mill |
| **Clearance Z** | The height for rapid moves above the work: 25 above the stock top by default | Raise it to clear clamps or a tall fixture |
| **Cut Z** | The height of the faced surface: where the rows cut. Default: the stock top + 0 | Below the stock top by what should come off |
| **From** (each height) | What a height is measured from: Fixed value, Top or Bottom of stock, Top or Bottom of model, Work offset, or Selection. The offset is added to it; (= Z …) shows the result | Top of stock to take a set amount off; Top of model to face down to the part |
| **Stage down to Cut Z** | Off: one pass at Cut Z. On: several levels, from Top Z down to Cut Z | When more must come off than the tool should take in one pass at its full width |
| **Top Z (first cut level)** | Where the first level cuts | The stock top, or just above it when the top is uneven |
| **Stepdown** | The depth of each level | Small for a full-width cut: well under the tool diameter, less in hard materials |

### Passes

| Setting | What it does | When to use it |
|---|---|---|
| **Stepover (Y spacing)** | The distance between rows, in mm, not a share of the tool. Default 3 | About 60–75 % of the tool diameter: 6–7.5 mm for a Ø10. 3 mm suits Ø4–5; smaller is a finer face |
| **Pass starts at** | Not used on Face: its rows run edge to edge, with no inside or outside order | |
| **Arc turns at row ends** | Rounds the turn between two rows into an arc. **Arc radius = half the row spacing** makes it a semicircle; clear it to set a smaller **Arc radius** | Machines that slow down at sharp corners run smoother and faster |
| **Holes** | What a row does where the faced area itself has a hole, such as a bore through a picked face: **Lift over** (stops a tool radius short, crosses at clearance), **Cut across air, lift over islands** (crosses at feed), **Cut straight through**. Pockets below the faced top do not count: on the test plate the rows run over them the same with every choice | Lift over is the safe choice; Cut across air saves time over an open bore |

### Feeds

| Setting | What it does | When to use it |
|---|---|---|
| **Feed** | How fast the tool moves along a row, mm/min. Default 1200 | From the cutting data below, or the tool maker's table |
| **Plunge feed** | How fast the tool moves down into the cut. Default 300 | Lower than Feed: straight down, the tool's centre has to cut |
| **Climb milling** | On: the tooth enters the material thick and leaves it thin, for a better finish. Off: conventional milling | On for a CNC machine; off for an older machine with backlash in its screws |
| **Cutting data › Workpiece material** | The document's material: every operation reads it | Set it once, and CamCraft suggests speeds |
| **Tool material**, **Flutes** | Carbide or HSS, and the number of cutting edges: they change the suggestion | |
| **Spindle speed** | The rpm written into the program for this operation | |
| **Suggested** + **Apply suggestion** | A cutting speed (Vc) and chip per tooth (fz) for this material and tool, turned into spindle speed and feed, capped by the machine's limits | Apply suggestion writes them into Feed and Spindle speed |

## Steps (the movie)

| # | Do | Check |
|---|---|---|
| 1 | **Ctrl + =** | The status bar: *UI scale: 125 %*. The Properties pane is wider, its text larger |
| 2 | **2D › Face** | "operation Face1 created". **Tool** EM-1000-4FL, **Coolant** Flood, **Source** Stock |
| 3 | Open **Coolant** to see the choices, close it again | Off · Flood · Mist · Air · Through tool |
| 4 | **Generate** | Rows 3 mm apart over the whole top at Z 21, the stock top: that only skims |
| 5 | **Geometry › Pick start**, then click the plate's left top corner; **Generate** | **Start point stated** ticked, the status bar names the snapped point, e.g. (−42.958, −40.000) on ops-plate. A marker on the corner; the rows begin there |
| 6 | **Heights › Cut Z › From** → **Top of model**, **Offset** 0 | (= Z 20.000): the stock comes down to the part's top. Not below it: a Cut Z under the part's top cuts into the part, and the post refuses (*N warning(s), N stop the post*) |
| 7 | Tick **Stage down to Cut Z**; **Stepdown** 0.5; **Generate** | **Top Z** seeds at Top of model + 1 (= Z 21, the stock top). Status line: *2 level(s)*, *0 warning(s)*: Z 20.5, Z 20 |
| 8 | **Passes › Stepover** 7; **Generate** | Fewer rows, each still overlapping the last |
| 9 | Tick **Arc turns at row ends**; **Generate** | Each turn between rows is a half circle |
| 10 | **Feeds › Workpiece material** → **Aluminium 6061** | **Suggested** Vc 425 m/min · fz 0.075 mm; **Spindle** 5800 → 13528 rpm, **Feed** 1200 → 4058 (no machine set, so no rpm cap) |

## When to change what

| | |
|---|---|
| **Every time** | Cut Z: how much comes off, never below the part's top (From Top of model, Offset 0). Stepover: 60–75 % of the tool |
| **Deeper than one pass** | Stage down to Cut Z, with a Stepdown the tool can take at full width |
| **Clamps or a vice** | Clearance Z above them; Do not touch on the jaws; a Start point away from them |
| **A bore in the faced area** | Holes: Lift over to be safe, Cut across air to save time |
| **A smoother run** | Arc turns at row ends |
| **Speeds** | Set the workpiece material once, then Apply suggestion |

## Refusals you may meet

- "staged facing needs a positive stepdown"
- "staged top below the finished height": Top Z under Cut Z
- "clearance plane not above the first cut level"
- "cannot face down to Cut Z … clear of protected 'Do not touch' …": a protected item leaves no room for a lower level
