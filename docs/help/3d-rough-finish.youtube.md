---
title: CamCraft: 3D roughing and finishing (adaptive, flat end mill, ball nose)
thumb_title: 3D roughing and finishing
thumb_sub: Adaptive per level, a flat end mill, a ball nose
playlist: CamCraft help
---
Rough a part level by level with Adaptive, then finish it with a flat end mill and with a ball nose. The part is the Sample Plate that comes with SolidCraft, opened in the CamCraft desktop app.

1. Adaptive roughing per level: a 3D Pocket with Source Stock gives "nothing to cut: the model fills the pocket at every level". Set Source to the model, sample-plate. Strategy Adaptive, Optimal load 30 %, Stock to leave 0.3 mm, Bottom Z at the plate top, Stepdown 4 mm, with a 12 mm end mill.
2. Finishing with a flat end mill: 3D Finish refuses Parallel with a flat end mill, because Parallel cuts with a ball nose. Use the Waterline pattern with a stated stepdown (0.5 mm) for the walls, then a 3D Pocket with Offset rings and Rest roughing for the floor.
3. Finishing with a ball nose: 3D Finish Parallel, the default, with waterlines on the steep boss. A ball nose is for curved surfaces; on a flat part the flat end mill gives the better floor.

Recorded with CamCraft 0.32.0 (desktop) and the Sample Plate from SolidCraft 0.66.0.
