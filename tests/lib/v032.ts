import type { Page } from "@playwright/test";
import path from "node:path";
import { FIXTURES, settle } from "./camcraft";
import type { XY } from "./coords";

// Screen points in CamCraft v0.32.0 at 1440 x 900, found by hand in the Playwright MCP browser
// (2026-12-18). v0.31 gave the ribbon, Browser and menus a new look (the SolidCraft kit): the ribbon
// is taller, with labels at 100 % and icons only at 125 %. Use them raw (Movie.go(p, { raw: true })).
//
// Two things changed under the mouse:
// - The wheel alone no longer zooms the view toward the cursor: it slides it. Ctrl + wheel zooms toward the
//   cursor (zoomAt below).
// - The status of a Generate shows in a toast over the bottom of the view, not in a status bar.

const p = (x: number, y: number): XY => ({ x, y });

/** At 100 %, before Ctrl + =: the setup. */
export const tab = { setup: p(100, 53), twoD: p(153, 53) };
export const ribbon = { model: p(152, 95), stock: p(387, 95), tools: p(501, 95), frame: p(1277, 95) };
export const stock = { fitMargin: p(1307, 722), fitToModels: p(1348, 752) };
/** The tool library opens on its Catalog; a filtered tool is the first row, its Add always here. */
export const library = { filter: p(420, 232), add: p(1023, 358), close: p(1077, 820) };

/** At 125 % (Ctrl + =): the 2D ribbon is icons only. */
export const ribbon125 = { adaptive: p(308, 109), frame: p(1130, 109) };
/** The Properties pane at 125 %. */
export const props125 = {
  tool: p(1305, 264),
  /** The tool list: CM-1000-90, EM-0600-4FL, EM-1000-4FL, TM-0600-P125, TS-2000-0600, 26 px apart. */
  toolEm6: p(1333, 322),
  geometry: p(1118, 412), heights: p(1215, 412), passes: p(1300, 412),
  leadIn: p(1145, 444), feeds: p(1260, 444),
  generate: p(1106, 816), apply: p(1178, 816),
};
/** Geometry tab: Click selects. */
export const geo125 = { faces: p(1252, 542) };
/** Heights tab scrolled to its end (eight wheel steps of 120): Bottom Z › From, and its Selection item. */
export const heights125 = { bottomFrom: p(1330, 592), selection: p(1305, 780) };
/** Passes tab (2D Adaptive). */
export const passes125 = { optimalLoad: p(1342, 742) };
/** In the view setUp() leaves, at 125 %: the floor of the square recess; the model's eye in the Browser. */
export const view125 = { squareFloor: p(645, 507), modelEye: p(271, 611) };

const TOOLS = ["EM-1000-4FL", "EM-0600-4FL", "CM-1000-90", "TM-0600-P125", "TS-2000-0600"];

async function click(page: Page, q: XY, ms = 400) { await page.mouse.click(q.x, q.y); await settle(page, ms); }
async function type(page: Page, q: XY, text: string) {
  await click(page, q, 150);
  await page.keyboard.press("Control+A");
  await page.keyboard.type(text);
  await page.keyboard.press("Enter");
  await settle(page, 400);
}

/** Zoom the view toward q: Ctrl + wheel in v0.32.0 (the wheel alone slides the view). */
export async function zoomAt(page: Page, q: XY, steps: number, ms = 200) {
  await page.mouse.move(q.x, q.y, { steps: 24 });
  await page.keyboard.down("Control");
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, -85); await settle(page, ms); }
  await page.keyboard.up("Control");
}

/**
 * The setup the deep dives start from, done quickly (it runs behind the intro card): import
 * ops-plate.obj, fit the stock to it with `margin` mm (default none), add the five tools, open the
 * 2D tab and frame the plate. Like v030.ts setUp(), for v0.32.0.
 */
export async function setUp(page: Page, margin = "0") {
  await click(page, tab.setup, 300);
  const chooser = page.waitForEvent("filechooser", { timeout: 10_000 });
  await page.mouse.click(ribbon.model.x, ribbon.model.y);
  await (await chooser).setFiles(path.join(FIXTURES, "ops-plate.obj"));
  await settle(page, 2_000);
  await click(page, ribbon.stock, 1_000);
  await type(page, stock.fitMargin, margin);
  await click(page, stock.fitToModels, 1_000);
  await click(page, ribbon.tools, 1_200);
  for (const name of TOOLS) {
    await type(page, library.filter, name);
    await settle(page, 300);
    await click(page, library.add, 500);
  }
  await click(page, library.close, 500);
  await click(page, tab.twoD);
  await click(page, ribbon.frame, 1_200);
  await page.mouse.move(690, 500);
  for (let i = 0; i < 2; i++) { await page.mouse.wheel(0, -25); await settle(page, 250); }
  await settle(page, 800);
}
