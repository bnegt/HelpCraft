---
title: CamCraft and SolidCraft side by side: change the part, the toolpath follows
thumb_title: CamCraft + SolidCraft
thumb_sub: Change the part in SolidCraft, and the toolpath follows
playlist: CamCraft help
video_id: 7W9y4ILaI5A
sha256: fc41a6e8e390de1e6e8079a4c27dd845bded534d660e3d9f02ef34eb11445ac9
uploaded: 2026-12-15
---
The same part open in CamCraft and SolidCraft at once. Change the part in SolidCraft and save it: CamCraft imports the new geometry by itself and marks the toolpath out of date, and one click makes the new toolpath.

In the movie:
- The same file, part.sc, open in both apps. CamCraft imports it as a linked model and watches the file.
- CamCraft: a 2D Pocket with a 6 mm end mill, Generate.
- SolidCraft: Parameters, pocket_length from 40 to 70 mm, Save.
- CamCraft imports the saved file within a second or two. The toolpath is Stale.
- Regenerate stale: the new toolpath fills the 70 mm pocket. Check the pick, then Mark reviewed.

Want CamCraft to regenerate by itself? See the Quick Tip: Auto generate toolpath when SolidCraft saves.

Recorded with CamCraft 0.32.0 and SolidCraft 0.61.0, both desktop apps.
