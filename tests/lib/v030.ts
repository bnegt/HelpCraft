import type { Page } from "@playwright/test";
import path from "node:path";
import { FIXTURES, settle } from "./camcraft";
import type { XY } from "./coords";

// Screen points in CamCraft v0.30.0 at 1440 x 900, found by hand in the Playwright MCP browser.
// Unlike coords.ts (v0.28.0 points that go through shift()), these are used as they are: pass
// { raw: true } to Movie.go / typeInto. They hold for ops-plate.obj with the view setUp() leaves.

const p = (x: number, y: number): XY => ({ x, y });

export const tab = { setup: p(101, 53), twoD: p(153, 53) };
export const ribbon = { model: p(174, 85), stock: p(431, 85), tools: p(560, 85), frame: p(1201, 85) };
/** 2D ribbon: x of each operation button, y 85. */
export const op = {
  face: p(45, 85), contour: p(109, 85), pocket: p(173, 85), slot: p(237, 85), trace: p(301, 85),
  adaptive: p(365, 85), offset: p(429, 85), engrave: p(493, 85), chamfer: p(557, 85), circular: p(621, 85),
  thread: p(686, 85), trochoid: p(750, 85), undercut: p(814, 85), vcarve: p(878, 85),
};
export const stock = { fitMargin: p(1335, 642), fitToModels: p(1348, 673) };
export const library = { catalog: p(190, 184), filter: p(420, 184), close: p(1087, 749) };

/** Properties pane, common to every operation. */
export const props = {
  tool: p(1340, 207), source: p(1315, 251), sourceModel: p(1306, 297), status: p(1250, 295),
  geometry: p(1183, 327), heights: p(1260, 327), generate: p(1172, 832),
  /** Commits pending edits: a pick on the model throws away unapplied Heights changes. */
  apply: p(1231, 832),
};
/**
 * The tool dropdown lists the document's tools by name. setUp() adds five, so:
 * CM-1000-90, EM-0600-4FL, EM-1000-4FL, TM-0600-P125, TS-2000-0600.
 */
export const toolItem = { chamfer: p(1340, 231), em6: p(1340, 252), em10: p(1340, 273) };

/**
 * A "From" dropdown's items sit 25 px under it, 21 px apart: Fixed value, Top of stock, Bottom of
 * stock, Top of model, Bottom of model, Work offset, Selection.
 */
export const fromItem = (from: XY, k: 3 | 6) => p(from.x - 21, from.y + 25 + 21 * k);
export const TOP_OF_MODEL = 3, SELECTION = 6;

/**
 * Where the Heights tab puts Bottom Z: it moves with the panel above it, which depends on the
 * operation (and on the tool: some tools add a Lead in / Lead out tab row).
 */
export const bottom = {
  oneRow: { from: p(1365, 571), offset: p(1305, 592) },     // Face, Trace, Engrave
  twoRows: { from: p(1365, 596), offset: p(1305, 617) },    // Pocket, Adaptive, Offset, Slot, Circular
  trochoid: { from: p(1365, 566), offset: p(1305, 587) },
  undercut: { from: p(1365, 541), offset: p(1305, 562) },
};
/**
 * Geometry tab, "Click selects" radio buttons. The choice carries over to the next operation, and
 * Edges makes the panel below it two lines taller: click Faces first where the points below assume it.
 */
export const clickSelects = {
  oneRow: { faces: p(1309, 393), edges: p(1364, 393) },
  twoRows: { faces: p(1309, 418), edges: p(1364, 418) },
};
/** Typed fields in the Geometry tab, top down (A X, A Y, B X, B Y, width / centre X, Y, radius). */
export const fields = {
  slot: [524, 545, 566, 587, 616].map((y) => p(1375, y)),
  circular: [503, 524, 545].map((y) => p(1375, y)),
  trochoid: [503, 524, 545, 566, 587].map((y) => p(1375, y)),
  undercut: [503, 524, 545, 566].map((y) => p(1365, y)),
};
export const detectHoles = p(1181, 505);

/** In the view setUp() leaves: */
export const plate = {
  squareFloor: p(645, 422),     // floor of the square pocket, (-40, 20)
  squareRim: p(594, 423),       // its front top edge
  outerTopEdge: p(615, 549),    // the plate's front top edge
  diamond: p(524, 455),         // floor of the diamond recess, (-40, -20)
};
/** Browser pane: operation rows under "Operations", 20 px apart. */
export const opRow = (n: number) => p(110, 306 + 20 * n);

const TOOLS: [string, number][] = [
  ["EM-1000-4FL", 773], ["EM-0600-4FL", 773], ["CM-1000-90", 792], ["TM-0600-P125", 797], ["TS-2000-0600", 802],
];

async function click(page: Page, q: XY, ms = 400) { await page.mouse.click(q.x, q.y); await settle(page, ms); }
async function type(page: Page, q: XY, text: string) {
  await click(page, q, 150);
  await page.keyboard.press("Control+A");
  await page.keyboard.type(text);
  await page.keyboard.press("Enter");
  await settle(page, 400);
}

/**
 * The setup both 2D movies start from, done quickly (it runs behind the intro card): import
 * ops-plate.obj, fit the stock to it with `margin` mm (default none), add the five tools, open the
 * 2D tab and frame the plate.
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
  await click(page, library.catalog);
  for (const [name, addX] of TOOLS) {
    await type(page, library.filter, name);
    await settle(page, 300);
    await click(page, p(addX, 257), 500);
  }
  await click(page, library.close, 500);
  await click(page, tab.twoD);
  await click(page, ribbon.frame, 1_200);
  await page.mouse.move(690, 500);
  for (let i = 0; i < 2; i++) { await page.mouse.wheel(0, -25); await settle(page, 250); }
  await settle(page, 800);
}

/** A screenshot of the Properties pane after a Generate, to check each status after recording. */
export async function snapStatus(page: Page, file: string) {
  await page.screenshot({ path: file, clip: { x: 1137, y: 130, width: 300, height: 740 } });
}
