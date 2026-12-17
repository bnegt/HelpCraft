# Chapter 3: Finishing with a ball nose

**3D Finish** with its defaults: the Ø6 ball nose and the **Parallel** pattern. Rows side by side, each
following the surface up and down, with Waterlines where the surface is steep.

- Starts from: chapter 2
- Ends with: **3D Finish2**, BN-0600, Parallel, Bottom Z at the plate top

## When a ball nose, when a flat end mill

| | Ball nose (Parallel) | Flat end mill (Waterline + floor pocket) |
| --- | --- | --- |
| **Curved surfaces** (a mould, a dome, a fillet blend) | Yes: the ball touches the surface at any slope | No: a flat end mill leaves steps on a slope |
| **Flat floors** | Leaves scallops between rows; needs a small stepover to look flat | Flat in one pass |
| **Vertical walls** | Waterlines on the steep part (*Steep flanks: Waterlines*) | Waterline |

The Sample Plate has no curved surface, so the ball nose adds nothing here: chapter 2 is the finish for this
part. The chapter shows how Parallel is set up for a part that has them.

## The settings that matter

| Setting | Value | Why |
| --- | --- | --- |
| **Tool** | BN-0600, Ø6 ball nose | The default for a new 3D Finish here, and the only tool kind Parallel cuts with |
| **Pattern** | Parallel (default) | Rows at **Direction angle** 0° |
| **Stepover** | Auto (scallop law) | From the **Cusp height** (0.05 mm): about 1.1 mm for a Ø6 ball |
| **Steep flanks** | Waterlines (default) | Rows on a steep wall are far apart in Z; Waterlines cut it in levels instead |
| **Source** | sample-plate | |
| **Heights › Bottom Z** | Bottom of model + 8 mm | |

## Steps (the movie)

| # | Do | Check |
| --- | --- | --- |
| 1 | **3D › 3D Finish** | "operation 3D Finish2 created". **Tool** BN-0600, **Pattern** Parallel |
| 2 | **Source** › **sample-plate**; **Heights** › **Bottom Z › Offset** `8` | (= Z 8.0…) |
| 3 | **Generate** | About 9 s (cut from the movie). *OK · 5215 moves*, "22 level(s)": rows over the plate top and the boss top, Waterlines round the boss |
| 4 | **Passes** | Stepover *Auto, scallop law*; Steep flanks *Waterlines* |

Checked by the recorder:
- 3D Finish2: 3D Finish, BN-0600, source sample-plate, pattern parallel, bottom Z + 8; generated.
- The simulated stock after all four operations (`render_stock`): no gouge, nothing left over the part.

## Notes for the viewer

- The ball nose pass comes after the flat end mill finish in this program only to show it; on this part you
  would leave it out.
- For a part with curved faces, see the movie *Machining a 3D surface* (3D Pocket, 3D Finish, Deburr on a mould insert).
