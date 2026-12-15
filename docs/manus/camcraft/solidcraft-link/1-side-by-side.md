# Manus 1: CamCraft and SolidCraft, side by side

Change the part in SolidCraft, save it, and CamCraft follows: it imports the new geometry and marks the
toolpath out of date, and one click makes the new toolpath. GitHub issue 19.

- Help movie: `docs/help/camcraft-solidcraft-side-by-side.mp4`, about 1:20
- Record: `scripts/split-movie.sh side-by-side`
- Setup: see [README.md](README.md)

## The steps

| # | Do | Check |
| --- | --- | --- |
| 1 | Look at both apps | The same part.sc is open in both. CamCraft's Browser has the model **part**. SolidCraft has a 40 × 30 mm pocket |
| 2 | CamCraft: click **Pocket1** in the Browser | Its properties open; the ribbon shows the 2D tab |
| 3 | Click **Generate** | Pocket1 is **current**; the green toolpath clears the 40 × 30 mm pocket |
| 4 | SolidCraft: **Model** tab › **Parameters** | The Parameters dialog lists pocket_length 40 mm and pocket_width 30 mm |
| 5 | Set **pocket_length** to `70 mm`, press Tab, click **OK** | The pocket is 70 mm long; the tab title has a dot (not saved) |
| 6 | Click **Save** in the title bar (or Ctrl+S) | The file is saved |
| 7 | Look at CamCraft | Within a second or two: "updated part (… faces changed; 1 pick followed by SolidCraft name)". Pocket1 is **stale**, with the old toolpath; the status bar offers **Regenerate all stale (1)** |
| 8 | Click **Regenerate stale** in the ribbon | "regenerated 1 operation(s)"; Pocket1 is **current**; the toolpath fills the 70 mm pocket |
| 9 | Read the orange note in Properties and click **Mark reviewed** | "Needs review: face … followed by its SolidCraft name after the model was imported again" goes away |

Checked by the movie over the control ports:
- CamCraft's model is linked to part.sc.
- After Generate, Pocket1 is ok and the recognised pocket is 40 × 30 mm.
- In SolidCraft, pocket_length is 70 mm and there is one body.
- After the save, CamCraft has the file's new SHA-256 and Pocket1 is **stale**.
- After Regenerate stale, Pocket1 is ok, the pocket is 70 × 30 mm, and the cutting time changed.

## Notes for the viewer

- CamCraft never regenerates without asking, unless you turn that on (manus 2).
- The toolpath follows the pocket floor because CamCraft follows the face by its SolidCraft name. A big
  change can move a pick to another face: look at the toolpath before you click Mark reviewed.
- Only the saved file counts: CamCraft sees nothing until SolidCraft saves.
