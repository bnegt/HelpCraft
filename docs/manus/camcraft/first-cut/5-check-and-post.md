# Manus 5: check before you cut

Run the Face on the stock, compare what is left with the part, and write the program. Nothing goes to the machine until
this is clean.

- Starts from: manus 4 (Face1 current)
- Ends with: Deviate showing only the 5 mm shelf the next operation takes, and `program.nc`
- Reference: CamCraft guide *Posting and verification*, *Proving out*

## Steps

| # | Do | Check |
|---|---|---|
| 1 | Tab **Simulate** → **Simulate** | A playback bar over the viewport: **Pause · Stop · Previous op · Next op**, a slider, the speed (1x) and *Face1 · F 300 mm/min · 3.1/127.9 s*. The tool with its holder runs the rows |
| 2 | **Deviate** | "deviate: REST … (≈ 20 200 mm³, worst 5.00 mm at (−49.69, −29.69, z 15.00)); machine: within limits". The island top is on the part. What is left is the 5 mm shelf around it: (100 × 60 − 60 × 30) × 5 = 21 000 mm³, less the four holes |
| 3 | Look for gouges (cut into the part), shank or holder through material, rapids through stock | None. A flagged move is marked in the viewport, and the program will not post |
| 4 | Tab **Post** → **Post** | "posted 1 op(s), 61 lines in mm as program.nc". The **G-code - program** window shows it |
| 5 | Read the program | `O0001 (VMC 3-AXIS)`, `G21`, `(OPERATION: Face1 - FACE - G54)`, `T01 M6`, `G43 H01`, `S5800 M3`, `M8`; the first level at `Z-2.5`, the second at `Z-5.`; X runs −55 … 55 (the stock ±50 plus the tool radius), Y in steps of 6; it ends `M9 M5 G91 G28 Z0 G28 X0 Y0 M30` |

> **Popup · Paths, Simulate, Deviate**
> | | |
> |---|---|
> | **Paths** | The toolpath lines alone. Quick to check the shape and the order |
> | **Simulate** | Plays the program: removes material from the stock, and checks shank, holder, fixtures and rapids |
> | **Deviate** | Compares the machined stock with the part: material left (REST, stock above the part) and gouges (cut into it), with the worst spot |

> **Popup · Before the first cut on the machine**
> | | |
> |---|---|
> | **Work zero** | Touched off where manus 2 put it: X Y on the centre, Z on the stock top |
> | **Tool length** | T1 measured into the control's tool table (H01, the `G43 H01` line) |
> | **Air cut** | Run it first with Z raised, or single block with the feed override low |
> | **Clamping** | The vise jaws below Z 15 and out of the tool's way: the Face runs 5 mm past every stock edge |

## Things to know

- **In the browser** (the wasm build) Simulate plays the tool but leaves the stock uncut: the status line says *playback worker
  would not start: operation not supported on this platform*. Deviate still computes the result. The desktop app shows the
  material coming off.
- **Post downloads in the browser**: `program.nc` lands in the browser's download folder. The desktop app asks where to save.
- **A refused post says why, by name**, in the Issues card and on the operation row.
- **Stale after a change.** Change the stock, the tool or a height and the operation reads *stale*. Generate it again before Post.
