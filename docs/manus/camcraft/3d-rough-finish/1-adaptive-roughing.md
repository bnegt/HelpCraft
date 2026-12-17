# Chapter 1: Adaptive roughing per level

Rough the material round the boss down to the top of the plate, level by level, with the Adaptive strategy
of **3D Pocket**. First the error from the question, then its fix.

- Starts from: the setup in [0-setup.md](0-setup.md): the model **sample-plate**, stock 80 × 50 × 22 mm, three tools
- Ends with: **3D Pocket1**, Ø12 end mill, Adaptive, levels Z 18, 14, 10 and 8.3, 0.3 mm left for finishing

## The error: "the model fills the pocket at every level"

A new 3D Pocket starts with **Source: Stock**. The source is what the operation keeps: with the stock as its
"part", every level of the stock is full of part, and there is nothing to take away. Generate answers:

> nothing to machine: nothing to cut: the model fills the pocket at every level

It says so with every strategy. The fix is **Source: sample-plate**, the model. (CamCraft names the model after
its file: sample-plate.sc becomes **sample-plate**.)

## The settings that matter

| Setting | Value | Why |
| --- | --- | --- |
| **Tool** | EM-1200-2FL, Ø12 | Stays out of the Ø12 bore (Ø11.4 with the stock to leave). Its 25 mm flutes reach Z 8 from Z 22 |
| **Source** | sample-plate | The part to leave. Stock gives the error above |
| **Passes › Strategy** | Adaptive | Constant engagement: each pass takes at most the *Optimal load* of the tool's width. Stepover is not used: Adaptive spaces its passes by Optimal load × diameter |
| **Optimal load (% of D)** | 30 % | The width of cut, 3.6 mm for the Ø12. The default 14.64 % falls back to Offset rings on this part (below) |
| **Stock to leave** | 0.3 mm | On walls and floor, for chapter 2 |
| **Method** | Spiral (default) | Trochoidal took 12 minutes to plan on this part |
| **Heights › Bottom Z** | Bottom of model + 8 mm (= Z 8) | The top of the plate: the rough clears round the boss, not the plate itself |
| **Top Z** | Top of model + 0 (default, = Z 22) | The stock top is the part top here |
| **Stepdown** | 4 mm | One level every 4 mm: Z 18, 14, 10, and the last level at Z 8.3 (8 + the stock to leave) |

## What CamCraft really does for "adaptive" on this part

CamCraft plans each level with an HSM (high-speed machining) plan that holds the load. Where it cannot, it does
not cut an overload: it cuts that level, or that area, with **Offset rings** instead, and says so in the notes
and as a warning ("Adaptive fell back to Offset rings on 1 area from move 2: the notes name each one and why").

On the Sample Plate the level is the plate's whole top round the boss, entered from the air at the stock edge.
Where the fronts that come in from the air meet the boss, the cut gets wider than the load. Tried in 0.32.0:

| Tool | Optimal load | Result |
| --- | --- | --- |
| Ø8 | 14.64 % (default), 20 %, 25 % | Offset rings on every level: "the HSM plan cut from the air would cut 32.1% of D at (56.41, 20.16), over the 20.0% optimal load by 60%" |
| Ø8 | 35 % | Offset rings on every level: "the HSM plan would reach 10 passes a level by retract hops (over 8)" |
| Ø8 | 50 % | Adaptive on most levels, but it also roughs the Ø12 bore: "worst planned load 79.8% of D" there |
| Ø12 | 14.64 %, 25 % | Offset rings on every level ("would cut 27.1% of D … over the 25.0% optimal load by 9%") |
| **Ø12** | **30 %** | **Adaptive on every level**; only one area at the bottom, where the plan "crosses itself" outside the stock, falls back to Offset rings |

So: pick a load that covers the cut in from the air (the notes give the number: "the air plan reads at most
31.2% of D"), and a tool that stays out of holes you will drill or bore anyway.

## Steps (the movie)

| # | Do | Check |
| --- | --- | --- |
| 1 | Look at the part | The model **sample-plate**, the stock box round it, three tools under Project tools |
| 2 | **3D › 3D Pocket** | "operation 3D Pocket1 created". **Tool** EM-1200-2FL, **Source** Stock |
| 3 | **Generate** | Properties: *Failed - see Issues*. Issues: "3D Pocket1 failed: … nothing to cut: the model fills the pocket at every level" |
| 4 | **Source** › **sample-plate** | The Heights box in the view: Top 22, Bottom 0 |
| 5 | **Passes** › **Strategy** › **Adaptive** | Stepover goes away; **Optimal load (% of D)** 14.64 % and **Method** Spiral appear |
| 6 | **Optimal load** `30`, Enter | 30.0 % |
| 7 | **Stock to leave** `0.3`, Enter | 0.3 mm |
| 8 | **Heights** › **Bottom Z › Offset** `8`, Enter | (= Z 8.0…), the red Bottom plane at the plate top |
| 9 | **Stepdown** `4`, Enter | 4.0 mm |
| 10 | **Generate** | About 38 s (cut from the movie). Status *Review · 13861 moves · 1 warning*. Spirals and open fronts round the boss on each level |
| 11 | Click the status line | The notes: "warning: Adaptive fell back to Offset rings on 1 area from move 2 …" |

Checked by the recorder:
- CamCraft's log: the first Generate is refused with "the model fills the pocket at every level".
- 3D Pocket1: 3D Pocket, EM-1200-2FL, source sample-plate, strategy adaptive, optimal load 0.3, stock to leave 0.3, stepdown 4, bottom Z bottom of model + 8; generated.
- Its notes (`verify`): adaptive levels (an "arc output" line per level) and at most one area that fell back to Offset rings.
