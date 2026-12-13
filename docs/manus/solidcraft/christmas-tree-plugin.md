# Manus: the Christmas tree plugin in SolidCraft

Install a SolidCraft plugin from GitHub and use it to make a flat Christmas tree, ready to cut from a board on a
CNC router, laser or scroll saw.

- Plugin: [bnegt/solidcraft-christmas-tree](https://github.com/bnegt/solidcraft-christmas-tree), release
  v0.1.1 (`christmas-tree.zip`)
- App: the SolidCraft **desktop** app (checked with v0.61.0). The web build at solidcraft.io/app cannot
  install plugins ("installing plugins needs the desktop app").
- Help movie: [`docs/help/solidcraft-christmas-tree.mp4`](../../help/solidcraft-christmas-tree.mp4), recorded with
  `scripts/solidcraft-desktop-movie.sh` (the real desktop app on Xvfb, driven by `solidcraft-movies/movie.py`)

## The steps

| # | Do | Check |
| --- | --- | --- |
| 1 | Click the **gear** in the title bar (Preferences) › **Plugins** › **Install from URL…** | The Install from URL box asks for a repository on GitHub |
| 2 | Type `bnegt/solidcraft-christmas-tree`, click **Review package** | The review names github.com/bnegt/solidcraft-christmas-tree, Christmas Tree 0.1.1, and asks for 3 SolidCraft commands only: no files, no network |
| 3 | Click **Install**, then **OK** | Installed (1): Christmas Tree 0.1.1, switched on; **Christmas Tree** in the Model tab's **Plugins** group |
| 4 | Click **Z** on the axis navigator | You look straight down on XY, where the tree is made |
| 5 | Click **Christmas Tree** | The Christmas tree dialog opens with a live preview of the default tree |
| 6 | Change the settings (below); the preview follows each change | In the movie: Branches per side 6, Droop 70 %, Stars 5, Variation number 4 |
| 7 | Click **Run** | "Christmas tree finished"; the Browser has Body1 and the sketch **Tree outline**; History has a sketch and an extrude |
| 8 | Click **Fit** in the view toolbar | The whole tree, 360 × 600 mm, 6 mm thick |
| 9 | Right-click **Tree outline** › **Export DXF…** and save the file | A DXF with true arcs and lines, the outline and the star holes, for the CAM program |

Checked by the movie over the app's control port: the plugin is installed (`plugin.tools` lists
`christmas-tree.tree`); after Run there is one closed body of 360 × 600 × 6 mm; the sketch Tree outline has
1 + 5 profiles (the outline and five stars); the timeline is Sketch + Extrude; `sketch.export_dxf` writes the
outline.

## The settings

| Setting | Default | What it changes | When to change it |
| --- | --- | --- | --- |
| **Height** | 600 mm | The tree's overall height, tip to foot (the trunk included) | To fit your board or the shelf it stands on |
| **Width** | 360 mm | The widest point, the lowest branches | A narrow tree for a window, a wide one for a wall |
| **Board thickness** | 6 mm | How far the outline is extruded | Set it to the board you cut from: the CAM program reads the depth from it |
| **Branches per side** | 9 | How many branches each side has, 2 to 25 | Fewer for big, simple branches (easier to cut, stronger); more for a finer tree |
| **Gap depth (%)** | 65 | How deep the gaps between branches cut in towards the trunk | Lower for a solid, sturdy tree; higher for a lacy one. Thin necks break on a thin board |
| **Droop (%)** | 45 | How far the branch tips hang | 0 for straight, stiff branches; high for a heavy, snowy look |
| **Needles per branch** | 1 | Small points under each branch, 0 to 3 | 0 for a clean silhouette or a big router bit; more for detail on a laser |
| **Irregularity (%)** | 30 | How much each branch differs from the others | 0 % for a symmetric tree; higher for a natural one |
| **Variation number** | 1 | Which random tree you get with the same settings | Change it until you like the tree; write it down to get it again |
| **Stars** | 3 | Four-point star cut-outs, 0 to 12 | 0 for a plain tree; fewer are made if they do not fit |
| **Star height** | 50 mm | The size of each star | Larger stars keep their points better with a big router bit |
| **Trunk height (0 = flat foot)** | 60 mm | The trunk under the branches | 0 gives a flat foot to stand on; a trunk to stand it in a base or slot |
| **Trunk width** | 45 mm | The trunk's width | Match it to the slot of the base it stands in |

**Preview** (on by default) redraws the tree after each change; turn it off for very large or detailed trees.

## For the CNC

- Export **Tree outline** as DXF: true arcs and lines, the outer outline and each star as closed profiles.
- The router bit rounds inside corners to its own radius: the gaps between branches and the star points get
  that radius. Smaller bits keep more detail.
- Cut the stars (inside) before the outline, and leave tabs on the outline so the tree stays in the board.

## Good to know

- Each **Run** adds a new tree at the origin. Move one (Move / Copy) before you make the next.
- In SolidCraft v0.61.0 the dialog lists the fields A to Z by their internal names, so the section headings do
  not match: Width is under Trunk, Board thickness under Stars, and Irregularity, Needles, Variation number and
  Star height under Size. The plugin declares them in the order of the table above
  (`x-solidcraft-field-order: declared`); the app does not keep it.
- To remove the plugin: Preferences › Plugins › **Remove**. The switch beside it turns it off without removing it.
