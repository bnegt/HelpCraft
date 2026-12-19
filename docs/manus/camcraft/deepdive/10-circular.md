# Deep dive 10 · Circular

**Title** — CamCraft Deep Dive: Circular, every setting explained

**Runtime** — 2:21

**Demo** — Use the [2D sample plate](../../../../tests/fixtures/ops-plate.obj), box stock fitted with zero margin and the EM-0600-4FL flat end mill. Prepare the hole at X 40, Y −20 for the [Thread episode](11-thread.md). The settings were checked in CamCraft v0.32.0. Use the latest stable build for filming.

## 0:00 · A pocket from a circle

**On screen.** Run the series intro. In **2D**, click **Circular** and zoom to the round feature. Show the box stock in simulation briefly so the viewer can distinguish the model rim from stock that still needs to be removed.

**Narration.** “Circular mills a round pocket from a center and a radius. I'll use a six-millimeter flat end mill to open the pilot hole for the Thread episode. The cutter needs room to orbit inside the finished diameter and enough reach for the floor.”

## 0:22 · Geometry

**On screen.** Select **EM-0600-4FL** and review **Source**, **Coolant**, **Setup** and **Status**. In **Geometry**, show the round model rim and enter **Center X** 40, **Center Y** −20 and **Radius** 3.4 mm. Leave **Vault - dome floor** off.

**Narration.** “Pick a round rim to read its center and diameter from the model. Clear the pick to type the values yourself. This example uses X forty, Y minus twenty and a radius of three point four. That gives a six point eight millimeter cut. The model's rim is six point nine millimeters because this sample mesh leaves room between the nominal cut and its faceted wall. Keep the floor flat for this pilot. Vault changes the floor to a curved profile.”

## 0:51 · Heights and passes

**On screen.** Set **Top Z** to **Top of model**, Z 20. Set **Bottom Z** from the same reference with a −14 mm offset, giving Z 6. Show **Clearance Z**, the **Hop below clearance** option and the indexed orientation control if available. Set **Stepdown** to 5 mm. In **Passes**, leave **Pass starts at** on **Auto**, **Stock to leave** at 0 and **Stepover** at the default 3 mm.

**Narration.** “The tool enters at Z twenty and the flat floor is at Z six, fourteen millimeters below. Check how each height is referenced. Clearance Z needs room above the fixtures. Hop below clearance gives nearby links a lower retract plane when the route is clear. Stepdown controls the vertical cut. Stepover controls the spacing between rings on wider pockets. Stock to leave keeps material at the wall. Inside starts from the innermost ring. Auto and Outside begin at the outermost ring. The first ring can engage the full width of the cutter in solid stock.”

## 1:27 · Entry, links and the stepdown comparison

**On screen.** Open **Lead in / Lead out**. Choose **Helix** and set its radius to 0.25 mm. Show the entry type list, helix pitch and direction, then the level-to-level entry, Equal depth steps and the two linking planes. Scroll to the optional Plunge, Entry feeds and Engagement controls. Generate, isolate the path, then set **Stepdown** to 3 mm and generate again. Keep the camera, diameter and bottom reference fixed. Retain the verified Circular operation in the project for Thread.

**Narration.** “A helix lowers the tool as it circles. The tool is already close to the size of the hole, so there's very little room for that entry radius. Check the entry on the next level and whether the tool lifts between levels or passes. Equal depth steps spreads the cut evenly within the stepdown limit. Use the entry feeds to control the approach separately from the wall cut. Now reduce the stepdown from five millimeters to three. The cut is divided into more levels. The diameter and floor stay the same.”

**Detail shots.** A plunge feeds straight down. A ramp follows a slope. A helix circles as it descends. An arc eases the tool into the first cut where it fits. Show how helix pitch sets descent per turn and how the clockwise switch reverses the winding. Point to the plunge height for the rapid-to-feed transition and the engagement limit for slowing the cut where engagement rises. Keep the demonstrated values unchanged for the comparison.

**Informationboard.** Title **More levels, same floor**. Show matched side views of the generated paths with **5 mm stepdown** and **3 mm stepdown**. Label the shared dimensions **Ø6.8 mm** and **Floor at Z 6**. Hold about 8 seconds, including 2–3 seconds after the voice.

## 2:01 · Feeds and the handoff to Thread

**On screen.** Show **Feed**, **Plunge feed**, **Climb milling** and spindle information. Simulate the cut in box stock and stop with the pilot open. End on a close-up of the bore.

**Narration.** “Check the cutting feed, plunge feed, spindle speed and direction for the tool and material. In simulation, follow the helix, the links and the last pass at the floor. Keep this operation ahead of Thread in the program so the pilot is open when the thread mill arrives.”
