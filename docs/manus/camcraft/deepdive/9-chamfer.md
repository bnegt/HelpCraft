# Deep dive 9 · 2D Chamfer

**Title** — CamCraft Deep Dive: 2D Chamfer, every setting explained

**Runtime** — 2:11

**Demo** — Use the [2D sample plate](../../../../tests/fixtures/ops-plate.obj), box stock fitted with zero margin and the CM-1000-90 chamfer mill. The nominal top is Z 20 mm. These settings were checked in CamCraft v0.32.0. Use the latest stable build for filming.

## 0:00 · What Chamfer cuts

**On screen.** Run the series intro. Open the **2D** tab and click **Chamfer**. Frame the top edges and pocket rims.

**Narration.** “2D Chamfer breaks the sharp corner between two faces. I'll make a forty-five-degree chamfer on the sample plate and change its width so you can see exactly what moves.”

## 0:19 · Tool and source

**On screen.** Select **CM-1000-90**. Set **Source** to the model. Show the coolant, setup and status rows. Start with no individual edges picked.

**Narration.** “The tool is a ninety-degree chamfer mill. Each side of its cone gives us the forty-five-degree slope we want. Check the tool, coolant, setup and operation status before you generate. On this plate, using the model as the source gives us the eligible top edges. Use Edges mode to limit the cut to a specific edge or connected chain when only part of the model needs a chamfer.”

## 0:44 · Width, angle and tip offset

**On screen.** Open **Geometry**. Set **Chamfer width** to 0.8 mm, **Chamfer angle** to 45°, and **Tip offset** to 0.5 mm. Leave **Side** at **Auto** and **Tolerance** at its default 0.01 mm. Show the side choices.

**Narration.** “Width is measured across the top face, from the original edge to where the bevel begins. Angle is the slope of that new face. At forty-five degrees, point eight millimeters of width also gives point eight millimeters of depth. Tip offset shifts the part of the cone that does the cutting. The tool moves away from the edge and down, while the requested bevel stays the same. Auto infers the cutting side from the geometry. For a selected chain, check which side it chose before forcing Inside or Outside. Tolerance controls how closely the path follows the geometry.”

## 1:20 · Heights and comparison

**On screen.** Open **Heights**. Show **Clearance Z**, **Top Z** at the model top, and **Hop below clearance** with its optional retract height. Point to the derived corner or tool-tip Z readout. Generate at 0.8 mm, capture the same rim and camera for comparison, then change only **Chamfer width** to 0.4 mm and regenerate.

**Narration.** “Set Top Z to the plane of the edge, then check Clearance Z against the fixtures. Hop below clearance lets short moves use a lower retract plane where there's room. CamCraft derives the tool-tip Z from the width, the angle and the tip offset. Here's the point-eight-millimeter chamfer. Halve the width and generate again. The bevel is narrower and shallower, with the same tool, angle and top reference.”

**Informationboard.** Title **Change width, keep the angle**. Show two matched close-ups of the same rim after generation. Label them **0.8 mm wide / 0.8 mm bevel depth** and **0.4 mm wide / 0.4 mm bevel depth**. Add **45° in both examples**. Hold about 8 seconds, with 2–3 seconds after the last spoken phrase.

## 1:46 · Feeds and simulation

**On screen.** Show **Feed**, **Plunge feed**, **Climb milling**, and the tool's spindle and cutting data. Play a close-up of the pass and the link to the next rim.

**Narration.** “Feed controls the cut along the edge, and plunge feed controls the approach into the material. Check spindle speed and cutting direction for the cutter and material. In simulation, watch which side of the edge the cone runs on and how it clears the adjacent walls and fixtures. Then check the chamfer against the width on the drawing.”
