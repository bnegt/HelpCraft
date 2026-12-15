# Manus 2: Quick Tips: Auto generate toolpath when SolidCraft saves

One setting in CamCraft 0.32.0: the toolpath is made again by itself each time SolidCraft saves the part.
A short movie, about 35 s.

- Help movie: `docs/help/quick-tip-auto-regenerate.mp4`
- Record: `scripts/split-movie.sh quick-tip-auto-regenerate`
- Setup: see [README.md](README.md). Here Pocket1 is already generated when the movie starts.

## The steps

| # | Do | Check |
| --- | --- | --- |
| 1 | CamCraft: **File** › **Settings…** | The Settings window opens |
| 2 | Click **Tools and import** | "Regenerate toolpaths when a linked model changes", not ticked |
| 3 | Tick it and click **OK** | The setting is kept (CamCraft's prefs.json) |
| 4 | SolidCraft: **Parameters**, pocket_length `70 mm`, Tab, **OK** | The pocket is 70 mm long |
| 5 | Click **Save** | CamCraft: "part: its file changed - imported again, regenerating its Stale operations", then "regenerated 1 operation(s)". The toolpath fills the new pocket without a click in CamCraft |

Checked by the movie over the control ports:
- The setting is on in prefs.json.
- In SolidCraft, pocket_length is 70 mm.
- CamCraft imported the saved file, and Pocket1 is ok again without a click.
- The pocket is 70 × 30 mm, and the cutting time changed.

## Notes for the viewer

- The setting is off by default and stays on until you turn it off. It belongs to CamCraft, not to the project.
- It regenerates only the operations the change made Stale. It never posts G-code or saves the project.
- Check the toolpath after a big change: a picked face is followed by its SolidCraft name (see manus 1).
