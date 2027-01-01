# Deep dive 18 · Drill

**Title** — CamCraft Deep Dive: Drill, every setting explained

**Runtime** — 2:39 (the recorded movie)

- [Movie](../../../help/deepdive-drill.mp4) · [Recording spec](../../../../tests/deepdive-drill.spec.ts) · narration: [`script.json`](../../../../tests/fixtures/voice/deepdive-drill/script.json) (Kokoro am_eric)

**Demo** — Use the [2D sample plate](../../../../tests/fixtures/ops-plate.obj), box stock fitted with zero margin on every side (120 × 80 × 20 mm) and the **DR-0680** drill (Ø6.8, the tap drill for M8) from the tool library. The hole is the M8 hole at X 40, Y −20: Ø6.9, blind, floor at Z 6. The settings were checked in CamCraft v0.34.0. Use the latest stable build for filming.

## 0:00 · Drilling from the model

**On screen.** Run the series intro. Open **Tools** and add **DR-0680** from the library (search "drill"; the Drills group lists 36 sizes). Click **Drill** in the ribbon's Drill group. The Properties pane shows the operation as four folding sections: **Tool**, **Geometry**, **Heights** and **Passes**.

**Narration.** "Drill makes holes with a canned cycle: the tool goes to each hole, feeds down and comes back up. I'll drill the M8 hole in the sample plate with a six point eight millimeter drill, the tap drill for M8. The page folds into four sections: the tool, the holes, the heights and the cycle."

## 0:20 · Tool

**On screen.** Open **Tool**. Choose **DR-0680** in the Tool list; the summary line changes to **DR-0680 · F 630 · Flood**. Show **Coolant**, **Feed** and the **Cutting data** block: tool material, flutes, spindle speed (6600 rpm) and surface speed. Point to the note that there is no suggestion until the workpiece material is stated.

**Narration.** "The tool list holds the tools in this document. Choose the drill, and the feed and spindle speed come from its cutting data: six hundred and thirty millimeters a minute at six thousand six hundred rpm. State the workpiece material on the Stock page, and CamCraft suggests the cutting data for you."

## 0:42 · Geometry: detect the holes

**On screen.** Open **Geometry**. Click **Detect holes** while **Source** is still **Stock**: the message says no drilled holes were found in the stock and that Source must be the model. Set **Source** to **ops-plate**, press **Apply**, and click **Detect holes** again. The list shows **1 · X 40.000 · Y −20.000 · Ø6.900 · entry 20.000 · floor 6.000** and **Deepest tip Z 6.000**. Show **Pick holes**, **Remove**, and the **Start** and **Exit** points.

**Narration.** "Geometry decides which holes get drilled. Detect holes reads them from the model, so Source has to be the model, not the stock. Now it finds the M8 hole: X forty, Y minus twenty, six point nine millimeters, from Z twenty down to a floor at Z six. It's a blind hole, so the drill tip stops at the floor. Pick holes adds or removes holes by clicking them, and Start and Exit set where the operation begins and ends."

## 1:10 · Heights

**On screen.** Open **Heights**. Show **Clearance Z** (Top of stock + 25 mm, Z 45), **R plane** (Top of model + 2 mm, Z 22) with its subtitle *feed starts here*, and **Levels**: **Hop below clearance**, **Override the hole floors**, **Break-through** (Default, 1 mm) and **Break-through from** (Full diameter).

**Narration.** "Clearance Z is where the drill travels between holes. The R plane is where the feed starts, two millimeters above the top. Give it a gap: an R plane that sits right on the hole top gets a review note. Override the hole floors drills to a depth you type instead of the model's floor. And Break-through is how far a drill goes past the bottom of a through hole, measured from the full diameter, so the drill point clears the material."

## 1:35 · Passes: the cycle and pecking

**On screen.** Open **Passes**. Open the **Cycle** list and hold on it: Auto, Spot, Drill, Peck, Tap (rigid), Bore, Back bore, Tap (floating holder), Ream, Fine bore, Deep peck, Spot to diameter, Tap (rigid, chip break). Close it on **Auto** (note: *Auto → Peck for this tool and a depth of 14.000*). Generate: **4 moves, 1 plunge at F 630, est 0:02**. Set **Peck depth** to **4 mm** and generate again: **10 moves, 4 plunges, est 0:02**. Show **Dwell at bottom**.

**Narration.** "Passes holds the cycle. Auto chooses one from the tool and the depth; here it picks Peck. The list also has spot drilling, tapping, reaming and boring cycles. With the automatic peck depth, this hole is drilled in one plunge. Set the peck depth to four millimeters, and the drill backs out every four millimeters to clear the chips: four plunges for the same hole. Dwell at bottom pauses at the floor, for a clean bottom or a spot drill."

**Informationboard.** Title **Same hole, more pecks**. Show the two results side by side: **Peck depth Auto · 1 plunge · 4 moves** and **Peck depth 4 mm · 4 plunges · 10 moves**. Label the shared values **Ø6.8 drill** and **Tip at Z 6**. Hold about 8 seconds, including 2–3 seconds after the voice.

## 2:00 · Before the thread

**On screen.** A popup: when to change what. The movie does not simulate: in the browser build, Simulate plays the moves over uncut stock and says so in a message.

**Narration.** "Check the plunges in simulation. This drilled hole is ready for the thread mill, or for a Bore operation that finishes its wall to size."
