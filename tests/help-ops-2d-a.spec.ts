import { test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { open, settle } from "./lib/camcraft";
import { Movie } from "./lib/movie";
import {
  bottom, clickSelects, fields, fromItem, op, opRow, plate, props, SELECTION, setUp, snapStatus, TOP_OF_MODEL, toolItem,
} from "./lib/v030";

// A help movie, not a test: the first seven 2D operations on one test plate, each with what it is
// for and what it is mainly used on. Recorded against CamCraft v0.30.0 (lib/v030.ts points):
//   BASE_URL=http://localhost:8090/v0.30.0/ docker compose run --rm -e HELP_MOVIE=1 -v "$PWD/out:/out" test \
//     npx playwright test help-ops-2d-a
// Writes out/help/ops-2d-a.webm and .json; scripts/help-movie.sh makes the mp4.
test.skip(!process.env.HELP_MOVIE, "set HELP_MOVIE=1 to record the help movie");
test.use({ video: { mode: "on", size: { width: 1440, height: 900 } } });
test.setTimeout(480_000);

const OUT = fs.existsSync("/out") ? "/out/help" : path.join(__dirname, "test-results", "help");
const NAME = "ops-2d-a";
const R = { raw: true };
const POP = { x: 440, y: 135 };

test("help movie: 2D operations, part 1", async ({ page }) => {
  fs.mkdirSync(OUT, { recursive: true });
  const N = 7;
  const mv = Movie.start(page);
  await open(page, { layout: false });
  await mv.install();
  await page.mouse.move(720, 450);
  await mv.intro("2D operations, part 1", "Face · Contour · Pocket · Slot · Trace · Adaptive · Offset — what each one is for",
    4_000, () => setUp(page));

  await mv.caption("A 120 × 80 × 20 mm test plate, one feature per operation",
    "Stock fitted to it with no margin; five tools in the document", 3_200);

  /** One operation: badge, caption and the "what is it for" popup, then its clicks. */
  const intro = async (n: number, name: string, line: string, rows: [string, string][], note?: string) => {
    await mv.step(n, N, name);
    await mv.caption(line, "", 0);
    await mv.popup(name, rows, { where: POP, note, ms: 7_500 });
  };
  const generate = async (n: number, done: string, sub = "") => {
    await mv.caption("Click <b>Generate</b>", "", 900);
    await mv.go(props.generate, R);
    await settle(page, 3_500);
    await snapStatus(page, path.join(OUT, `${NAME}-${n}.png`));
    await mv.caption(done, sub, 3_200);
  };
  const heightsBottom = async (at: { from: { x: number; y: number }; offset: { x: number; y: number } }, item: 3 | 6, offset?: string) => {
    await mv.go(props.heights, R);
    await mv.go(at.from, R);
    await mv.go(fromItem(at.from, item), R);
    if (offset) await mv.typeInto(at.offset, offset, R);
    await mv.go(props.apply, R);
  };

  // 1 Face
  await intro(1, "Face", "<b>Face</b> skims the top of the stock flat", [
    ["For", "Making the top of the stock flat and clean at a set height"],
    ["Mainly on", "Raw stock tops and large flat faces: usually the first operation"],
    ["Picks", "Nothing: it covers the whole stock top"],
    ["Tool", "A big flat end mill or a face mill"],
  ]);
  await mv.caption("<b>2D</b> → <b>Face</b>: it takes the 10 mm end mill by itself", "", 1_200);
  await mv.go(op.face, R);
  await settle(page, 800);
  await generate(1, "Rows across the whole top, at the top of the model");

  // 2 Contour
  await intro(2, "2D Contour", "<b>2D Contour</b> follows one wall, level by level", [
    ["For", "Cutting along a wall, inside or outside, at a set of depth levels"],
    ["Mainly on", "Part outlines and profiles, bosses, bores"],
    ["Picks", "Faces or closed edge chains; nothing picked = the stock outline"],
    ["Tool", "A flat end mill whose flutes reach the bottom"],
  ]);
  await mv.go(op.contour, R);
  await settle(page, 800);
  await mv.caption("Nothing picked: it runs around the outside of the plate", "", 1_400);
  await generate(2, "Around the outline, stepping down to the bottom");
  await mv.go(opRow(1), R);

  // 3 Pocket
  await intro(3, "2D Pocket", "<b>2D Pocket</b> clears a closed area down to its floor", [
    ["For", "Removing everything inside a boundary down to a floor"],
    ["Mainly on", "Pockets and recesses; islands inside are left standing"],
    ["Picks", "The floor face, or a closed edge chain"],
    ["Tool", "A flat end mill smaller than the narrowest gap"],
  ]);
  await mv.go(op.pocket, R);
  await settle(page, 800);
  await mv.caption("<b>Heights</b>: Bottom Z from the <b>Selection</b>, the floor we pick", "", 1_200);
  await heightsBottom(bottom.twoRows, SELECTION);
  await mv.caption("<b>Geometry</b> → <b>Faces</b>, then click the floor of the square pocket", "", 1_200);
  await mv.go(props.geometry, R);
  await mv.go(clickSelects.twoRows.faces, R);
  await mv.go(plate.squareFloor, { ...R, pause: 800 });
  await generate(3, "The whole square cleared down to its floor, 8 mm deep");

  // 4 Slot
  await intro(4, "Slot", "<b>Slot</b> cuts a straight slot between two points", [
    ["For", "A straight slot of a given width from point A to point B"],
    ["Mainly on", "Keyways, straight slots, guide grooves"],
    ["Picks", "Typed A, B and width, or picked slot geometry"],
    ["Tool", "An end mill no wider than the slot"],
  ]);
  await mv.go(op.slot, R);
  await settle(page, 800);
  await mv.caption("Pick the <b>tool</b> first: changing it later resets typed values", "The 6 mm end mill", 1_200);
  await mv.go(props.tool, R);
  await mv.go(toolItem.em6, R);
  await mv.caption("<b>Heights</b>: Bottom Z 6 mm under the top of the model", "", 1_200);
  await heightsBottom(bottom.twoRows, TOP_OF_MODEL, "-6");
  await mv.caption("<b>Geometry</b>: A (-10, 20), B (10, 20), width 10 mm", "", 1_000);
  await mv.go(props.geometry, R);
  for (const [i, v] of ["-10", "20", "10", "20", "10"].entries()) await mv.typeInto(fields.slot[i], v, R);
  await generate(4, "Down the slot to 6 mm, level by level");

  // 5 Trace
  await intro(5, "Trace", "<b>Trace</b> runs the tool centre right on the picked edges", [
    ["For", "Following edges exactly at a depth, with no side offset"],
    ["Mainly on", "Grooves, scribed lines, deburring along an edge"],
    ["Picks", "Edges: Shift+click takes a whole loop"],
    ["Tool", "Any mill, or a taper tool"],
  ]);
  await mv.go(op.trace, R);
  await settle(page, 800);
  await mv.caption("<b>Heights</b>: 1 mm under the top", "", 1_000);
  await heightsBottom(bottom.oneRow, TOP_OF_MODEL, "-1");
  await mv.caption("<b>Geometry</b> → <b>Edges</b>, <b>Shift+click</b> the top edge of the plate", "", 1_200);
  await mv.go(props.geometry, R);
  await mv.go(clickSelects.oneRow.edges, R);
  await mv.go(plate.outerTopEdge, { ...R, shift: true, pause: 800 });
  await generate(5, "The tool centre rides the edge loop itself");

  // 6 Adaptive
  await intro(6, "2D Adaptive", "<b>2D Adaptive</b> roughs with a constant load on the tool", [
    ["For", "Roughing where the tool keeps the same side engagement all the way"],
    ["Mainly on", "Deep pockets and hard materials: cut deeper, run faster"],
    ["Picks", "Like Pocket: a floor face or a closed chain"],
    ["Tool", "A flat end mill, using its full flute length"],
  ]);
  await mv.go(op.adaptive, R);
  await settle(page, 800);
  await mv.caption("The 6 mm end mill: in a 28 mm pocket a 10 mm tool has no room for loops", "", 1_600);
  await mv.go(props.tool, R);
  await mv.go(toolItem.em6, R);
  await mv.caption("Same square pocket: Bottom from the <b>Selection</b>, then the floor", "", 1_200);
  await heightsBottom(bottom.twoRows, SELECTION);
  await mv.go(props.geometry, R);
  await mv.go(clickSelects.twoRows.faces, R);
  await mv.go(plate.squareFloor, { ...R, pause: 800 });
  await generate(6, "Looping cuts that never bury the tool in a corner", "Compare it with the Pocket rings");

  // 7 Offset
  await intro(7, "2D Offset", "<b>2D Offset</b> roughs in even rings from the boundary in", [
    ["For", "Roughing in concentric rings at a fixed stepover"],
    ["Mainly on", "Pockets where an even, predictable pattern is wanted"],
    ["Picks", "Like Pocket: a floor face or a closed chain"],
    ["Tool", "A flat end mill"],
  ]);
  await mv.go(op.offset, R);
  await settle(page, 800);
  await mv.caption("Once more the square pocket floor", "", 1_000);
  await heightsBottom(bottom.twoRows, SELECTION);
  await mv.go(props.geometry, R);
  await mv.go(clickSelects.twoRows.faces, R);
  await mv.go(plate.squareFloor, { ...R, pause: 800 });
  await generate(7, "Rings at a fixed stepover, outside in");

  await mv.outro("2D operations, part 1",
    "Face · Contour · Pocket · Slot · Trace · Adaptive · Offset — part 2: Engrave to V-Carve", 4_000);
  await mv.save(OUT, NAME);
});
