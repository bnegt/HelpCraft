# Deep dive 11 · Thread

**Title** — CamCraft Deep Dive: Thread, every setting explained

**Runtime** — 2:35

**Demo** — Use the [2D sample plate](../../../../tests/fixtures/ops-plate.obj) project from [Circular](10-circular.md). The program starts with the generated Ø6.8 mm pilot at X 40, Y −20, down to Z 6. Add the TM-0600-P125 multi-form thread mill. Use a right-hand, single-start M8 × 1.25 example. The settings were checked in CamCraft v0.32.0. Use the latest stable build for filming.

## 0:00 · From pilot to thread

**On screen.** Run the series intro. Show the Circular operation in the program and the open pilot in stock simulation. In **2D**, click **Thread** and choose **TM-0600-P125**. Check **Source**, **Coolant**, **Setup** and **Status**.

**Narration.** “Thread mills a helix around a prepared hole or boss. For this blind internal thread, the pilot is already in the program. I'm using a multi-form mill with a one point two five millimeter pitch. Check that the cutter fits through the opening and can reach the thread depth.”

## 0:24 · Detect the hole

**On screen.** Set **Source** to the sample plate model. Under **Geometry**, leave **External thread (on a boss)** off and click **Detect holes**. Zoom in on the detected row and its model feature. Show where an unwanted feature would be removed.

**Narration.** “Detect holes reads the round walls in the model. Check the center, diameter, entry and floor before you keep a result. The sample mesh reports six point nine millimeters. The earlier Circular cut was programmed for six point eight. The detection describes the model geometry, so confirm the opening from the earlier cut in stock simulation. For an external thread, switch to Detect bosses and check the boss diameter and that the stock around it has been cleared.”

## 0:54 · Heights and blind-hole room

**On screen.** In **Heights**, show **Clearance Z**, **R plane (feed starts here)** and **Hop below clearance**. Set the R plane to the model top at Z 20. Turn on **Override the hole floors** and set **Bottom Z** to Z 9 using a −11 mm offset from **Top of model**. Point to **Break-through** with its default retained.

**Narration.** “Clearance Z is for safe travel above the setup. The R plane is where the move changes from rapid to feed. Hop below clearance is available for shorter links when there's room. The pilot floor is Z six. Set the thread operation's bottom to Z nine to leave room for the tool in this blind hole. Check the actual low point and entry move in simulation. Break-through applies to through holes, where the path can extend past the part bottom.”

## 1:23 · Pitch, hand and radial passes

**On screen.** Open **Passes**. Leave **State the pitch** off so the pitch comes from the multi-form tool. Show **Right hand**, **Equal** pass depths, one **Start**, and zero **Finishing pass depth**, **Spring passes** and **Depth allowance**. Generate with **Radial infeed per pass** at 0.25 mm, then set it to 0.15 mm and generate again. Compare at the same camera angle.

**Narration.** “The multi-form cutter supplies the pitch. For a single-form cutter, state the pitch within the cutter's range. Hand chooses the direction of the thread. Starts is one for this example. With more starts, the travel per revolution is the pitch times the number of starts. Radial infeed is how much deeper each helix cuts into the wall. Reducing the infeed gives smaller radial bites at the same pitch. Equal divides the cut into regular radial increments. Decreasing takes larger bites early and lighter ones near the finish. You can reserve material for a finishing pass, repeat the final path with spring passes, or leave a small radial allowance for a tighter fit.”

**Informationboard.** Title **Less infeed, same pitch**. Show the two generated toolpaths with **0.25 mm infeed** and **0.15 mm infeed**. Label the shared **1.25 mm pitch · right hand · single start**. Highlight one turn or show a side view so radial spacing reads separately from pitch. Hold about 9 seconds, with 2–3 seconds after the voice.

## 2:05 · Feeds and verification

**On screen.** Under **Feeds**, show **Feed**, **Plunge feed**, **Climb milling**, spindle speed and direction, and **Left-hand-cut thread mill**. Keep the spindle direction matched to the catalog cutter. Show the operation order, then simulate Circular followed by Thread. Pause at the start of the threading helix and show the space above the blind floor.

**Narration.** “Check the feed, plunge feed and spindle speed against the tool data. The cutter's cutting hand determines spindle direction. The thread hand in Passes determines the thread you make. In simulation, check that the pilot is clear, the cutter reaches its starting point and the helix has room above the floor. Verify the toolpath in CamCraft, then check the thread fit on a machined part with the appropriate gauge.”
