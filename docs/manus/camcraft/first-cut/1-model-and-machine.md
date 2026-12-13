# Manus 1: the job, model and machine

A new document, the part in it, and the machine that will cut it. No operation can be checked against a machine,
or posted, until the setup has one, so this comes first.

- Starts from: CamCraft open, an empty document
- Ends with: `first-part` in the viewport, the setup on a **VMC 3-axis** with the **Fanuc** post
- Reference: CamCraft guide *First run*, *Setups*; `examples/catalog/2d/first-part`

## Steps

| # | Do | Check |
|---|---|---|
| 1 | Start from an empty document: **Setup › New** (Ctrl+N) | The browser lists **SETUP** (Setups, WCS G54, Stock *not set*, Operations, Tool list, Fixtures, Machine *not set* ⚠, Post *Fanuc (built-in)*), **MODELS** and **TOOLS**. Its foot reads "Setup first: machine, stock and work zero, then the operations in program order." |
| 2 | Check the machine mode, the button at the far left of the tab row: **Milling** | The tabs read **Setup · 2D · 3D · Drill · Multi-axis · Simulate · Post** |
| 3 | **Setup › Model** (Ctrl+I) and pick `first-part.obj`. Press **F** to fit the view | `first-part` under MODELS. A plate with a raised island and four holes |
| 4 | Click **Setup › Stock** for a moment, only to read the part's size: "Models: 100.000 x 60.000 x 15.000 mm", X −50 … 50, Y −30 … 30, Z 0 … 15 | The part stands on Z 0, centred on X 0 Y 0 |
| 5 | Click the **Machine** row. Under **Machine file › Library**, open the list and pick **VMC 3-axis** | The page lists Kind *Milling*, Spindle *50 rpm - 12000 rpm · 7.5 kW*, Axes, *20 slots*, Coolant *Flood, Mist*. The row reads **VMC 3-AXIS**, the warning is gone, and Issues reads *No issues* |
| 6 | The **Post** row already reads *Fanuc (built-in)*. Leave it | The chips at the bottom right read **mm · G54 · Fanuc** |

> **Popup · What a setup holds**
> | | |
> |---|---|
> | **WCS** | The work zero: where the machine's X0 Y0 Z0 is on the stock. The post writes it as G54 … G59. Manus 2 |
> | **Stock** | The block you cut from. Manus 2 |
> | **Operations** | The cuts, in program order. Manus 4 |
> | **Tool list** | The tools this setup's operations use, in tool-change order. Manus 3 |
> | **Fixtures** | Vise, clamps, plates. The simulation checks the tool against them |
> | **Machine** | Travels, spindle range, tool changer, coolant. The program is checked against it before it posts |
> | **Post** | The translator from toolpath to G-code for one control: Fanuc, Haas, grblHAL, LinuxCNC … |
>
> A new document has one implicit setup. One setup = one way the part is held on one machine. Flip the part to cut
> the back, and that is setup 2 (**Setup › Setups**).

> **Popup · Machine modes**
> | | |
> |---|---|
> | **Milling** | The tool spins and moves; the part stands still. 2D, 3D, Drill and Multi-axis operations |
> | **Turning** | The part spins; a fixed insert cuts it. Turn and Drill operations |
> | **Mill-turning** | A lathe with live tooling: turning and milling on one machine |
> | **Plasma · Laser · Waterjet · Wire EDM · Sinker EDM** | Cutting without a spinning cutter, each with its own operations and tools |
>
> The ribbon shows only the operations the mounted machine can run.

## Things to know

- **A mesh has faces, edges and corners too.** CamCraft groups the triangles of an STL or OBJ into real faces
  (a flat face, a curved wall), so in manus 4 you pick them just as you would on a STEP model.
- **No machine, no check.** With *Machine: not set* CamCraft cannot judge travels or spindle speed. The row's warning
  mark and the Issues card say so.
- The machine file states facts (axis travel, spindle range). CamCraft checks against them, but it does not
  know your machine. Compare the numbers with the machine's manual once. **Library** also lists Tormach mills,
  a Fehlmann Picomax, a tilt-head 5-axis, a lathe and a mill-turn.
