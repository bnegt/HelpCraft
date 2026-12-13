# CamCraft: the first cut

From an empty CamCraft to the first operation, a **Face**, that skims the stock flat. Everything that
has to be in place before that first cut gets its own manus. Each manus starts where the previous one ended.

The part is CamCraft's own first part (`examples/catalog/2d/first-part`, here as `tests/fixtures/first-part.obj`):
an aluminium plate, 100 × 60 × 15 mm, with a raised 60 × 30 mm island in the middle and four Ø6 through-holes.
It is cut from a 100 × 60 × 20 mm block, so the first cut takes 5 mm off the top.

| # | Manus | You end with | New ideas |
|---|---|---|---|
| 1 | [The job: model and machine](1-model-and-machine.md) | The part in the viewport, a VMC 3-axis and the Fanuc post | The window, the setup, machine and post |
| 2 | [Stock and work zero](2-stock-and-origin.md) | A 100 × 60 × 20 aluminium block, G54 on the centre of its top | Stock shapes, fit margins, material, where to put work zero |
| 3 | [Tools](3-tools.md) | T1, a Ø10 end mill, in the document | Tool types, catalog vs document, the numbers that matter |
| 4 | [The first cut: Face](4-face.md) | Face1, generated in two levels of 2.5 mm | Operation tabs, what a click picks, heights and what they are measured from |
| 5 | [Check before you cut](5-check-and-post.md) | Deviate checked, `program.nc` read | Paths, Simulate, Deviate, Post, before the machine |

## Popups

Each manus has a few **popups**: short "good to know" boxes. In a help movie they show up as a
yellow-framed box beside the step they belong to (`Movie.popup()` in `tests/lib/movie.ts`). In the
text they look like this:

> **Popup · Example**
> | | |
> |---|---|
> | **Term** | What it means, in one line |

## Conventions

- Lengths in mm, feeds in mm/min. Z up. The part's bottom sits on Z 0, so the model top is Z 15 and
  the stock top Z 20.
- **Bold** is a button, tab or field as CamCraft names it. "Setup › Stock" means the Stock button on the Setup ribbon tab.
- Walked through in CamCraft **v0.30.0** (the browser build, 2026-12-10): every step, field name, status line and
  number in the Check columns is what that build showed. `main` of the same day (a8bbc54) does not build for the
  browser (`state_settings.rs` calls the desktop-only `cadmpeg_path` methods), so it could not be checked there.
- v0.30.0 has the application bar with menus above the ribbon; the help movies' coordinates (`tests/lib/coords.ts`)
  are still written for 0.28 and have to be measured again before these manuses get movies.
