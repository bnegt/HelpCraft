import { test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { open, settle } from "./lib/camcraft";
import { Movie } from "./lib/movie";
import {
  bottom, clickSelects, detectHoles, fields, fromItem, op, plate, props, setUp, snapStatus, TOP_OF_MODEL, toolItem,
} from "./lib/v030";

// A help movie, not a test: the other seven 2D operations on the same test plate as part 1.
// Recorded against CamCraft v0.30.0 (lib/v030.ts points):
//   BASE_URL=http://localhost:8090/v0.30.0/ docker compose run --rm -e HELP_MOVIE=1 -v "$PWD/out:/out" test \
//     npx playwright test help-ops-2d-b
// Writes out/help/ops-2d-b.webm and .json; scripts/help-movie.sh makes the mp4.
test.skip(!process.env.HELP_MOVIE, "set HELP_MOVIE=1 to record the help movie");
test.use({ video: { mode: "on", size: { width: 1440, height: 900 } } });
test.setTimeout(480_000);

const OUT = fs.existsSync("/out") ? "/out/help" : path.join(__dirname, "test-results", "help");
const NAME = "ops-2d-b";
const R = { raw: true };
const POP = { x: 440, y: 135 };

test("help movie: 2D operations, part 2", async ({ page }) => {
  fs.mkdirSync(OUT, { recursive: true });
  const N = 7;
  const mv = Movie.start(page);
  await open(page, { layout: false });
  await mv.install();
  await page.mouse.move(720, 450);
  await mv.intro("2D operations, part 2", "Engrave · Chamfer · Circular · Thread · Trochoid · Undercut · V-Carve — what each one is for",
    4_000, () => setUp(page));

  await mv.caption("The same 120 × 80 × 20 mm test plate as in part 1",
    "An M8 tap-drill hole, a wide slot, a groove in the front wall and a diamond recess", 3_400);

  const intro = async (n: number, name: string, line: string, rows: [string, string][], note?: string) => {
    await mv.step(n, N, name);
    await mv.caption(line, "", 0);
    await mv.popup(name, rows, { where: POP, note, ms: 7_500 });
  };
  const generate = async (n: number, done: string, sub = "", ms = 3_200) => {
    await mv.caption("Click <b>Generate</b>", "", 900);
    await mv.go(props.generate, R);
    await settle(page, 3_500);
    await snapStatus(page, path.join(OUT, `${NAME}-${n}.png`));
    await mv.caption(done, sub, ms);
  };
  const heightsBottom = async (at: { from: { x: number; y: number }; offset: { x: number; y: number } }, offset: string, item?: 3) => {
    await mv.go(props.heights, R);
    if (item) {
      await mv.go(at.from, R);
      await mv.go(fromItem(at.from, item), R);
    }
    await mv.typeInto(at.offset, offset, R);
    await mv.go(props.apply, R);
  };
  const tool = async (item: { x: number; y: number }) => {
    await mv.go(props.tool, R);
    await mv.go(item, R);
  };
  const modelAsSource = async () => {
    await mv.go(props.source, R);
    await mv.go(props.sourceModel, R);
  };

  // 1 Engrave
  await intro(1, "Engrave", "<b>Engrave</b> rides the picked edges with the tip of a V-bit", [
    ["For", "A shallow line along edges, centred on them, like Trace"],
    ["Mainly on", "Text, part numbers and marking lines"],
    ["Picks", "Edges or curves: Shift+click takes a loop"],
    ["Tool", "A V-bit or a chamfer mill"],
  ]);
  await mv.go(op.engrave, R);
  await settle(page, 800);
  await mv.caption("Tool: the 90° chamfer mill; <b>Heights</b>: 0.5 mm deep", "", 1_200);
  await tool(toolItem.chamfer);
  await heightsBottom(bottom.oneRow, "-0.5", TOP_OF_MODEL);
  await mv.caption("<b>Edges</b>, then <b>Shift+click</b> the rim of the square pocket", "", 1_200);
  await mv.go(props.geometry, R);
  await mv.go(clickSelects.oneRow.edges, R);
  await mv.go(plate.squareRim, { ...R, shift: true, pause: 800 });
  await generate(1, "A 1 mm wide V line around the pocket rim");

  // 2 Chamfer
  await intro(2, "2D Chamfer", "<b>2D Chamfer</b> breaks sharp top edges in one pass", [
    ["For", "A chamfer of a set width; the cone lies on the chamfer face"],
    ["Mainly on", "Outer edges and pocket rims, so they don't cut hands or burr"],
    ["Picks", "Edges, or the whole model: every top edge at once"],
    ["Tool", "A chamfer mill (it takes one by itself)"],
  ]);
  await mv.go(op.chamfer, R);
  await settle(page, 800);
  await mv.caption("<b>Source</b>: the model. Nothing picked = all of its top edges", "0.8 mm × 45° by default", 1_600);
  await modelAsSource();
  await generate(2, "Every rim on the plate gets a 0.8 mm chamfer");

  // 3 Circular
  await intro(3, "Circular", "<b>Circular</b> cuts a round pocket from a centre and a radius", [
    ["For", "A round hole or pocket, by helical ramping; flat or dome floor"],
    ["Mainly on", "Holes where the size is a number, not a model face; no drill at hand"],
    ["Picks", "Typed centre and radius, or a picked round rim"],
    ["Tool", "An end mill smaller than the hole"],
  ]);
  await mv.go(op.circular, R);
  await settle(page, 800);
  await mv.caption("Opening the M8 tap-drill hole: Ø 6.8 mm with the 6 mm end mill", "", 1_200);
  await tool(toolItem.em6);
  await mv.caption("<b>Heights</b>: 14 mm deep", "", 1_000);
  await heightsBottom(bottom.twoRows, "-14", TOP_OF_MODEL);
  await mv.caption("<b>Geometry</b>: centre (40, -20), radius 3.4 mm", "", 1_000);
  await mv.go(props.geometry, R);
  await mv.go(clickSelects.twoRows.faces, R);
  for (const [i, v] of ["40", "-20", "3.4"].entries()) await mv.typeInto(fields.circular[i], v, R);
  await generate(3, "A round Ø 6.8 hole, ramped down to its 14 mm floor");

  // 4 Thread
  await intro(4, "Thread", "<b>Thread</b> mills a thread with a helical thread mill", [
    ["For", "Internal (or external) threads; the pitch comes from the tool"],
    ["Mainly on", "Large threads, hard materials, machines without rigid tapping"],
    ["Picks", "Holes: Detect holes reads them from the model"],
    ["Tool", "A thread mill"],
  ], "The hole must be cut first: here Circular did it. Thread refuses a hole nothing has opened yet.");
  await mv.go(op.thread, R);
  await settle(page, 800);
  await mv.caption("<b>Source</b>: the model, then <b>Detect holes</b>", "It finds the one round hole: Ø 6.9, 14 deep", 1_600);
  await modelAsSource();
  await mv.go(props.geometry, R);
  await mv.go(clickSelects.oneRow.faces, R);
  await mv.go(detectHoles, R);
  await generate(4, "A 1.25 mm pitch thread down the hole: M8 × 1.25");

  // 5 Trochoid
  await intro(5, "Trochoidal slot", "<b>Trochoid</b> clears a wide slot with small loops", [
    ["For", "A slot wider than the tool, in loops that keep engagement low"],
    ["Mainly on", "Slots in hard material; when full-width slotting would overload the tool"],
    ["Picks", "Typed A, B and slot width"],
    ["Tool", "An end mill smaller than the slot"],
  ]);
  await mv.go(op.trochoid, R);
  await settle(page, 800);
  await mv.caption("The 6 mm end mill in the 16 mm slot; <b>Heights</b>: 6 mm deep", "", 1_200);
  await tool(toolItem.em6);
  await heightsBottom(bottom.trochoid, "-6", TOP_OF_MODEL);
  await mv.caption("<b>Geometry</b>: A (-10, -20), B (10, -20), width 16 mm", "", 1_000);
  await mv.go(props.geometry, R);
  await mv.go(clickSelects.twoRows.faces, R);
  for (const [i, v] of ["-10", "-20", "10", "-20", "16"].entries()) await mv.typeInto(fields.trochoid[i], v, R);
  await generate(5, "Loop after loop along the slot, never buried at full width");

  // 6 Undercut
  await intro(6, "Slot Undercut", "<b>Slot Undercut</b> cuts where a slot is wider below than at its mouth", [
    ["For", "The hidden, wider part of a slot, reached from the side"],
    ["Mainly on", "T-slots, keyseats, dovetails, grooves in a wall"],
    ["Picks", "Typed A, B, undercut width and entry run-in"],
    ["Tool", "T-slot, keyseat, dovetail or lollipop cutter"],
  ], "The cutter must enter outside the stock, or in a pocket that is already cut.");
  await mv.go(op.undercut, R);
  await settle(page, 800);
  await mv.caption("The 20 mm T-slot cutter, its 6 mm disc at Z 6 to 12", "<b>Heights</b>: Bottom Z 6 mm over the bottom of the model", 1_600);
  await heightsBottom(bottom.undercut, "6");
  await mv.caption("<b>Geometry</b>: along the front wall at Y -47.6, from X -75 to 75", "Past both ends of the plate, so it goes down and up in free air; the disc reaches 2.4 mm into the wall", 2_200);
  await mv.go(props.geometry, R);
  await mv.go(clickSelects.twoRows.faces, R);
  for (const [i, v] of ["-75", "-47.6", "75", "-47.6"].entries()) await mv.typeInto(fields.undercut[i], v, R);
  await generate(6, "The disc comes in from the side and runs the length of the groove");

  // 7 V-Carve
  await intro(7, "V-Carve", "<b>V-Carve</b> carves a shape with the cone of a V-bit", [
    ["For", "Carving where the tip follows the middle of the shape: wide = deep"],
    ["Mainly on", "Letters, logos and other closed shapes"],
    ["Picks", "Closed outlines: click the shape's face"],
    ["Tool", "A V-bit or chamfer mill (only those)"],
  ]);
  await mv.go(op.vcarve, R);
  await settle(page, 800);
  await mv.caption("<b>Faces</b>, then click the floor of the diamond recess", "", 1_200);
  await mv.go(props.geometry, R);
  await mv.go(clickSelects.twoRows.faces, R);
  await mv.go(plate.diamond, { ...R, pause: 800 });
  await generate(7, "The tip climbs to the corners and sinks in the wide middle");

  await mv.outro("2D operations, part 2",
    "Engrave · Chamfer · Circular · Thread · Trochoid · Undercut · V-Carve", 4_000);
  await mv.save(OUT, NAME);
});
