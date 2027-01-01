import type { Page } from "@playwright/test";
import { PNG } from "pngjs";
import type { XY } from "./coords";

// Screen points in CamCraft v0.30.0 at 1440 x 900 with the interface scaled to 125 % (Ctrl + =),
// for the deep-dive movies: the Properties pane is then 370 px wide instead of 296 (its width is
// fixed in v0.30.0: dragging its edge does nothing). Found by hand in the Playwright MCP browser,
// after v030.ts setUp() and Ctrl + =. Use them raw (Movie.go(p, { raw: true })).
//
// The Properties tab row (Geometry · Heights · Passes · Feeds) wraps onto two lines when the page
// below it is long enough to need a scrollbar, and everything under it then sits WRAP px lower.
// tabsWrapped() reads that from the screen; below(p, wrapped) moves a point under the tabs.
// Geometry, Heights and Passes keep their place on the first line either way; Feeds does not, so go
// to Feeds from Passes, whose page is short and never wraps.

const p = (x: number, y: number): XY => ({ x, y });
export const WRAP = 31;

export const ribbon125 = { face: p(54, 105) };

/** The top of the Properties page. Dropdown items are 26 px apart. */
export const head = {
  tool: p(1315, 237), coolant: p(1285, 264), source: p(1285, 292),
  coolantItems: { off: p(1253, 296), flood: p(1253, 323), mist: p(1253, 349), air: p(1253, 375), through: p(1253, 401) },
  generate: p(1106, 816), apply: p(1178, 816),
};
export const tabs = { geometry: p(1120, 387), heights: p(1215, 387), passes: p(1300, 387), feeds: p(1378, 387) };

/** Geometry tab, unwrapped. */
export const geo = { pickStart: p(1383, 603), pickExit: p(1387, 692), boundary: p(1122, 755) };
/** Heights tab, unwrapped, not staged. */
export const heights = {
  tilted: p(1100, 443), clearanceFrom: p(1360, 507), clearanceOffset: p(1270, 533),
  cutFrom: p(1360, 599), cutOffset: p(1270, 626), stage: p(1410, 693),
};
/** The items of a From list opened at heights.cutFrom, 26 px apart (move them with below() too). */
export const fromItems = {
  fixed: p(1350, 631), topOfStock: p(1350, 657), bottomOfStock: p(1350, 684), topOfModel: p(1350, 710),
  bottomOfModel: p(1350, 736), workOffset: p(1350, 763), selection: p(1350, 789),
};
/** Heights tab once staged and scrolled to the bottom (six wheel steps of 120). */
export const staged = { cutOffset: p(1260, 578), topFrom: p(1338, 697), topOffset: p(1260, 723), stepdown: p(1350, 763) };
/** Passes tab (never wraps). With Arc turns on, the Arc radius row puts Holes 26 px lower. */
export const passes = {
  stepover: p(1360, 469), arcTurns: p(1410, 598), holes: p(1360, 624),
  holesItems: { lift: p(1310, 655), cutAir: p(1310, 681), through: p(1310, 708) },
};
/** Feeds tab, reached from Passes. The material list opens upwards. */
export const feeds = {
  feed: p(1360, 469), plunge: p(1360, 496), climb: p(1409, 522),
  material: p(1360, 584), aluminium: p(1304, 238),
};
/** In the view setUp() leaves, after Ctrl + =: near the plate's left top corner. */
export const plate125 = { leftCorner: p(455, 478) };

/** Whether the tab row has wrapped: the blue line under the tabs is then at y 434, not 403. */
export async function tabsWrapped(page: Page): Promise<boolean> {
  const png = PNG.sync.read(await page.screenshot({ clip: { x: 1150, y: 431, width: 200, height: 6 } }));
  let blue = 0;
  for (let i = 0; i < png.data.length; i += 4) {
    const [r, g, b] = [png.data[i], png.data[i + 1], png.data[i + 2]];
    if (b > 170 && b - r > 80 && g > 90) blue++;
  }
  return blue > 150;
}
export const below = (q: XY, wrapped: boolean): XY => (wrapped ? p(q.x, q.y + WRAP) : q);

/** Scroll the Properties page: + down, - up, in wheel steps of 120. */
export async function scrollProps(page: Page, steps: number) {
  await page.mouse.move(1240, 600);
  for (let i = 0; i < Math.abs(steps); i++) { await page.mouse.wheel(0, Math.sign(steps) * 120); await page.waitForTimeout(120); }
  await page.waitForTimeout(400);
}
