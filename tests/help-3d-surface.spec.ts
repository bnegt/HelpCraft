import { test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { FIXTURES, open, settle } from "./lib/camcraft";
import type { XY } from "./lib/coords";
import { Movie } from "./lib/movie";
import { library, ribbon, snapStatus, stock, tab } from "./lib/v030";

// A help movie, not a test: the 3D series of manuses (docs/manus/camcraft/3d-surface) on the mould
// insert: 3D Pocket, 3D Finish, Deburr, then the post. Recorded against CamCraft v0.30.0:
//   scripts/help-movie.sh v0.30.0 help-3d-surface 3d-surface
// Writes out/help/3d-surface.webm and .json. The 3D Finish Generate freezes the page for about a
// minute; Movie.skipped() marks it and the mp4 step cuts it out.
test.skip(!process.env.HELP_MOVIE, "set HELP_MOVIE=1 to record the help movie");
test.use({ video: { mode: "on", size: { width: 1440, height: 900 } } });
test.setTimeout(600_000);

const OUT = fs.existsSync("/out") ? "/out/help" : path.join(__dirname, "test-results", "help");
const NAME = "3d-surface";
const R = { raw: true };
const POP = { x: 440, y: 135 };

// v0.30.0 screen points at 1440 x 900 for mould-insert.obj, found by hand in the Playwright MCP browser.
const p = (x: number, y: number): XY => ({ x, y });
const tab3d = p(195, 53);
const op3d = { pocket: p(46, 85), finish: p(110, 85), deburr: p(173, 85), frame: p(497, 85), post: p(563, 85) };
const props = {
  tool: p(1335, 207), toolFirst: p(1358, 232), source: p(1315, 251), sourceModel: p(1315, 297),
  status: p(1250, 295), geometry: p(1182, 327), heights: p(1260, 327), passes: p(1327, 327),
  generate: p(1172, 832), apply: p(1231, 832), close: p(1373, 832),
};
/** "Click selects: Faces": under the Selection header in 3D Pocket, one row higher in 3D Finish. */
const faces = { pocket: p(1309, 418), finish: p(1309, 393) };
const bowl = p(700, 470);
const pocket = {
  bottomOffset: p(1310, 587), stepdown: p(1375, 661),
  stepover: p(1375, 418), leave: p(1375, 439), strategy: p(1376, 460), zigzag: p(1360, 485),
};
const gcodeClose = p(560, 32);
/** Tool library: a category in the rail, then that tool's Add button. */
const TOOLS: [XY, XY][] = [[p(50, 298), p(779, 257)], [p(50, 277), p(833, 377)], [p(62, 319), p(868, 377)]];

async function click(page: Page, q: XY, ms = 400) { await page.mouse.click(q.x, q.y); await settle(page, ms); }

/** Behind the intro card: import the insert, stock with no margin, the three tools, 3D tab, frame. */
async function setUp(page: Page) {
  await click(page, tab.setup, 300);
  const chooser = page.waitForEvent("filechooser", { timeout: 10_000 });
  await page.mouse.click(ribbon.model.x, ribbon.model.y);
  await (await chooser).setFiles(path.join(FIXTURES, "mould-insert.obj"));
  await settle(page, 2_000);
  await click(page, ribbon.stock, 1_000);
  await page.mouse.click(stock.fitMargin.x, stock.fitMargin.y);
  await page.keyboard.press("Control+A");
  await page.keyboard.type("0");
  await page.keyboard.press("Enter");
  await settle(page, 400);
  await click(page, stock.fitToModels, 1_000);
  await click(page, ribbon.tools, 1_200);
  await click(page, library.catalog);
  for (const [rail, add] of TOOLS) { await click(page, rail); await click(page, add, 500); }
  await click(page, library.close, 500);
  await click(page, tab3d);
  await click(page, op3d.frame, 1_200);
}

test("help movie: a 3D surface", async ({ page }) => {
  fs.mkdirSync(OUT, { recursive: true });
  const N = 4;
  const mv = Movie.start(page);
  await open(page, { layout: false });
  await mv.install();
  await page.mouse.move(720, 450);
  await mv.intro("A 3D surface", "3D Pocket · 3D Finish · Deburr — rough it, follow it, break the edges", 4_000, () => setUp(page));

  await mv.caption("A 100 × 70 × 25 mm mould insert with an oval bowl and a dome",
    "One smooth surface, steeper towards a sharp rim. Stock fitted with no margin; three Ø6 tools", 3_600);

  const generate = async (n: number, done: string, sub = "") => {
    await mv.caption("Click <b>Generate</b>", "", 900);
    await mv.go(props.generate, R);
    await settle(page, 2_500);
    await snapStatus(page, path.join(OUT, `${NAME}-${n}.png`));
    await mv.caption(done, sub, 3_200);
  };
  /** Open the Review / status block, let it be read, fold it again. */
  const review = async (line: string, sub: string, ms = 5_000) => {
    await mv.go(props.status, R);
    await mv.caption(line, sub, ms);
    await mv.go(props.status, R);
  };

  // 1 3D Pocket
  await mv.step(1, N, "3D Pocket");
  await mv.caption("<b>3D Pocket</b> roughs the shape out, level by level", "", 0);
  await mv.popup("3D Pocket", [
    ["For", "Roughing a 3D shape: steps down and clears what lies outside the surface at each level"],
    ["Leaves", "An even skin (Stock to leave) for the finish"],
    ["Picks", "The surface to cut; with nothing picked the whole block is part"],
    ["Tool", "A flat end mill or a bull nose"],
  ], { where: POP, ms: 7_000 });
  await mv.caption("<b>3D</b> → <b>3D Pocket</b>", "", 900);
  await mv.go(op3d.pocket, R);
  await settle(page, 800);
  await mv.caption("<b>Geometry</b> → <b>Faces</b>, then click inside the bowl", "", 1_000);
  await mv.go(props.geometry, R);
  await mv.go(faces.pocket, R);
  await mv.go(bowl, { ...R, pause: 800 });
  await mv.caption("One click, one face: the gold outline runs round the rim",
    "Bowl, dome and steep flank are a single smooth surface", 3_000);
  await mv.caption("<b>Tool</b>: the Ø6 bull nose, BB-0600-R1", "Its flat bottom takes the load, its R1 corner lasts", 1_000);
  await mv.go(props.tool, R);
  await mv.go(props.toolFirst, R);
  await mv.caption("<b>Heights</b>: Bottom Z = Bottom of model + 14, Stepdown 1",
    "The lowest point is Z 14.3; deeper is refused by the 15 mm flutes", 1_200);
  await mv.go(props.heights, R);
  await mv.typeInto(pocket.bottomOffset, "14", R);
  await mv.typeInto(pocket.stepdown, "1", R);
  await mv.go(props.apply, R);
  await mv.caption("<b>Passes</b>: Stepover 2.5, Stock to leave 0.5, Strategy Zigzag", "", 1_000);
  await mv.go(props.passes, R);
  await mv.typeInto(pocket.stepover, "2.5", R);
  await mv.typeInto(pocket.leave, "0.5", R);
  await mv.go(pocket.strategy, R);
  await mv.go(pocket.zigzag, R);
  await mv.go(props.apply, R);
  await mv.popup("3D Pocket: Strategy", [
    ["Zigzag", "Straight rows back and forth at each level; Auto gives the same here"],
    ["Waterline", "Rings that follow the outline at each level"],
    ["Offset rings", "Rings offset from the level's boundary"],
    ["Adaptive", "Constant tool engagement: kind to the tool, long to compute"],
  ], { where: POP, ms: 6_500 });
  await generate(1, "10 levels of 1 mm, 0.5 mm left on the surface", "5703 moves, 0 warnings");
  await review("<b>Review</b>: three notes on how each level is entered",
    "The bowl starts inside material: where the helix does not fit, CamCraft ramps along the cut");
  await mv.go(props.close, R);

  // 2 3D Finish
  await mv.step(2, N, "3D Finish");
  await mv.caption("<b>3D Finish</b> runs a ball nose over the surface itself", "", 0);
  await mv.popup("3D Finish", [
    ["For", "The final surface: passes close enough that the ridges between them stay small"],
    ["After", "The roughing: on the full block it is refused"],
    ["Picks", "The same surface as the roughing, not the flat top"],
    ["Tool", "A ball nose: picked by itself"],
  ], { where: POP, ms: 7_000 });
  await mv.go(op3d.finish, R);
  await settle(page, 800);
  await mv.caption("<b>Geometry</b> → <b>Faces</b>, the bowl again", "", 1_000);
  await mv.go(props.geometry, R);
  await mv.go(faces.finish, R);
  await mv.go(bowl, { ...R, pause: 800 });
  await mv.caption("<b>Passes</b>: keep the defaults", "Parallel rows, stepover from the cusp height, waterlines on steep flanks", 1_200);
  await mv.go(props.passes, R);
  await mv.popup("Cusp height and steep flanks", [
    ["Cusp height", "How high the ridge between two passes may be: 0.05 mm"],
    ["Scallop law", "Auto works out the stepover from it: about 1.1 mm for a Ø6 ball"],
    ["On a slope", "Rows spaced in plan are wider apart along the surface"],
    ["Waterlines", "So facets steeper than 45° get level rings as well"],
  ], { where: POP, ms: 7_500 });
  await mv.caption("Click <b>Generate</b>", "About a minute in the browser: cut short here", 1_400);
  await page.mouse.move(props.generate.x, props.generate.y, { steps: 30 });
  await page.waitForTimeout(450);
  await mv.skipped(async () => {
    await page.mouse.click(props.generate.x, props.generate.y);
    await settle(page, 1_500);
  });
  await settle(page, 1_000);
  await snapStatus(page, path.join(OUT, `${NAME}-2.png`));
  await mv.caption("Rows over the bowl and the dome, level rings on the steep rim", "6631 moves; nothing on the top or the outer walls", 3_600);
  await review("<b>Review</b>: one scallop warning near the rim",
    "0.092 mm against a 0.073 mm tolerance: a surface-quality note, it still posts", 5_500);
  await mv.go(props.close, R);

  // 3 Deburr
  await mv.step(3, N, "Deburr");
  await mv.caption("<b>Deburr</b> breaks the sharp edges with a small chamfer", "", 0);
  await mv.popup("Deburr", [
    ["For", "A 45° break along the part's convex edges, found by itself"],
    ["Break width", "0.5 mm on each face, Chamfer profile"],
    ["Minimum edge angle", "40°: mesh seams flatter than that are not edges"],
    ["Tool", "A chamfer mill: picked by itself"],
  ], { where: POP, ms: 7_000 });
  await mv.go(op3d.deburr, R);
  await settle(page, 800);
  await generate(3, "Source <b>Stock</b>: the post is refused", "It runs round the stock outline and cuts into the part");
  await review("“stock-source deburr breaks into a part; use the part as source”", "", 4_500);
  await mv.caption("<b>Source</b>: pick the model, mould-insert", "", 1_000);
  await mv.go(props.source, R);
  await mv.go(props.sourceModel, R);
  await generate(4, "<b>OK · 502 moves</b>: the rim and the top edge of the block",
    "The four vertical corners are skipped: a cone pointing down cannot reach them", );
  await mv.go(props.close, R);

  // 4 Post
  await mv.step(4, N, "Post");
  await mv.caption("<b>Post</b>: all three operations into one program", "", 1_000);
  await mv.go(op3d.post, R);
  await settle(page, 1_500);
  await mv.caption("program.nc: 12 876 lines", "T01 bull nose roughs, T02 ball nose finishes, T03 chamfer mill deburrs", 5_000);
  await mv.go(gcodeClose, R);

  await mv.outro("A 3D surface", "3D Pocket · 3D Finish · Deburr · Post — the manuses: docs/manus/camcraft/3d-surface", 4_000);
  await mv.save(OUT, NAME);
});
