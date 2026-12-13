# Manus 2: stock, material and work zero

The block the part is cut from, what it is made of, and the point on it the machine calls X0 Y0 Z0. Every height in
an operation is measured from the stock, the model or the work zero, so they come before the first cut.

- Starts from: manus 1 (part loaded, VMC 3-axis, Fanuc)
- Ends with: a 100 × 60 × 20 mm aluminium box stock from Z 0 to Z 20, G54 on the centre of its top
- Reference: CamCraft guide *Setups › Work offset*, *Units and coordinates*

## Steps

| # | Do | Check |
|---|---|---|
| 1 | **Setup › Stock**. Under **Shape**, keep **Box** | The Stock page: **Shape**, **Material**, **Size**, **Position and rotation**, **Fit to models**, then **Apply** and **Fit to Models** |
| 2 | Under **Fit to models**, tick **Per side**. Set **Fit margin -X, +X, -Y, +Y** and **Bottom** to 0, and **Fit margin Top** to 5 | Six margin fields. The default is 2 mm on every side |
| 3 | **Fit to Models** | "stock fitted to models". **Size** 100 × 60 × 20, **Z bottom** 0. The stock is a translucent box whose top is 5 mm above the part |
| 4 | Under **Material**, set **Workpiece material** to **Aluminium 6061** | The operations can now suggest a spindle speed and a feed (manus 4) |
| 5 | Click the **WCS** row. Under **Anchor on**, keep **Stock box**, set **Z level** to **Top** and click **[C]** (the centre of the 3 × 3 grid) | "WCS (G54) origin set". The page reads *WCS (G54) origin: top of stock, centre (X0 Y0 Z0)*, and **Z origin** 20.0 mm. The triad moves up to the stock top |

> **Popup · Stock shapes**
> | | |
> |---|---|
> | **Box** | A rectangular block: bar stock, plate, a sawn blank. The usual choice on a mill |
> | **Cylinder** | Round bar, for a round part or one to be turned |
> | **From model** | A model of your own as the stock: a casting, a forging, or the part as an earlier setup left it |
>
> **Fit to Models** wraps the part with a margin. **Per side** gives each face its own margin: here only the top,
> because the plate is 20 mm stock faced down to 15.

> **Popup · Where to put work zero**
> | | |
> |---|---|
> | **Top, centre** (what we use) | Touch off Z on the top of the block, X and Y on its centre (an edge finder or a probe). Cutting depths read negative |
> | **Top, a corner** (NW, SW …) | Common on routers, and with a vise jaw as the stop: every X Y in the program is positive |
> | **Bottom** | Z 0 on the vise floor or the table. CamCraft's default here: *bottom of stock, centre*. Then you have to measure where the top is |
>
> Whichever you pick, it has to be the point you touch off on the machine. The post only writes its label (G54).

## Things to know

- **Set the material on the stock, before the operations.** The Feeds tab of an operation also has a **Workpiece material**
  list, but in v0.30.0 picking one there throws away the operation's unapplied edits on the other tabs, without a
  word. Set it here, or **Apply** first.
- **Stock is not the part.** Simulate removes material from the stock, and Deviate compares what is left with the part.
  The stock has to enclose the whole part.
- **A tilted WCS is refused on a mill.** The tilt fields and the Turn X/Y buttons are greyed on a milling setup. Turn the part
  with **Part alignment** on the Setup page instead.
- **Pick markers in viewport** puts the work zero on a part corner or the centre of a round edge, with a click.
