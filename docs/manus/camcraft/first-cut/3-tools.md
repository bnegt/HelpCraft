# Manus 3: tools

The first cut is a Face, and a Face cuts with a flat end mill or a bull nose. This manus takes a Ø10 four-flute end mill
from the built-in catalog into the document, and checks that it reaches.

- Starts from: manus 2 (stock, material and work zero)
- Ends with: tool **T1 EM-1000-4FL** in the document
- Reference: CamCraft guide *Tools*, *Tool selection and reach*

## Steps

| # | Do | Check |
|---|---|---|
| 1 | **Setup › Tools** | The **Tool library** window opens on **Catalog**: "87 of 87 tools". On the left a rail of categories, on top **Document · My library · Catalog** and the filter |
| 2 | Click **Flat end mills** in the rail, or type `EM-1000` in **Filter by name, diameter or part number** | The row **EM-1000-4FL**: end mill, Ø 10 mm, flutes 22 mm, 4 flutes |
| 3 | **Add** on that row | "tool EM-1000-4FL added (T1)". It appears under TOOLS in the browser, and Tool list reads *1 tool* |
| 4 | **Document** | "1 of 1 tools": T 1, EM-1000-4FL. *Click a row to edit the tool* |
| 5 | Check the reach: the Face takes 5 mm off the top, and the flutes are 22 mm. Nothing to change. **Close** | |

> **Popup · Milling tools: which one for what**
> | | |
> |---|---|
> | **Flat end mill** | Flat bottom, sharp corner. Faces, pockets, contours, slots. The tool for the first cut |
> | **Bull nose** | A flat bottom with a corner radius. Like an end mill, but its corner lasts longer and leaves a small fillet. Good for roughing |
> | **Ball nose** | A round end. 3D surfaces and fillets; it leaves scallops on a flat floor |
> | **Chamfer mill** | A cone (V-bit). Chamfers, V-carving, engraving. A 90° tool cuts a 45° chamfer |
> | **Thread, T-slot, undercut** | Thread mills, and cutters with a head on a narrower neck for cuts under an overhang |
> | **Drills · Taps · Boring bars · Reamers** | Holes: straight down, threaded, bored to size, reamed to a fit |
>
> These are the categories of the rail on the left. An operation refuses a wrong tool by name: a Face cuts with a flat end mill
> or a bull nose; a V-Carve only with a chamfer mill.

> **Popup · Catalog, Document, My library**
> | | |
> |---|---|
> | **Catalog** | Built-in tools with part numbers and cutting data. You don't edit them here |
> | **Document** | The tools of this job, with their T numbers. **Add** copies a catalog tool here; edits change only this copy |
> | **My library** | Your own tools and tool stacks, kept between jobs |
>
> **New tool…** makes one from scratch; **Guided setup…** walks through it.

> **Popup · The numbers that matter**
> | | |
> |---|---|
> | **Ø mm** | The cut's width. An inside corner gets the tool's radius, never sharper |
> | **Flute mm** | How deep it can cut. Deeper than that, and the shank rubs the wall |
> | **Flutes** | Few (2–3) for soft, gummy material and deep slots; more (4+) for a higher feed and a finer finish |
> | **Gauge mm** | From the spindle gauge line to the tip: what the control's tool table holds |

## Things to know

- **Shortest tool that reaches.** Stiffness falls with the cube of the stick-out. Of two tools that reach, pick the shorter one.
- **Holder clearance.** The holder is wider than the tool. Where the tool goes deep, the holder can hit the part or a clamp
  before the tip does. The simulation checks shank and holder.
- The contour help movie (`docs/help/contour-path.mp4`) shows the opposite case: a 6 mm end mill with 15 mm flutes and a
  17 mm deep cut, where the flute length has to be raised before Post accepts it.
