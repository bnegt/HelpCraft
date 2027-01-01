# Deep dive 19 · Bore

**Title** — CamCraft Deep Dive: Bore, every setting explained

**Runtime** — 3:03 (the recorded movie)

- [Movie](../../../help/deepdive-bore.mp4) · [Recording spec](../../../../tests/deepdive-bore.spec.ts) · narration: [`script.json`](../../../../tests/fixtures/voice/deepdive-bore/script.json) (Kokoro am_eric)

**Demo** — Use the [2D sample plate](../../../../tests/fixtures/ops-plate.obj), box stock fitted with zero margin on every side (120 × 80 × 20 mm) and the **EM-0600-4FL** flat end mill (Ø6). Bore finishes the wall of the M8 hole at X 40, Y −20 (Ø6.9, blind, floor at Z 6), after [Drill](18-drill.md). The settings were checked in CamCraft v0.34.0. Use the latest stable build for filming.

## 0:00 · A milled bore

**On screen.** Run the series intro. Click **Bore** in the ribbon's Drill group. Show the folding sections: **Tool**, **Geometry**, **Heights**, **Passes** and **Entry and exit**. Open **Tool**: **EM-0600-4FL · F 1200 · Flood**.

**Narration.** "Bore mills a hole to its finished size with an end mill: the tool circles the wall and works its way down. It's how you get an exact diameter without a boring bar for every size. I'll finish the M8 hole with a six millimeter end mill. The page has five sections: the tool, the holes, the heights, the passes, and the entry."

## 0:22 · Geometry

**On screen.** Open **Geometry**. Set **Source** to **ops-plate**, press **Apply**, then **Detect holes**: **1 · X 40.000 · Y −20.000 · Ø6.900 · entry 20.000 · floor 6.000**. Point to the note *a stepped hole is declined by name at generate — this ride wants one finished wall per hole*, and to **Pick holes**.

**Narration.** "As with Drill, Detect holes reads the holes from the model, so set Source to the model first. It finds the same hole: six point nine millimeters, from Z twenty down to Z six. Bore wants one finished wall per hole. A stepped hole is refused by name when you generate, so give each diameter its own operation."

## 0:45 · Heights

**On screen.** Open **Heights**. Show **Clearance Z** (Z 45), **R plane** (Top of model + 0 mm, Z 20), **Hop below clearance**, **Override the hole floors**, **Break-through** and **Stepdown** (5 mm).

**Narration.** "The heights work as in Drill: the clearance plane for travel, the R plane where the feed starts, here right at the top of the part, and the hole floor from the model unless you override it. Break-through is for through holes. Stepdown is the depth of each level."

## 1:02 · Passes: Rings or Helical

**On screen.** Open **Passes**. Show **Strategy** (Rings, level by level), **Pass starts at**, **Stock to leave** and **Tolerance** (0.01 mm). Generate with **Rings**: **21 moves, 3 plunges, 3 levels, 6 arcs, est 0:06**. Switch **Strategy** to **Helical** (a **Spring pass** option appears) and generate: **Failed**. Open **Issues** and hold on the message: *the helix in the 6.900 mm hole descends at 60.5 deg, steeper than 15 deg: set the stepdown (the helix pitch) to 0.757 mm or less, or use the Rings strategy.* In **Heights**, the field is now called **Helix pitch**. Set it to **0.75 mm** and generate: **49 moves, 0 plunges, 45 arcs, est 0:04**.

**Narration.** "Strategy is Rings or Helical. Rings cuts one level at a time: down five millimeters, around the wall, and down again. That's three levels and three plunges for this hole. Helical spirals down the wall in one continuous cut. But in a hole this small, a five millimeter pitch is far too steep, and CamCraft stops and says so: keep the helix under fifteen degrees, with a pitch of point seven five seven millimeters or less. Set the helix pitch to point seven five, and the helix works: no plunges, one smooth spiral, and a shorter cycle. Spring pass repeats the last pass to take out the spring of the tool. Stock to leave keeps material on the wall for a finishing pass."

**Informationboard.** Title **Rings or Helical**. Show the two results side by side: **Rings · 5 mm stepdown · 3 plunges · 21 moves · 0:06** and **Helical · 0.75 mm pitch · 0 plunges · 49 moves · 0:04**. Label the shared values **Ø6.9 wall** and **Floor at Z 6**. Hold about 8 seconds, including 2–3 seconds after the voice.

## 1:45 · Entry and exit

**On screen.** Open **Entry and exit**. Show the **Entry type** list (Plunge, Ramp, Helix), **Linking** (Level to level, Equal depth steps, Between levels, Between passes), **Plunge** with **Height above material** (2 mm), the **Entry feeds** (Ramp / helix / arc feed, Entry plunge feed, Lead-in feed), **Engagement**, and the **Start** and **Exit** points.

**Narration.** "Entry and exit decide how the tool gets into the hole: Plunge, Ramp, or Helix. Linking sets how it moves between levels and passes, and Equal depth steps spreads the depth evenly. The entry feeds slow the tool down while it enters, separately from the wall cut."

## 2:05 · Finish

**On screen.** A popup: when to change what (pilot, Rings, Helical, stock to leave). The movie does not simulate (see [Drill](18-drill.md)).

**Narration.** "Check the finished wall in simulation. Drill first, then Bore, and the hole comes out at its exact size."
