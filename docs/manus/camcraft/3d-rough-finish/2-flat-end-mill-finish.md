# Chapter 2: Finishing with a flat end mill

The plate is flat, so the finish is a flat end mill's job: one operation for the walls, one for the floor.
**3D Finish** with a flat end mill cuts **Waterline** only; the floor is a **3D Pocket**.

- Starts from: chapter 1, **3D Pocket1** generated (0.3 mm left on the boss wall and the floor)
- Ends with: **3D Finish1** (Waterline, Ø8, 0.5 mm stepdown) and **3D Pocket2** (Offset rings, Ø8, rest roughing, one level at Z 8)

## Why not Parallel with a flat end mill

CamCraft 0.32.0's rule for 3D Finish: "a ball cuts every pattern; a flat end mill or bull-nose cuts the
Waterline pattern only, at a stated stepdown". Pick the Ø8 end mill while the pattern is Parallel and CamCraft
refuses it and keeps the ball nose:

> 'EM-0800-4FL' is a flat end mill: the Parallel pattern of 3D Finish cuts with a ball-nose - pick the
> Waterline pattern and state its stepdown, or use a ball-nose

The same goes for a bull nose, and for the patterns Flat and Steep and shallow. Waterline with a flat end mill
and Stepdown on Auto is refused at Generate: "steps down by a stated amount - set the stepdown".

## The settings that matter

**3D Finish1, the walls**

| Setting | Value | Why |
| --- | --- | --- |
| **Passes › Pattern** | Waterline | A ring round every wall at each height: the only pattern a flat end mill cuts |
| **Stepdown** | Auto off, 0.5 mm | Required with a flat end mill. On a vertical wall a flat end mill leaves no cusp, so the stepdown is about the load, not the finish |
| **Tool** | EM-0800-4FL, Ø8 | Pick it after **Apply**: changing the Tool (or the Source) drops edits not yet applied |
| **Source** | sample-plate | |
| **Heights › Bottom Z** | Bottom of model + 8 mm (= Z 8) | Down to the plate top |

Waterline follows every wall of the model, the Ø12 bore too: it mills the bore from Z 22 down to Z 8,
0.5 mm at a time. With a flat end mill it cannot be kept out of it: Fill openings, Do not touch and the area
controls are all refused with a flat end mill in 0.32.0. Drill and bore the hole first if you prefer.

**3D Pocket2, the floor**

| Setting | Value | Why |
| --- | --- | --- |
| **Tool** | EM-0800-4FL, Ø8 | The same tool: no tool change |
| **Source** | sample-plate | |
| **Heights › Bottom Z** | Bottom of model + 8 mm | The floor |
| **Stepdown** | 14 mm | One level: from Z 22 straight to Z 8 |
| **Passes › Strategy** | Offset rings | Rings that follow the boss and the stock edge |
| **Stock to leave** | 0 (default) | The floor is finished |
| **Rest roughing** | On | Only what the operations ahead left: the last 0.3 mm |

## Steps (the movie)

| # | Do | Check |
| --- | --- | --- |
| 1 | **3D › 3D Finish** | "operation 3D Finish1 created". **Tool** BN-0600, **Pattern** Parallel |
| 2 | **Tool** › **EM-0800-4FL** | Refused, in a toast and in red in Properties: "links not updated: invalid parameters: 'EM-0800-4FL' is a flat end mill: the Parallel pattern of 3D Finish cuts with a ball-nose …". The Tool box shows EM-0800-4FL, but the operation keeps BN-0600 |
| 3 | **Passes** › **Pattern** › **Waterline** | Stepdown *Auto*, Fill openings, Cusp height, Chord tolerance |
| 4 | Untick **Stepdown › Auto** | 0.5 mm |
| 5 | **Apply**, then **Tool** › **EM-0800-4FL** | The tool is EM-0800-4FL, no refusal |
| 6 | **Source** › **sample-plate**; **Heights** › **Bottom Z › Offset** `8` | (= Z 8.0…) |
| 7 | **Generate** | About 13 s (cut from the movie). *OK · 25068 moves*, "28 level(s)": rings down the boss wall, and in the bore |
| 8 | **3D › 3D Pocket**; **Tool** › EM-0800-4FL; **Source** › sample-plate | 3D Pocket2 |
| 9 | **Heights**: **Bottom Z › Offset** `8`, **Stepdown** `14` | |
| 10 | **Passes** › **Strategy** › **Offset rings**; tick **Rest roughing** | |
| 11 | **Generate** | About a second. *OK · 575 moves*, "1 level(s)": rings at Z 8 round the boss and along the stock edge, only where 3D Pocket1 and 3D Finish1 left material |

Checked by the recorder:
- 3D Finish1: 3D Finish, EM-0800-4FL, source sample-plate, pattern waterline, stepdown 0.5, bottom Z + 8; generated.
- 3D Pocket2: 3D Pocket, EM-0800-4FL, source sample-plate, offset rings, rest roughing, stepdown 14, stock to leave 0, bottom Z + 8; generated.
- `add_operation` of a 3D Finish Parallel with EM-0800-4FL is refused with "flat end mill".
