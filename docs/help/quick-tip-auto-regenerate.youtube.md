---
title: CamCraft Quick Tips: Auto generate toolpath when SolidCraft saves
thumb_title: Quick tip: auto regenerate
thumb_sub: The toolpath follows each save in SolidCraft
playlist: CamCraft help
video_id: yhq-Vdk4-9M
sha256: b7f761a3488c8d4d39127f869784d66e535f63adfbaea1f73fd50136030aab14
uploaded: 2026-12-15
---
One setting in CamCraft 0.32.0: each time SolidCraft saves the part, CamCraft imports it again and regenerates the toolpaths the change made out of date.

- CamCraft: File, Settings, Tools and import.
- Tick "Regenerate toolpaths when a linked model changes". It is off until you turn it on.
- Change the part in SolidCraft and save: the toolpath follows without a click in CamCraft.

It never posts G-code or saves the project for you. Check the toolpath after a big change.

Recorded with CamCraft 0.32.0 and SolidCraft 0.61.0, both desktop apps.
