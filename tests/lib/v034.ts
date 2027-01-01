import type { Page } from "@playwright/test";
import path from "node:path";
import { FIXTURES, settle } from "./camcraft";
import type { XY } from "./coords";

// Screen points in CamCraft v0.34.0 at 1440 x 900, found by hand in the Playwright MCP browser
// (2027-01-01). Use them raw (Movie.go(p, { raw: true })).
//
// v0.34.0 has one ribbon (Setup, 2D, Drill, 3D, Probe, Run groups; no tabs), models come in through
// File > Import model, and the Properties pane folds into sections (Tool, Geometry, Heights, Passes,
// Entry and exit) that open and close on their own. Their headers move with what is open above them,
// so each point below names the state it was measured in.
// As in v0.32.0, the wheel alone slides the view and Ctrl + wheel zooms toward the cursor.

const p = (x: number, y: number): XY => ({ x, y });

/** At 100 %, before Ctrl + =: the setup. */
export const file = { menu: p(144, 17), importModel: p(206, 224) };
export const ribbon100 = { tools: p(96, 62) };
export const browser100 = { stock: p(105, 298) };
/**
 * The Stock page right after the import, with its proposed stock ("Use this stock"): Add sides is at
 * y 302. The first edit takes the stock and the banner goes, so Add top and Add bottom are then at 268, 290.
 */
export const stock100 = { addSides: p(1307, 302), addTop: p(1307, 268), addBottom: p(1307, 290), close: p(1162, 859) };
/** The tool library: its search field, the first row of the result, Add to document, Close. */
export const library100 = { search: p(160, 151), firstRow: p(300, 245), add: p(1336, 833), close: p(1238, 833) };

/** At 125 % (Ctrl + =). */
export const ribbon125 = { drill: p(584, 80), bore: p(655, 80), simulate: p(1309, 80) };
/** The view after setUp() and Ctrl + =, two Ctrl + wheel steps in: the M8 hole at X 40, Y -20. */
export const view125 = { hole: p(708, 546) };
/** The pane's buttons while the Issues panel is folded. */
export const pane125 = { apply: p(1311, 843), generate: p(1384, 843), foldIssues: p(1412, 694) };

/** Drill, fresh (Geometry open; a never-generated status box). */
export const drill125 = {
  tool: p(1107, 341), geometry: p(1128, 370), source: p(1316, 399), sourceModel: p(1260, 459),
  detect: p(1241, 486),
  /** With every section folded. */
  heights: p(1119, 374), passes: p(1117, 403),
  /** Passes open. */
  cycle: p(1316, 432), peckDepth: p(1316, 501), peckValue: p(1330, 501),
};

/** Bore, fresh (Geometry open). */
export const bore125 = {
  tool: p(1107, 341), geometry: p(1128, 370), source: p(1316, 399), sourceModel: p(1260, 459),
  detect: p(1117, 506),
  /** With every section folded. */
  heights: p(1119, 374), passes: p(1117, 403),
  /** Passes open: Strategy and its Helical item. */
  strategy: p(1316, 432), helical: p(1251, 492),
  /** After the failed Helical generate (a three-line status box, the Issues panel open). */
  failedHeights: p(1119, 397), failedPasses: p(1117, 426),
  /** Heights open, the Issues panel folded and the pane scrolled two steps. */
  helixPitch: p(1310, 711),
  /** After the Helical generate works, Heights still open. */
  entry: p(1143, 810),
};

const TOOLS = ["DR-0680", "EM-0600-4FL"];

async function click(page: Page, q: XY, ms = 400) { await page.mouse.click(q.x, q.y); await settle(page, ms); }
async function type(page: Page, q: XY, text: string) {
  await page.mouse.dblclick(q.x, q.y);
  await settle(page, 250);
  await page.keyboard.press("Control+A");
  await page.keyboard.type(text);
  await settle(page, 150);
  await page.keyboard.press("Enter");
  await settle(page, 700);
}

/** Zoom the view toward q with Ctrl + wheel; 85 per step (two steps frame the plate). */
export async function zoomAt(page: Page, q: XY, steps: number, ms = 300) {
  await page.mouse.move(q.x, q.y, { steps: 24 });
  await page.keyboard.down("Control");
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, -85); await settle(page, ms); }
  await page.keyboard.up("Control");
}

/**
 * The setup the v0.34.0 deep dives start from, done quickly behind the intro card: import
 * ops-plate.obj, the stock fitted to it with no margin (120 x 80 x 20), and the DR-0680 drill and
 * EM-0600-4FL end mill from the library. At 100 %; the deep dive then presses Ctrl + =.
 */
export async function setUp(page: Page) {
  await click(page, file.menu, 500);
  const chooser = page.waitForEvent("filechooser", { timeout: 10_000 });
  await page.mouse.click(file.importModel.x, file.importModel.y);
  await (await chooser).setFiles(path.join(FIXTURES, "ops-plate.obj"));
  await settle(page, 2_500);
  await click(page, browser100.stock, 900);
  await type(page, stock100.addSides, "0");
  await type(page, stock100.addTop, "0");
  await type(page, stock100.addBottom, "0");
  await click(page, stock100.close, 600);
  await click(page, ribbon100.tools, 1_500);
  for (const name of TOOLS) {
    await type(page, library100.search, name);
    await click(page, library100.firstRow, 400);
    await click(page, library100.add, 700);
  }
  await click(page, library100.close, 600);
  await page.mouse.move(690, 500);
  await settle(page, 500);
}
