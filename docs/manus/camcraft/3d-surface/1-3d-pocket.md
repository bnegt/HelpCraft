# Manus 1: rough it out, 3D Pocket

A 3D surface is finished with a small ball nose taking thin passes, and that only works when there is little
material left. **3D Pocket** gets it there first: it steps down level by level, clears what lies outside the
surface at each level, and leaves an even skin for the finish. Here it takes the bowl down to Z 14 in 1 mm levels
with a Ø6 bull nose, and leaves 0.5 mm.

- Starts from: an empty document (the first-cut series, manuses 1–3, explains the window, stock and tools)
- Ends with: `mould-insert` in a 100 × 70 × 25 stock, three tools, and **3D Pocket1**, generated, *Review · 5703 moves*
- Reference: CamCraft guide *3D milling operations › 3D Pocket*, *Tool selection and reach*

## Steps

| # | Do | Check |
|---|---|---|
| 1 | **Setup › New**, then **Setup › Model** (Ctrl+I) and pick `mould-insert.obj`. Press **F** | `mould-insert` under MODELS. A block with an oval bowl and a dome in it |
| 2 | **Setup › Stock**: set every **Fit margin** to 0, then **Fit to Models** | "stock fitted to models". **Size** 100 × 70 × 25, the stock is the part's own block |
| 3 | **Setup › Tools** → **Catalog**. Add **BB-0600-R1** (Bull nose), **BN-0600** (Ball nose) and **CM-0600-90** (Chamfer). **Close** | TOOLS: *BB-0600-R1 Ø6 bull nose*, *BN-0600 Ø6 ball nose*, *CM-0600-90 Ø6 chamfer mill*. Tool list reads *3 tools* |
| 4 | Tab **3D** → **3D Pocket**. Then **Frame** | "operation 3D Pocket1 created". **Tool** BN-0600, **Source** *Selection*, the tabs **Geometry · Heights · Passes · Lead in / Lead out · Feeds** |
| 5 | **Geometry**: **Click selects** *Faces*, click inside the bowl | "geometry selection updated for 3D Pocket1". One row: *Curved face 1 of 'mould-insert'*. A gold outline runs round the rim: the whole bowl, dome and steep flank, is one face |
| 6 | **Tool**: pick **BB-0600-R1** | The tool chip reads BB-0600-R1. A bull nose roughs: its flat bottom takes the load, its R1 corner lasts |
| 7 | **Heights › Bottom Z**: **From** *Bottom of model*, **Offset** 14 | (= Z 14.000). **Clearance Z** keeps *Top of stock* + 25 (= Z 50.000), **Top Z** *Top of model* + 0 (= Z 25.000) |
| 8 | **Heights › Levels › Stepdown**: 1 | 11 mm from Z 25 to Z 14 in 1 mm levels. **Hop below clearance** stays off |
| 9 | **Passes**: **Stepover** 2.5, **Stock to leave** 0.5, **Strategy** *Zigzag*. **Apply** | "parameters updated for 3D Pocket1". **Pass starts at** is greyed: *Not used with this strategy* |
| 10 | **Lead in / Lead out**: leave it | **Entry › Type** *Helix*, **Helix radius** 1.2 mm. **Linking**: Level to level *Same as entry*, Between levels *Clearance plane*, Between passes *Keep down* |
| 11 | **Generate** | About 2 s. "generated 3D Pocket1: 5703 moves (81 plunge(s) @ 1200, 10 level(s), 172 arc(s)), 0 warning(s) - entry: …". The page: *Review · 5703 moves*. Zigzag rows fill the bowl level by level; the dome stands up through the middle levels |
| 12 | Open **Review** and read the three entry notes | *a pass start inside the level has no room for the entry - ramp along the pass instead*; *a second dive at the pass start … is not proved clear at depth*; *the widened disc fits nowhere at this level - the helix stands down to a ramp along the first cut*. Each ends with a **fix:** |

> **Popup · 3D Pocket: Strategy**
> | | |
> |---|---|
> | **Zigzag** | Straight rows back and forth at each level. Quick to compute, easy to read. **Auto** gives the same here |
> | **Waterline** | Rings that follow the surface's outline at each level, from the outside in or the inside out (**Pass starts at**) |
> | **Offset rings** | Rings offset from the level's boundary. Here: 9591 moves, with notes |
> | **Adaptive** | A spiral that keeps the tool's engagement constant. Kind to the tool, long to compute. Here: 13 614 moves and a fallback warning |

> **Popup · Reach: what Bottom Z can be**
> | | |
> |---|---|
> | **Flute length** | BB-0600-R1 cuts 15 mm deep. Bottom Z at *Bottom of model* + 10 is refused: "Raise Bottom of Part Z above 10.000 mm" |
> | **Diameter** | A level narrower than the tool is skipped. With a Ø10 bull nose the levels stop at Z 17; the Ø6 reaches Z 14 |
> | **The model's lowest point** | Z 14.3 here. Bottom Z 14 takes the last level just under it; the 0.5 mm of stock to leave keeps the tool off the surface |

> **Popup · Stock to leave**
> | | |
> |---|---|
> | **What it does** | Every level stays this far from the surface, sideways and down |
> | **How much** | Enough for the finish to take a clean, even cut. 0.5 mm for a Ø6 ball nose |
> | **On the finish** | The 3D Finish leaves 0 and takes it off |

## Things to know

- **Pick the face, or there is nothing to cut.** Without a pick the 3D Pocket reads "nothing to cut: the model fills the pocket at
  every level": the whole block is part. The picked face says where the material is to go.
- **One click, one face.** CamCraft joins triangles into a face as long as the angle between neighbours stays small. A shallow
  rim (about 35°) would have joined the bowl to the flat top, and a separate straight wall would have been a face of its own that
  a one-click pick leaves out. This bowl steepens smoothly to its sharp rim, so one click takes all of it. With your own model:
  look at the gold outline after the click, and Ctrl+click the faces it missed.
- **The entry notes** are why the operation reads *Review*, not *OK*, with 0 warnings. The bowl starts below the stock top, so every
  level begins inside material: the helix (radius 1.2) does not fit everywhere and CamCraft ramps along the cut instead. That is
  safe with a bull nose at 1 mm levels. The fixes it names (a smaller helix radius, a pre-drilled start hole) matter in harder
  material or deeper levels. A **Ramp** entry gave more notes, not fewer.
- **Edits wait until Apply.** Type into a field and Tab out; the page changes only on **Apply** or **Generate**.
- **Machine** is left *not set* in this walk-through, and it still posts. Set it as in [first cut, manus 1](../first-cut/1-model-and-machine.md)
  for spindle limits and cutting data.
