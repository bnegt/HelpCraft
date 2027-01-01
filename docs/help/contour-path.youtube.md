---
title: CamCraft vibe contour path
thumb_title: Contour toolpath
thumb_sub: Cut around the outside of a part with a 6 mm end mill
video_id: FYuCc_JdyDc
sha256: 27a38ab741c897f674c21ea598364b49f54916e5fff70bb1da1007e2928180f4
uploaded: 2026-12-13
---
How to make a contour toolpath in CamCraft: cut around the outside of a part with a 6 mm end mill, from importing the model to a generated toolpath.

In this video:
• Import the part: Model, then pick an STL, STEP or OBJ file (here a 100 × 60 × 15 mm plate)
• Stock: Fit to Models wraps the part in a box with 2 mm on every side (104 × 64 × 19 mm)
• Tool: add a 6 mm flat end mill from the tool catalog and set its flute length to 25 mm, since the cut goes 17 mm deep and the shank would otherwise rub the wall
• Contour operation: 2D, then 2D Contour, which picks up the tool by itself
• Pick the outline: set Click selects to Edges, Shift+click the bottom edge to pick the whole loop, and set Side to Outside
• Generate: 4 passes down to the bottom, with rounded corners outside the part

Next: Simulate to check the toolpath, or Post to write the G-code.
